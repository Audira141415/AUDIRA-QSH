import type { User } from "@supabase/supabase-js";
import type {
  AuthProviderAdapter,
  AuthSessionResult,
  PurchaseHistoryItem,
  SubscriptionProviderAdapter,
  SubscriptionRecord,
  UserProfile,
} from "@/lib/auth-adapter";
import { exportUserBackupJson, importUserBackupJson } from "@/lib/db";
import type { BillingCycle, PaymentMethodId } from "@/lib/entitlements";
import { isNativePlatform, openExternalAuthUrl } from "@/lib/native-bridge";
import { getSupabaseClient, isDemoBillingEnabled } from "@/lib/supabase";

const FREE_SUB_TEMPLATE: SubscriptionRecord = {
  tier: "free",
  cycle: null,
  startedAt: null,
  expiresAt: null,
  trialUsed: false,
  source: "supabase",
};

function requireClient() {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error(
      "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local."
    );
  }
  return client;
}

function toTimestamp(val: unknown): number | null {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val === "string" && val.trim()) {
    const ms = Date.parse(val);
    return Number.isFinite(ms) ? ms : null;
  }
  return null;
}

function mapSupabaseError(err: { message?: string } | null | undefined, fallback: string): string {
  const msg = (err?.message ?? "").toLowerCase();
  if (!msg) return fallback;
  if (msg.includes("invalid login credentials")) {
    return "Email atau kata sandi tidak sesuai.";
  }
  if (msg.includes("email not confirmed")) {
    return "Email belum dikonfirmasi. Silakan cek kotak masuk email Anda.";
  }
  if (msg.includes("user already registered") || msg.includes("already exists")) {
    return "Email ini sudah terdaftar. Silakan masuk ke akun Anda.";
  }
  if (msg.includes("password should be at least")) {
    return "Kata sandi minimal 6 karakter.";
  }
  if (msg.includes("rate limit") || msg.includes("too many requests")) {
    return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
  }
  return err?.message ?? fallback;
}

function mapSubscriptionRow(row: Record<string, unknown> | null | undefined): SubscriptionRecord {
  if (!row) return { ...FREE_SUB_TEMPLATE };
  const tier = row.tier === "pro" ? "pro" : "free";
  const cycleRaw = row.cycle;
  const cycle: BillingCycle | null =
    cycleRaw === "monthly" ||
    cycleRaw === "yearly" ||
    cycleRaw === "lifetime" ||
    cycleRaw === "trial"
      ? cycleRaw
      : null;
  const sourceRaw = row.source;
  const source: SubscriptionRecord["source"] =
    sourceRaw === "google_play"
      ? "google_play"
      : sourceRaw === "local"
      ? "local"
      : "supabase";

  return {
    tier,
    cycle,
    startedAt: toTimestamp(row.started_at),
    expiresAt: toTimestamp(row.expires_at),
    trialUsed: Boolean(row.trial_used),
    source,
  };
}

function mapHistoryRow(row: Record<string, unknown>): PurchaseHistoryItem {
  const cycleRaw = row.cycle;
  const cycle: BillingCycle =
    cycleRaw === "monthly" ||
    cycleRaw === "yearly" ||
    cycleRaw === "lifetime" ||
    cycleRaw === "trial"
      ? cycleRaw
      : "monthly";
  const methodRaw = row.method;
  const method: PaymentMethodId =
    methodRaw === "qris" ||
    methodRaw === "ewallet" ||
    methodRaw === "google_play" ||
    methodRaw === "voucher" ||
    methodRaw === "trial"
      ? methodRaw
      : "qris";

  return {
    id: typeof row.id === "string" ? row.id : `ev-${Date.now()}`,
    cycle,
    method,
    amountLabel:
      typeof row.amount_label === "string" ? row.amount_label : "QSH Pro",
    status: row.status === "completed" ? "completed" : "active",
    note: typeof row.note === "string" ? row.note : "QSH Pro",
    createdAt: toTimestamp(row.created_at) ?? Date.now(),
  };
}

function buildFallbackName(sbUser: User, explicitName?: string): string {
  const meta = sbUser.user_metadata as Record<string, unknown> | undefined;
  const candidate =
    explicitName?.trim() ||
    (typeof meta?.full_name === "string" ? meta.full_name.trim() : "") ||
    (typeof meta?.name === "string" ? meta.name.trim() : "") ||
    (sbUser.email ? sbUser.email.split("@")[0] : "Sahabat QSH");
  return candidate || "Sahabat QSH";
}

async function hydrateUserSession(
  sbUser: User,
  explicitName?: string
): Promise<AuthSessionResult> {
  const client = requireClient();

  const [profileRes, subRes, eventsRes, snapRes] = await Promise.all([
    client
      .from("profiles")
      .select("id, name, email, created_at")
      .eq("id", sbUser.id)
      .maybeSingle(),
    client
      .from("subscriptions")
      .select("tier, cycle, started_at, expires_at, trial_used, source")
      .eq("user_id", sbUser.id)
      .maybeSingle(),
    client
      .from("subscription_events")
      .select("id, cycle, method, amount_label, status, note, created_at")
      .eq("user_id", sbUser.id)
      .order("created_at", { ascending: false })
      .limit(25),
    client
      .from("cloud_snapshots")
      .select("synced_at")
      .eq("user_id", sbUser.id)
      .maybeSingle(),
  ]);

  let profileRow = profileRes.data as Record<string, unknown> | null;
  if (!profileRow && !profileRes.error) {
    const fallbackName = buildFallbackName(sbUser, explicitName);
    const { data: createdProfile } = await client
      .from("profiles")
      .upsert(
        {
          id: sbUser.id,
          name: fallbackName,
          email: sbUser.email ?? "",
        },
        { onConflict: "id" }
      )
      .select("id, name, email, created_at")
      .maybeSingle();
    profileRow = (createdProfile as Record<string, unknown> | null) ?? null;
  }

  const user: UserProfile = {
    id: sbUser.id,
    name:
      typeof profileRow?.name === "string" && profileRow.name.trim()
        ? profileRow.name.trim()
        : buildFallbackName(sbUser, explicitName),
    email:
      typeof profileRow?.email === "string" && profileRow.email.trim()
        ? profileRow.email.trim()
        : sbUser.email ?? "",
    createdAt:
      toTimestamp(profileRow?.created_at) ??
      toTimestamp(sbUser.created_at) ??
      Date.now(),
  };

  const subscription = mapSubscriptionRow(
    (subRes.data as Record<string, unknown> | null) ?? null
  );

  const history = Array.isArray(eventsRes.data)
    ? eventsRes.data.map((row) =>
        mapHistoryRow(row as Record<string, unknown>)
      )
    : [];

  const lastSyncedAt = toTimestamp(
    (snapRes.data as Record<string, unknown> | null)?.synced_at
  );

  return {
    user,
    subscription,
    history,
    lastSyncedAt,
  };
}

function getRedirectUrl(): string | undefined {
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}/akun`;
  }
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "").trim();
  return appUrl ? `${appUrl.replace(/\/$/, "")}/akun` : undefined;
}

export const supabaseAuthAdapter: AuthProviderAdapter &
  SubscriptionProviderAdapter = {
  async getCurrentSession() {
    const client = getSupabaseClient();
    if (!client) return null;
    const { data, error } = await client.auth.getSession();
    if (error || !data.session?.user) return null;
    return hydrateUserSession(data.session.user);
  },

  async register({ name, email, password }) {
    const client = requireClient();
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      throw new Error("Nama lengkap minimal 2 karakter.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error("Format alamat email tidak valid.");
    }
    if (password.length < 6) {
      throw new Error("Kata sandi minimal 6 karakter.");
    }

    const { data, error } = await client.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { full_name: cleanName },
        emailRedirectTo: getRedirectUrl(),
      },
    });

    if (error) {
      throw new Error(mapSupabaseError(error, "Gagal mendaftarkan akun."));
    }

    if (!data.user) {
      throw new Error("Pendaftaran gagal dibuat oleh server Supabase.");
    }

    if (!data.session) {
      return {
        user: {
          id: data.user.id,
          name: cleanName,
          email: cleanEmail,
          createdAt: Date.now(),
        },
        subscription: { ...FREE_SUB_TEMPLATE },
        history: [],
        lastSyncedAt: null,
        requiresEmailConfirmation: true,
      };
    }

    return hydrateUserSession(data.user, cleanName);
  },

  async login({ email, password }) {
    const client = requireClient();
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error("Masukkan alamat email yang valid.");
    }
    if (!password) {
      throw new Error("Kata sandi tidak boleh kosong.");
    }

    const { data, error } = await client.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error || !data.user) {
      throw new Error(mapSupabaseError(error, "Gagal masuk ke akun."));
    }

    return hydrateUserSession(data.user);
  },

  async signInWithGoogle() {
    const client = requireClient();
    const native = isNativePlatform();
    const { data, error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: native
          ? "id.my.audira.qsh://auth-callback"
          : getRedirectUrl(),
        ...(native ? { skipBrowserRedirect: true } : {}),
      },
    });
    if (error) {
      throw new Error(
        mapSupabaseError(error, "Gagal memulai login Google OAuth.")
      );
    }
    if (native && data?.url) {
      await openExternalAuthUrl(data.url);
    }
  },

  async resetPassword(email) {
    const client = requireClient();
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error("Masukkan alamat email yang valid terlebih dahulu.");
    }
    const { error } = await client.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: getRedirectUrl(),
    });
    if (error) {
      throw new Error(
        mapSupabaseError(error, "Gagal mengirim tautan reset kata sandi.")
      );
    }
  },

  async updatePassword(newPassword) {
    const client = requireClient();
    if (newPassword.length < 6) {
      throw new Error("Kata sandi baru minimal 6 karakter.");
    }
    const { error } = await client.auth.updateUser({ password: newPassword });
    if (error) {
      throw new Error(
        mapSupabaseError(error, "Gagal memperbarui kata sandi.")
      );
    }
  },

  async deleteAccount() {
    const client = requireClient();
    const { data: sessionData } = await client.auth.getSession();
    const accessToken = sessionData.session?.access_token;

    await client.rpc("delete_own_qsh_data");

    let authDeleted = false;
    const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").trim().replace(/\/$/, "");
    if (accessToken && (!isNativePlatform() || apiBase)) {
      try {
        const res = await fetch(`${apiBase}/api/account/delete`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        if (res.ok) {
          const payload = (await res.json()) as { authDeleted?: boolean };
          authDeleted = Boolean(payload?.authDeleted);
        }
      } catch {
        // Cloud tables are already wiped via delete_own_qsh_data()
      }
    }

    await client.auth.signOut().catch(() => {});
    return { authDeleted };
  },

  async signOut() {
    const client = getSupabaseClient();
    if (!client) return;
    await client.auth.signOut().catch(() => {});
  },

  async loginDemo() {
    throw new Error(
      "Mode Demo 1-klik hanya untuk Mode Lokal. Saat terhubung ke Supabase, silakan Daftar Akun atau Masuk dengan Google."
    );
  },

  async updateProfile(userId, patch) {
    const client = requireClient();
    const cleanName = patch.name.trim();
    if (cleanName.length < 2) {
      throw new Error("Nama tampilan minimal 2 karakter.");
    }

    const [{ error: authErr }, { data, error: profErr }] = await Promise.all([
      client.auth.updateUser({ data: { full_name: cleanName } }),
      client
        .from("profiles")
        .update({ name: cleanName, updated_at: new Date().toISOString() })
        .eq("id", userId)
        .select("id, name, email, created_at")
        .single(),
    ]);

    if (profErr || authErr || !data) {
      throw new Error(
        mapSupabaseError(
          profErr ?? authErr,
          "Gagal memperbarui nama profil di Supabase."
        )
      );
    }

    const row = data as Record<string, unknown>;
    return {
      id: String(row.id),
      name: String(row.name),
      email: String(row.email ?? ""),
      createdAt: toTimestamp(row.created_at) ?? Date.now(),
    };
  },

  async activatePlan(_userId, { cycle, method }) {
    if (!isDemoBillingEnabled()) {
      throw new Error(
        "Pembayaran otomatis sedang dalam tahap aktivasi payment gateway. Gunakan Uji Coba Gratis 7 Hari atau Kode Voucher resmi."
      );
    }
    const client = requireClient();
    const { data, error } = await client.rpc("activate_qsh_subscription_demo", {
      p_cycle: cycle,
      p_method: method,
    });
    if (error || !data) {
      throw new Error(
        mapSupabaseError(error, "Gagal mengaktifkan paket QSH Pro di Supabase.")
      );
    }
    const payload = data as {
      subscription: Record<string, unknown>;
      entry: Record<string, unknown>;
    };
    return {
      subscription: mapSubscriptionRow(payload.subscription),
      entry: mapHistoryRow(payload.entry),
    };
  },

  async startFreeTrial() {
    const client = requireClient();
    const { data, error } = await client.rpc("start_qsh_free_trial");
    if (error || !data) {
      throw new Error(
        mapSupabaseError(error, "Gagal memulai uji coba gratis 7 hari.")
      );
    }
    const payload = data as {
      subscription: Record<string, unknown>;
      entry: Record<string, unknown>;
    };
    return {
      subscription: mapSubscriptionRow(payload.subscription),
      entry: mapHistoryRow(payload.entry),
    };
  },

  async redeemVoucher(_userId, code) {
    const client = requireClient();
    const { data, error } = await client.rpc("redeem_qsh_voucher", {
      p_code: code,
    });
    if (error || !data) {
      throw new Error(
        mapSupabaseError(error, "Kode voucher tidak dapat diproses.")
      );
    }
    const payload = data as {
      subscription: Record<string, unknown>;
      entry: Record<string, unknown>;
    };
    return {
      subscription: mapSubscriptionRow(payload.subscription),
      entry: mapHistoryRow(payload.entry),
    };
  },

  async downgradeToFree() {
    if (!isDemoBillingEnabled()) {
      throw new Error("Penurunan paket demo hanya tersedia di mode staging.");
    }
    const client = requireClient();
    const { data, error } = await client.rpc("downgrade_qsh_to_free");
    if (error || !data) {
      throw new Error(
        mapSupabaseError(error, "Gagal mengembalikan status ke paket Gratis.")
      );
    }
    return mapSubscriptionRow(data as Record<string, unknown>);
  },

  async pushCloudSync(userId) {
    const client = requireClient();
    const payloadJson = await exportUserBackupJson();
    const parsedObj = JSON.parse(payloadJson) as {
      data?: {
        bookmarks?: unknown[];
        iqroProgress?: unknown[];
        ibadahLogs?: unknown[];
      };
    };

    const bookmarks = parsedObj.data?.bookmarks?.length ?? 0;
    const iqroLessons = parsedObj.data?.iqroProgress?.length ?? 0;
    const ibadahDays = parsedObj.data?.ibadahLogs?.length ?? 0;
    const nowIso = new Date().toISOString();

    const { error } = await client.from("cloud_snapshots").upsert(
      {
        user_id: userId,
        payload_json: parsedObj,
        bookmarks_count: bookmarks,
        iqro_count: iqroLessons,
        ibadah_days_count: ibadahDays,
        synced_at: nowIso,
      },
      { onConflict: "user_id" }
    );

    if (error) {
      throw new Error(
        mapSupabaseError(error, "Gagal mengunggah data ke Supabase Cloud Sync.")
      );
    }

    const syncedAt = Date.parse(nowIso);
    return {
      userId,
      syncedAt,
      payloadJson,
      summary: { bookmarks, iqroLessons, ibadahDays },
    };
  },

  async pullCloudSync(userId, options) {
    const client = requireClient();
    const { data, error } = await client
      .from("cloud_snapshots")
      .select("payload_json, synced_at")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      throw new Error(
        mapSupabaseError(error, "Gagal mengambil data Cloud Sync dari Supabase.")
      );
    }

    if (!data?.payload_json) {
      throw new Error(
        "Belum ada cadangan Cloud Sync di akun ini. Tekan Sinkronkan Sekarang terlebih dahulu."
      );
    }

    const rawJson =
      typeof data.payload_json === "string"
        ? data.payload_json
        : JSON.stringify(data.payload_json);

    const res = await importUserBackupJson(rawJson, options);
    return {
      syncedAt: toTimestamp(data.synced_at) ?? Date.now(),
      bookmarksRestored: res.bookmarksRestored,
    };
  },
};

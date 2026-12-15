import { exportUserBackupJson, importUserBackupJson } from "@/lib/db";
import type {
  BillingCycle,
  PaymentMethodId,
  PlanTier,
} from "@/lib/entitlements";
import { isSupabaseConfigured } from "@/lib/supabase";
import { supabaseAuthAdapter } from "@/lib/supabase-auth-adapter";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  createdAt: number;
  isDemo?: boolean;
}

export interface SubscriptionRecord {
  tier: PlanTier;
  cycle: BillingCycle | null;
  startedAt: number | null;
  expiresAt: number | null; // null = lifetime or inactive
  trialUsed: boolean;
  source: "local" | "supabase" | "google_play";
}

export interface PurchaseHistoryItem {
  id: string;
  cycle: BillingCycle;
  method: PaymentMethodId;
  amountLabel: string;
  status: "active" | "completed";
  note: string;
  createdAt: number;
}

export interface CloudSyncSnapshot {
  userId: string;
  syncedAt: number;
  payloadJson: string;
  summary: {
    bookmarks: number;
    iqroLessons: number;
    ibadahDays: number;
  };
}

export interface AuthSessionResult {
  user: UserProfile;
  subscription: SubscriptionRecord;
  history: PurchaseHistoryItem[];
  lastSyncedAt: number | null;
  requiresEmailConfirmation?: boolean;
}

export interface AuthProviderAdapter {
  getCurrentSession?(): Promise<AuthSessionResult | null>;
  register(input: {
    name: string;
    email: string;
    password: string;
  }): Promise<AuthSessionResult>;
  login(input: { email: string; password: string }): Promise<AuthSessionResult>;
  signInWithGoogle?(): Promise<void>;
  resetPassword?(email: string): Promise<void>;
  updatePassword?(newPassword: string): Promise<void>;
  deleteAccount?(userId: string): Promise<{ authDeleted: boolean }>;
  signOut?(): Promise<void>;
  loginDemo(tier?: PlanTier): Promise<AuthSessionResult>;
  updateProfile(userId: string, patch: { name: string }): Promise<UserProfile>;
}

export interface SubscriptionProviderAdapter {
  activatePlan(
    userId: string,
    input: {
      cycle: Exclude<BillingCycle, "trial">;
      method: Exclude<PaymentMethodId, "voucher" | "trial">;
    }
  ): Promise<{ subscription: SubscriptionRecord; entry: PurchaseHistoryItem }>;
  startFreeTrial(
    userId: string
  ): Promise<{ subscription: SubscriptionRecord; entry: PurchaseHistoryItem }>;
  redeemVoucher(
    userId: string,
    code: string
  ): Promise<{ subscription: SubscriptionRecord; entry: PurchaseHistoryItem }>;
  downgradeToFree(userId: string): Promise<SubscriptionRecord>;
  pushCloudSync(userId: string): Promise<CloudSyncSnapshot>;
  pullCloudSync(
    userId: string,
    options?: { mode?: "merge" | "replace" }
  ): Promise<{
    syncedAt: number;
    bookmarksRestored: number;
  }>;
}

const ACCOUNTS_STORAGE_KEY = "audira-qsh-accounts-v1";
const CLOUD_SYNC_STORAGE_KEY = "audira-qsh-cloud-sync-v1";

interface StoredAccount {
  user: UserProfile;
  passwordHash: string;
  subscription: SubscriptionRecord;
  history: PurchaseHistoryItem[];
  lastSyncedAt: number | null;
}

export const DEFAULT_FREE_SUBSCRIPTION: SubscriptionRecord = {
  tier: "free",
  cycle: null,
  startedAt: null,
  expiresAt: null,
  trialUsed: false,
  source: "local",
};

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

function readAccountsMap(): Record<string, StoredAccount> {
  if (!canUseStorage()) return {};
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, StoredAccount>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeAccountsMap(map: Record<string, StoredAccount>): void {
  if (!canUseStorage()) return;
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

function readCloudSyncMap(): Record<string, CloudSyncSnapshot> {
  if (!canUseStorage()) return {};
  try {
    const raw = localStorage.getItem(CLOUD_SYNC_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, CloudSyncSnapshot>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeCloudSyncMap(map: Record<string, CloudSyncSnapshot>): void {
  if (!canUseStorage()) return;
  try {
    localStorage.setItem(CLOUD_SYNC_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

function fallbackHash(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `fb-${(h2 >>> 0).toString(16)}-${(h1 >>> 0).toString(16)}`;
}

async function hashPassword(password: string): Promise<string> {
  const salted = `audira-qsh::${password}`;
  if (
    typeof globalThis !== "undefined" &&
    globalThis.crypto?.subtle &&
    typeof TextEncoder !== "undefined"
  ) {
    try {
      const data = new TextEncoder().encode(salted);
      const digest = await globalThis.crypto.subtle.digest("SHA-256", data);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      return `sha256-${hex}`;
    } catch {
      // Fall through to deterministic fallback
    }
  }
  return fallbackHash(salted);
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

function findAccountByUserId(userId: string): {
  emailKey: string;
  account: StoredAccount;
  map: Record<string, StoredAccount>;
} | null {
  const map = readAccountsMap();
  for (const [emailKey, account] of Object.entries(map)) {
    if (account?.user?.id === userId) {
      return { emailKey, account, map };
    }
  }
  return null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function buildDurationExpiresAt(cycle: BillingCycle, from: number): number | null {
  if (cycle === "lifetime") return null;
  if (cycle === "yearly") return from + 365 * DAY_MS;
  if (cycle === "monthly") return from + 30 * DAY_MS;
  return from + 7 * DAY_MS;
}

const VOUCHER_CATALOG: Record<
  string,
  { cycle: BillingCycle; amountLabel: string; note: string }
> = {
  QSHPRO2026: {
    cycle: "yearly",
    amountLabel: "Voucher Tahunan",
    note: "Kode QSHPRO2026 · Aktif 365 hari",
  },
  AUDIRALIFETIME: {
    cycle: "lifetime",
    amountLabel: "Voucher Lifetime",
    note: "Kode AUDIRALIFETIME · Aktif selamanya",
  },
  BERKAH7: {
    cycle: "trial",
    amountLabel: "Voucher Uji Coba",
    note: "Kode BERKAH7 · Uji coba Pro 7 hari",
  },
};

export const localAuthAdapter: AuthProviderAdapter &
  SubscriptionProviderAdapter = {
  async register({ name, email, password }) {
    const cleanName = name.trim();
    const cleanEmail = normalizeEmail(email);

    if (cleanName.length < 2) {
      throw new Error("Nama lengkap minimal 2 karakter.");
    }
    if (!validateEmail(cleanEmail)) {
      throw new Error("Format alamat email tidak valid.");
    }
    if (password.length < 6) {
      throw new Error("Kata sandi minimal 6 karakter.");
    }

    const map = readAccountsMap();
    if (map[cleanEmail]) {
      throw new Error("Email ini sudah terdaftar. Silakan masuk ke akun Anda.");
    }

    const passwordHash = await hashPassword(password);
    const user: UserProfile = {
      id: makeId("usr"),
      name: cleanName,
      email: cleanEmail,
      createdAt: Date.now(),
    };
    const account: StoredAccount = {
      user,
      passwordHash,
      subscription: { ...DEFAULT_FREE_SUBSCRIPTION },
      history: [],
      lastSyncedAt: null,
    };

    map[cleanEmail] = account;
    writeAccountsMap(map);

    return {
      user,
      subscription: account.subscription,
      history: account.history,
      lastSyncedAt: account.lastSyncedAt,
    };
  },

  async login({ email, password }) {
    const cleanEmail = normalizeEmail(email);
    if (!validateEmail(cleanEmail)) {
      throw new Error("Masukkan alamat email yang valid.");
    }
    if (!password) {
      throw new Error("Kata sandi tidak boleh kosong.");
    }

    const map = readAccountsMap();
    const existing = map[cleanEmail];
    if (!existing) {
      throw new Error("Akun dengan email tersebut belum terdaftar.");
    }

    const passwordHash = await hashPassword(password);
    if (existing.passwordHash !== passwordHash) {
      throw new Error("Kata sandi tidak sesuai. Periksa kembali input Anda.");
    }

    return {
      user: existing.user,
      subscription: existing.subscription,
      history: existing.history,
      lastSyncedAt: existing.lastSyncedAt,
    };
  },

  async loginDemo(tier = "free") {
    const demoEmail = "demo@audira.my.id";
    const map = readAccountsMap();
    const now = Date.now();
    const existing = map[demoEmail];

    const demoUser: UserProfile = existing?.user ?? {
      id: "usr-demo-audira",
      name: "Sahabat QSH (Demo)",
      email: demoEmail,
      createdAt: now,
      isDemo: true,
    };

    const nextSub: SubscriptionRecord =
      tier === "pro"
        ? {
            tier: "pro",
            cycle: "yearly",
            startedAt: now,
            expiresAt: buildDurationExpiresAt("yearly", now),
            trialUsed: true,
            source: "local",
          }
        : {
            ...DEFAULT_FREE_SUBSCRIPTION,
            trialUsed: existing?.subscription?.trialUsed ?? false,
          };

    const nextHistory = existing?.history ? [...existing.history] : [];
    if (tier === "pro") {
      nextHistory.unshift({
        id: makeId("tx"),
        cycle: "yearly",
        method: "voucher",
        amountLabel: "Akun Demo Pro",
        status: "active",
        note: "Simulasi akun demo QSH Pro",
        createdAt: now,
      });
    }

    const updated: StoredAccount = {
      user: demoUser,
      passwordHash: existing?.passwordHash ?? (await hashPassword("demo1234")),
      subscription: nextSub,
      history: nextHistory.slice(0, 25),
      lastSyncedAt: existing?.lastSyncedAt ?? null,
    };

    map[demoEmail] = updated;
    writeAccountsMap(map);

    return {
      user: updated.user,
      subscription: updated.subscription,
      history: updated.history,
      lastSyncedAt: updated.lastSyncedAt,
    };
  },

  async signOut() {
    // Local mode clears Zustand session via store action without destroying stored accounts
  },

  async deleteAccount(userId) {
    const found = findAccountByUserId(userId);
    if (found) {
      delete found.map[found.emailKey];
      writeAccountsMap(found.map);
    }
    const syncMap = readCloudSyncMap();
    if (syncMap[userId]) {
      delete syncMap[userId];
      writeCloudSyncMap(syncMap);
    }
    return { authDeleted: true };
  },

  async updateProfile(userId, patch) {
    const cleanName = patch.name.trim();
    if (cleanName.length < 2) {
      throw new Error("Nama tampilan minimal 2 karakter.");
    }
    const found = findAccountByUserId(userId);
    if (!found) {
      throw new Error("Akun tidak ditemukan di penyimpanan lokal.");
    }
    const nextUser: UserProfile = {
      ...found.account.user,
      name: cleanName,
    };
    found.map[found.emailKey] = {
      ...found.account,
      user: nextUser,
    };
    writeAccountsMap(found.map);
    return nextUser;
  },

  async activatePlan(userId, { cycle, method }) {
    const found = findAccountByUserId(userId);
    if (!found) {
      throw new Error("Silakan masuk terlebih dahulu untuk mengaktifkan paket.");
    }

    const now = Date.now();
    const amountMap: Record<Exclude<BillingCycle, "trial">, string> = {
      monthly: "Rp 15.000",
      yearly: "Rp 99.000",
      lifetime: "Rp 179.000",
    };
    const methodLabelMap: Record<
      Exclude<PaymentMethodId, "voucher" | "trial">,
      string
    > = {
      qris: "QRIS",
      ewallet: "E-Wallet / VA",
      google_play: "Google Play",
    };

    const subscription: SubscriptionRecord = {
      tier: "pro",
      cycle,
      startedAt: now,
      expiresAt: buildDurationExpiresAt(cycle, now),
      trialUsed: found.account.subscription.trialUsed,
      source: method === "google_play" ? "google_play" : "local",
    };

    const entry: PurchaseHistoryItem = {
      id: makeId("tx"),
      cycle,
      method,
      amountLabel: amountMap[cycle],
      status: "active",
      note: `Simulasi aktivasi via ${methodLabelMap[method]}`,
      createdAt: now,
    };

    found.map[found.emailKey] = {
      ...found.account,
      subscription,
      history: [entry, ...found.account.history].slice(0, 25),
    };
    writeAccountsMap(found.map);

    return { subscription, entry };
  },

  async startFreeTrial(userId) {
    const found = findAccountByUserId(userId);
    if (!found) {
      throw new Error("Silakan masuk terlebih dahulu untuk memulai uji coba.");
    }
    if (found.account.subscription.trialUsed) {
      throw new Error("Uji coba gratis 7 hari sudah pernah digunakan di akun ini.");
    }

    const now = Date.now();
    const subscription: SubscriptionRecord = {
      tier: "pro",
      cycle: "trial",
      startedAt: now,
      expiresAt: buildDurationExpiresAt("trial", now),
      trialUsed: true,
      source: "local",
    };

    const entry: PurchaseHistoryItem = {
      id: makeId("tx"),
      cycle: "trial",
      method: "trial",
      amountLabel: "Rp 0 (7 Hari)",
      status: "active",
      note: "Uji coba gratis QSH Pro 7 hari",
      createdAt: now,
    };

    found.map[found.emailKey] = {
      ...found.account,
      subscription,
      history: [entry, ...found.account.history].slice(0, 25),
    };
    writeAccountsMap(found.map);

    return { subscription, entry };
  },

  async redeemVoucher(userId, rawCode) {
    const found = findAccountByUserId(userId);
    if (!found) {
      throw new Error("Silakan masuk terlebih dahulu untuk menukarkan voucher.");
    }
    const code = rawCode.trim().toUpperCase();
    const voucher = VOUCHER_CATALOG[code];
    if (!voucher) {
      throw new Error(
        "Kode voucher tidak dikenali. Coba BERKAH7, QSHPRO2026, atau AUDIRALIFETIME."
      );
    }

    const now = Date.now();
    const subscription: SubscriptionRecord = {
      tier: "pro",
      cycle: voucher.cycle,
      startedAt: now,
      expiresAt: buildDurationExpiresAt(voucher.cycle, now),
      trialUsed:
        found.account.subscription.trialUsed || voucher.cycle === "trial",
      source: "local",
    };

    const entry: PurchaseHistoryItem = {
      id: makeId("vch"),
      cycle: voucher.cycle,
      method: "voucher",
      amountLabel: voucher.amountLabel,
      status: "active",
      note: voucher.note,
      createdAt: now,
    };

    found.map[found.emailKey] = {
      ...found.account,
      subscription,
      history: [entry, ...found.account.history].slice(0, 25),
    };
    writeAccountsMap(found.map);

    return { subscription, entry };
  },

  async downgradeToFree(userId) {
    const found = findAccountByUserId(userId);
    const nextSub: SubscriptionRecord = {
      ...DEFAULT_FREE_SUBSCRIPTION,
      trialUsed: found?.account.subscription.trialUsed ?? false,
    };
    if (found) {
      found.map[found.emailKey] = {
        ...found.account,
        subscription: nextSub,
      };
      writeAccountsMap(found.map);
    }
    return nextSub;
  },

  async pushCloudSync(userId) {
    const payloadJson = await exportUserBackupJson();
    const parsed = JSON.parse(payloadJson) as {
      data?: {
        bookmarks?: unknown[];
        iqroProgress?: unknown[];
        ibadahLogs?: unknown[];
      };
    };
    const now = Date.now();
    const snapshot: CloudSyncSnapshot = {
      userId,
      syncedAt: now,
      payloadJson,
      summary: {
        bookmarks: parsed.data?.bookmarks?.length ?? 0,
        iqroLessons: parsed.data?.iqroProgress?.length ?? 0,
        ibadahDays: parsed.data?.ibadahLogs?.length ?? 0,
      },
    };

    const syncMap = readCloudSyncMap();
    syncMap[userId] = snapshot;
    writeCloudSyncMap(syncMap);

    const found = findAccountByUserId(userId);
    if (found) {
      found.map[found.emailKey] = {
        ...found.account,
        lastSyncedAt: now,
      };
      writeAccountsMap(found.map);
    }

    return snapshot;
  },

  async pullCloudSync(userId, options) {
    const syncMap = readCloudSyncMap();
    const snapshot = syncMap[userId];
    if (!snapshot) {
      throw new Error(
        "Belum ada cadangan Cloud Sync untuk akun ini. Tekan Sinkronkan Sekarang terlebih dahulu."
      );
    }

    const res = await importUserBackupJson(snapshot.payloadJson, options);
    return {
      syncedAt: snapshot.syncedAt,
      bookmarksRestored: res.bookmarksRestored,
    };
  },
};

export function getActiveAuthAdapter(): AuthProviderAdapter &
  SubscriptionProviderAdapter {
  return isSupabaseConfigured() ? supabaseAuthAdapter : localAuthAdapter;
}

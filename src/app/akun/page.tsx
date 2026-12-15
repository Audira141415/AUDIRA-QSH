"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  Cloud,
  CloudDownload,
  CloudUpload,
  Crown,
  Edit3,
  History,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trash2,
  UserPlus,
} from "lucide-react";
import {
  CORE_FREE_HIGHLIGHTS,
  PRICING_PLANS,
  PRO_FEATURES,
  formatCycleLabel,
} from "@/lib/entitlements";
import { triggerHaptic } from "@/lib/native-bridge";
import { isDemoBillingEnabled } from "@/lib/supabase";
import { useHydrated } from "@/lib/use-hydrated";
import { isProActive, useAuthStore } from "@/stores/authStore";

function formatDateId(ts: number | null | undefined): string {
  if (!ts) return "-";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(ts));
  } catch {
    return "-";
  }
}

function getInitials(name: string): string {
  const cleaned = name
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "QS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AkunPage() {
  const hydrated = useHydrated();
  const {
    backendMode,
    user,
    subscription,
    history,
    lastSyncedAt,
    recoveryMode,
    openAuthModal,
    openPaywall,
    loginWithGoogle,
    loginDemo,
    logout,
    updateName,
    updatePassword,
    deleteAccount,
    setRecoveryMode,
    startFreeTrial,
    redeemVoucher,
    downgradeToFree,
    syncNow,
    restoreFromCloud,
  } = useAuthStore();

  const activeUser = hydrated ? user : null;
  const proActive = hydrated && isProActive(subscription);
  const demoCheckoutAllowed = backendMode === "local" || isDemoBillingEnabled();

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [restoreMode, setRestoreMode] = useState<"merge" | "replace">("merge");
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [voucherCode, setVoucherCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await updateName(nameInput);
      setEditingName(false);
      setStatusMsg("Nama profil berhasil diperbarui.");
      void triggerHaptic("light");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal menyimpan nama.");
    } finally {
      setBusy(false);
    }
  };

  const handleSyncNow = async () => {
    if (!proActive) {
      openPaywall("cloud_sync");
      return;
    }
    if (busy) return;
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await syncNow();
      setStatusMsg(
        `Sinkronisasi selesai (${res.bookmarks} bookmark, ${res.iqroLessons} Iqro, ${res.ibadahDays} hari log ibadah tersimpan).`
      );
      void triggerHaptic("medium");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal menyinkronkan data.");
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreCloud = async () => {
    if (!proActive) {
      openPaywall("cloud_sync");
      return;
    }
    if (busy) return;
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await restoreFromCloud({ mode: restoreMode });
      setStatusMsg(
        `Data berhasil dipulihkan dari cadangan (${res.bookmarksRestored} bookmark dipulihkan · mode ${
          restoreMode === "replace" ? "Timpa Lokal" : "Gabung"
        }).`
      );
      void triggerHaptic("medium");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Belum ada cadangan Cloud Sync.");
    } finally {
      setBusy(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (newPassword.length < 6) {
      setErrorMsg("Kata sandi baru minimal 6 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("Konfirmasi kata sandi tidak cocok.");
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await updatePassword(newPassword);
      setNewPassword("");
      setConfirmPassword("");
      setStatusMsg("Kata sandi berhasil diperbarui. Anda sekarang dapat masuk menggunakan kata sandi baru.");
      void triggerHaptic("medium");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal memperbarui kata sandi.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || deleteConfirmText.trim().toUpperCase() !== "HAPUS") return;
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await deleteAccount();
      setDeleteConfirmOpen(false);
      setDeleteConfirmText("");
      setStatusMsg(
        res.authDeleted
          ? "Akun dan seluruh data pribadi Anda telah dihapus permanen."
          : "Seluruh data profil, langganan, dan ibadah Anda telah dihapus."
      );
      void triggerHaptic("heavy");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal menghapus akun.");
    } finally {
      setBusy(false);
    }
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUser) {
      openAuthModal("login");
      return;
    }
    if (busy || !voucherCode.trim()) return;
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const entry = await redeemVoucher(voucherCode);
      setVoucherCode("");
      setStatusMsg(`Voucher berhasil ditukar (${entry.note}).`);
      void triggerHaptic("medium");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Voucher tidak valid.");
    } finally {
      setBusy(false);
    }
  };

  const handleStartTrial = async () => {
    if (!activeUser) {
      openPaywall("cloud_sync");
      return;
    }
    if (busy) return;
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await startFreeTrial();
      setStatusMsg("Uji coba gratis QSH Pro 7 hari aktif!");
      void triggerHaptic("medium");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal memulai uji coba.");
    } finally {
      setBusy(false);
    }
  };

  const handleDowngradeDemo = async () => {
    if (busy) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await downgradeToFree();
      setStatusMsg("Akun dikembalikan ke mode Gratis (simulasi uji).");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Akun &amp; AUDIRA QSH Pro
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Kelola profil, sinkronisasi data ibadah, dan status keanggotaan Pro.
          </p>
        </div>

        {activeUser && (
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-muted)] hover:border-red-500/40 hover:text-red-500"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar</span>
          </button>
        )}
      </header>

      {errorMsg && (
        <div className="rounded-2xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-500">
          {errorMsg}
        </div>
      )}

      {statusMsg && (
        <div className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-3 text-xs font-semibold text-[var(--accent)]">
          {statusMsg}
        </div>
      )}

      {/* PASSWORD RECOVERY CARD (Triggered via Email Reset Link) */}
      {hydrated && recoveryMode && (
        <section className="surface-card space-y-3 rounded-3xl border-[var(--gold)]/50 p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-[var(--gold)]">
                <KeyRound className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[var(--text)]">
                  Atur Ulang Kata Sandi Baru
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Tautan pemulihan terverifikasi. Masukkan kata sandi baru Anda di bawah ini.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRecoveryMode(false)}
              className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              Tutup
            </button>
          </div>

          <form onSubmit={handleUpdatePassword} className="grid gap-3 sm:grid-cols-2">
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Kata sandi baru (min. 6 karakter)"
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
            />
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi kata sandi baru"
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
            />
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-[var(--accent-foreground)] disabled:opacity-60"
              >
                {busy ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* GUEST HERO VS SIGNED-IN PROFILE CARD */}
      {!activeUser ? (
        <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-gradient-to-br from-[#1b5e4b] via-[#154c3d] to-[#0d352a] p-5 text-white shadow-md sm:p-6">
          <div
            aria-hidden="true"
            className="islamic-pattern-bg pointer-events-none absolute inset-0 opacity-10"
          />
          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Mode Tamu Aktif</span>
            </div>

            <div>
              <h2 className="text-xl font-bold sm:text-2xl">
                Masuk atau Daftar Akun AUDIRA QSH
              </h2>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-white/85 sm:text-sm">
                Ibadah inti tetap bisa langsung digunakan tanpa login. Buat akun gratis untuk menyimpan profil, mencoba QSH Pro 7 hari gratis, dan menyiapkan sinkronisasi antar perangkat.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0f392d] shadow-xs transition hover:bg-white/90"
              >
                <LogIn className="h-4 w-4" />
                <span>Masuk Akun</span>
              </button>

              <button
                type="button"
                onClick={() => openAuthModal("register")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
              >
                <UserPlus className="h-4 w-4" />
                <span>Daftar Gratis</span>
              </button>

              <button
                type="button"
                onClick={() => openPaywall()}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-300 px-4 py-2.5 text-xs font-bold text-[#171204] shadow-xs transition hover:bg-amber-200"
              >
                <Crown className="h-4 w-4" />
                <span>Lihat QSH Pro</span>
              </button>

              {backendMode === "supabase" ? (
                <button
                  type="button"
                  onClick={() => void loginWithGoogle().catch((e) => setErrorMsg(e instanceof Error ? e.message : "Gagal masuk dengan Google."))}
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-300/45 bg-amber-300/15 px-3.5 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-300/25"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Masuk Google</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void loginDemo("pro")}
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-300/45 bg-amber-300/15 px-3.5 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-300/25"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Coba Demo Pro</span>
                </button>
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="surface-card space-y-4 rounded-3xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold ${
                  proActive
                    ? "bg-[var(--gold-soft)] text-[var(--gold)] ring-2 ring-[var(--gold)]/40"
                    : "bg-[var(--accent-soft)] text-[var(--accent)]"
                }`}
              >
                {getInitials(activeUser.name)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-lg font-bold text-[var(--text)]">
                    {activeUser.name}
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      proActive
                        ? "bg-[var(--gold)] text-[#171204]"
                        : "bg-[var(--surface-muted)] text-[var(--text-muted)]"
                    }`}
                  >
                    {proActive && <Crown className="h-3 w-3" />}
                    <span>
                      {proActive
                        ? `QSH PRO · ${formatCycleLabel(subscription.cycle)}`
                        : "PAKET GRATIS"}
                    </span>
                  </span>
                </div>
                <p className="truncate text-xs text-[var(--text-muted)]">
                  {activeUser.email}
                  {activeUser.isDemo ? " · Akun Demo" : ""}
                </p>
                {proActive && (
                  <p className="mt-1 text-[11px] font-medium text-[var(--accent)]">
                    {subscription.expiresAt === null
                      ? "Berlaku selamanya (Lifetime)"
                      : `Aktif hingga ${formatDateId(subscription.expiresAt)}`}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setNameInput(activeUser.name);
                setEditingName((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)]"
            >
              <Edit3 className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>{editingName ? "Batal" : "Ubah Nama"}</span>
            </button>
          </div>

          {editingName && (
            <form
              onSubmit={handleSaveName}
              className="flex flex-col gap-2 border-t border-[var(--border)] pt-3 sm:flex-row"
            >
              <input
                type="text"
                required
                minLength={2}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Nama lengkap..."
                className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-foreground)]"
              >
                Simpan Nama
              </button>
            </form>
          )}
        </section>
      )}

      {/* CLOUD SYNC CARD */}
      <section className="surface-card space-y-3.5 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                proActive
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "bg-[var(--gold-soft)] text-[var(--gold)]"
              }`}
            >
              <Cloud className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-[var(--text)]">
                  Cloud Sync Data Ibadah
                </h2>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    backendMode === "supabase"
                      ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "bg-[var(--surface-muted)] text-[var(--text-muted)]"
                  }`}
                >
                  {backendMode === "supabase"
                    ? "Supabase Cloud"
                    : "Mode Lokal · Offline-First"}
                </span>
                {!proActive && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--gold)]">
                    <Lock className="h-2.5 w-2.5" />
                    PRO
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                {lastSyncedAt
                  ? `Sinkronisasi terakhir: ${formatDateId(lastSyncedAt)}`
                  : backendMode === "supabase"
                  ? "Terhubung ke server Supabase Cloud untuk sinkronisasi lintas perangkat."
                  : "Isi .env.local + jalankan supabase/schema.sql untuk mengaktifkan sinkronisasi cloud lintas perangkat."}
              </p>
            </div>
          </div>
        </div>

        {proActive ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSyncNow()}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-[var(--accent-foreground)] disabled:opacity-60"
              >
                <CloudUpload className="h-4 w-4" />
                <span>Simpan ke Cloud</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleRestoreCloud()}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)] disabled:opacity-60"
              >
                <CloudDownload className="h-4 w-4 text-[var(--accent)]" />
                <span>Pulihkan dari Cloud</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
              <span className="font-semibold text-[var(--text)]">Mode Pulihkan:</span>
              <button
                type="button"
                onClick={() => setRestoreMode("merge")}
                className={`rounded-lg border px-2.5 py-1 font-semibold transition ${
                  restoreMode === "merge"
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--bg)]"
                }`}
              >
                Gabung dengan data lokal
              </button>
              <button
                type="button"
                onClick={() => setRestoreMode("replace")}
                className={`rounded-lg border px-2.5 py-1 font-semibold transition ${
                  restoreMode === "replace"
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--bg)]"
                }`}
              >
                Timpa penuh sesuai Cloud
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--gold)]/35 bg-[var(--gold-soft)]/50 px-4 py-3">
            <p className="text-xs text-[var(--text)]">
              Sinkronisasi manual lintas perangkat (Simpan &amp; Pulihkan snapshot cloud) tersedia di paket <strong>QSH Pro</strong>. (Export/Import Backup JSON tetap gratis di menu Setelan).
            </p>
            <button
              type="button"
              onClick={() => openPaywall("cloud_sync")}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[var(--gold)] px-3.5 py-2 text-xs font-bold text-[#171204]"
            >
              <Crown className="h-3.5 w-3.5" />
              <span>Buka Cloud Sync</span>
            </button>
          </div>
        )}
      </section>

      {/* SUBSCRIPTION MANAGEMENT & VOUCHER */}
      <section className="surface-card space-y-4 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[var(--text)]">
              Langganan &amp; Kode Voucher
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {proActive
                ? "Semua fitur kenyamanan & kedalaman ibadah QSH Pro telah terbuka."
                : "Pilih paket bulanan, tahunan, atau sekali bayar (Lifetime)."}
            </p>
          </div>

          {!proActive ? (
            <button
              type="button"
              onClick={() => openPaywall()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--gold)] px-4 py-2 text-xs font-bold text-[#171204]"
            >
              <Crown className="h-3.5 w-3.5" />
              <span>Upgrade QSH Pro</span>
            </button>
          ) : demoCheckoutAllowed ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleDowngradeDemo()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Uji Mode Gratis</span>
            </button>
          ) : null}
        </div>

        {!proActive && (
          <div className="grid gap-2.5 sm:grid-cols-3">
            {PRICING_PLANS.map((plan) => (
              <button
                key={plan.cycle}
                type="button"
                onClick={() => openPaywall()}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-left transition hover:border-[var(--gold)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {plan.name}
                    </span>
                    {plan.badge && (
                      <span className="rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--gold)]">
                        {plan.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-lg font-extrabold text-[var(--text)]">
                    {plan.priceLabel}
                    <span className="ml-1 text-xs font-medium text-[var(--text-muted)]">
                      {plan.periodLabel}
                    </span>
                  </p>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-muted)]">
                  {plan.description}
                </p>
              </button>
            ))}
          </div>
        )}

        {!proActive && (!activeUser || !subscription.trialUsed) && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleStartTrial()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-2.5 text-xs font-bold text-[var(--accent)]"
          >
            <Sparkles className="h-4 w-4" />
            <span>Mulai Uji Coba Gratis 7 Hari Tanpa Biaya</span>
          </button>
        )}

        <form
          onSubmit={handleRedeem}
          className="space-y-2 border-t border-[var(--border)] pt-3"
        >
          <label
            htmlFor="akun-voucher"
            className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]"
          >
            <Ticket className="h-4 w-4 text-[var(--gold)]" />
            <span>Tukar Kode Voucher</span>
          </label>
          <div className="flex gap-2">
            <input
              id="akun-voucher"
              type="text"
              value={voucherCode}
              onChange={(e) => setVoucherCode(e.target.value)}
              placeholder="Contoh: QSHPRO2026"
              className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs uppercase focus:border-[var(--accent)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !voucherCode.trim()}
              className="shrink-0 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-foreground)] disabled:opacity-50"
            >
              Tukar
            </button>
          </div>
          {demoCheckoutAllowed && (
            <p className="text-[11px] text-[var(--text-muted)]">
              Kode simulasi tersedia: <code>BERKAH7</code>, <code>QSHPRO2026</code>,{" "}
              <code>AUDIRALIFETIME</code>.
            </p>
          )}
        </form>
      </section>

      {/* ETHICAL FREEMIUM COMPARISON */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="surface-card space-y-3 rounded-2xl p-5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--accent)]">
            Ibadah Inti · 100% Gratis Selamanya
          </h3>
          <ul className="space-y-2 text-xs leading-relaxed text-[var(--text)]">
            {CORE_FREE_HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="surface-card space-y-3 rounded-2xl border-[var(--gold)]/35 p-5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--gold)]">
            Keunggulan Penuh QSH Pro
          </h3>
          <ul className="space-y-2 text-xs leading-relaxed text-[var(--text)]">
            {Object.values(PRO_FEATURES).map((feat) => (
              <li key={feat.key} className="flex items-start gap-2">
                <Crown className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold)]" />
                <div>
                  <p className="font-semibold text-[var(--text)]">{feat.title}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {feat.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* TRANSACTION / ACTIVATION HISTORY */}
      {activeUser && (
        <section className="surface-card space-y-3 rounded-2xl p-5">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="text-base font-bold text-[var(--text)]">
              Riwayat Aktivasi &amp; Langganan
            </h2>
          </div>

          {history.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Belum ada riwayat aktivasi paket Pro di akun ini.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border)]/70 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[var(--text)]">
                      {formatCycleLabel(item.cycle)} · {item.amountLabel}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {item.note} · {formatDateId(item.createdAt)}
                    </p>
                  </div>
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[var(--accent)]">
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* DELETE ACCOUNT (Play Store / GDPR Compliance) */}
      {activeUser && (
        <section className="surface-card space-y-3 rounded-2xl border-red-500/30 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-red-500" />
              <div>
                <h2 className="text-sm font-bold text-[var(--text)]">
                  Hapus Akun &amp; Data Pribadi
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Menghapus profil, data Cloud Sync, bookmark lokal, dan riwayat ibadah secara permanen.
                </p>
              </div>
            </div>

            {!deleteConfirmOpen && (
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Hapus Akun</span>
              </button>
            )}
          </div>

          {deleteConfirmOpen && (
            <form
              onSubmit={handleDeleteAccount}
              className="space-y-3 rounded-2xl border border-red-500/30 bg-red-500/5 p-4"
            >
              <p className="text-xs font-medium text-[var(--text)]">
                Tindakan ini tidak dapat dibatalkan. Ketik <strong>HAPUS</strong> untuk mengonfirmasi penghapusan akun <strong>{activeUser.email}</strong>:
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="Ketik HAPUS"
                  className="min-w-0 flex-1 rounded-xl border border-red-500/40 bg-[var(--bg)] px-3 py-2 text-xs uppercase focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={busy || deleteConfirmText.trim().toUpperCase() !== "HAPUS"}
                  className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
                >
                  {busy ? "Menghapus..." : "Konfirmasi Hapus Permanen"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteConfirmOpen(false);
                    setDeleteConfirmText("");
                  }}
                  className="rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--text-muted)]"
                >
                  Batal
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* LEGAL LINKS */}
      <footer className="space-y-1.5 pb-2 text-center text-xs text-[var(--text-muted)]">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <Link href="/tentang" className="hover:text-[var(--accent)] hover:underline">
            Tentang &amp; Aturan
          </Link>
          <span>·</span>
          <Link href="/lisensi" className="hover:text-[var(--accent)] hover:underline">
            Lisensi &amp; EULA
          </Link>
          <span>·</span>
          <Link href="/ketentuan" className="hover:text-[var(--accent)] hover:underline">
            Ketentuan Layanan
          </Link>
          <span>·</span>
          <Link href="/privasi" className="hover:text-[var(--accent)] hover:underline">
            Kebijakan Privasi
          </Link>
          <span>·</span>
          <Link href="/penafian" className="hover:text-[var(--accent)] hover:underline">
            Penafian
          </Link>
          <span>·</span>
          <Link href="/pengembalian-dana" className="hover:text-[var(--accent)] hover:underline">
            Refund
          </Link>
        </div>
        <p className="text-[11px]">
          © 2026 AUDIRA (Agus Dwi Rianto) · All Rights Reserved
        </p>
      </footer>
    </div>
  );
}

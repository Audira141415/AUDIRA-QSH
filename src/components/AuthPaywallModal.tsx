"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  Crown,
  Eye,
  EyeOff,
  Lock,
  Sparkles,
  Ticket,
  UserCheck,
  X,
} from "lucide-react";
import {
  CORE_FREE_HIGHLIGHTS,
  PAYMENT_METHOD_OPTIONS,
  PRICING_PLANS,
  PRO_FEATURES,
  type BillingCycle,
  type PaymentMethodId,
} from "@/lib/entitlements";
import { triggerHaptic } from "@/lib/native-bridge";
import { isDemoBillingEnabled } from "@/lib/supabase";
import { useHydrated } from "@/lib/use-hydrated";
import { isProActive, useAuthStore } from "@/stores/authStore";
import { useSettingsStore } from "@/stores/settingsStore";

const CURRENT_LEGAL_VERSION = "2026-12-15";

export function AuthPaywallModal() {
  const hydrated = useHydrated();
  const {
    backendMode,
    user,
    subscription,
    modalOpen,
    modalTab,
    lockedFeature,
    pendingReturnToUpgrade,
    closeModal,
    setModalTab,
    setPendingReturnToUpgrade,
    register,
    login,
    loginWithGoogle,
    requestPasswordReset,
    loginDemo,
    activateSubscription,
    startFreeTrial,
    redeemVoucher,
  } = useAuthStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [selectedCycle, setSelectedCycle] =
    useState<Exclude<BillingCycle, "trial">>("yearly");
  const [selectedMethod, setSelectedMethod] =
    useState<Exclude<PaymentMethodId, "voucher" | "trial">>("qris");
  const [voucherOpen, setVoucherOpen] = useState(false);
  const [voucherCode, setVoucherCode] = useState("");
  const legalConsentVersion = useSettingsStore((s) => s.legalConsentVersion);
  const acceptLegalConsent = useSettingsStore((s) => s.acceptLegalConsent);
  const [consentChecked, setConsentChecked] = useState(false);

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const proActive = hydrated && isProActive(subscription);
  const demoCheckoutAllowed = backendMode === "local" || isDemoBillingEnabled();
  const activeFeatureMeta = lockedFeature ? PRO_FEATURES[lockedFeature] : null;

  useEffect(() => {
    if (!modalOpen) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, modalTab, closeModal]);

  if (!modalOpen) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (modalTab === "register" && !consentChecked) {
      setErrorMsg(
        "Silakan centang persetujuan Ketentuan Layanan, Kebijakan Privasi, Penafian, & Lisensi AUDIRA sebelum mendaftar."
      );
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      if (modalTab === "register") {
        acceptLegalConsent(CURRENT_LEGAL_VERSION);
        const res = await register({ name, email, password });
        if (res.requiresEmailConfirmation) {
          setSuccessMsg(
            `Pendaftaran berhasil! Silakan cek kotak masuk (${email}) untuk mengonfirmasi email sebelum masuk.`
          );
          setPassword("");
          return;
        }
      } else {
        await login({ email, password });
        if (!legalConsentVersion) {
          acceptLegalConsent(CURRENT_LEGAL_VERSION);
        }
      }
      void triggerHaptic("medium");
      setPassword("");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Terjadi kesalahan autentikasi."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (busy) return;
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await loginWithGoogle();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal masuk dengan Google."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async () => {
    if (busy) return;
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await requestPasswordReset(email);
      setSuccessMsg(
        `Tautan atur ulang kata sandi telah dikirim ke ${email}. Silakan cek kotak masuk Anda.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Gagal mengirim tautan atur ulang kata sandi."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDemoLogin = async (tier: "free" | "pro") => {
    if (busy) return;
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await loginDemo(tier);
      void triggerHaptic("medium");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal memuat akun demo.");
    } finally {
      setBusy(false);
    }
  };

  const requireAccountForUpgrade = (): boolean => {
    if (user) return true;
    setPendingReturnToUpgrade(true);
    setModalTab("register");
    setErrorMsg(
      "Daftar atau masuk akun terlebih dahulu agar status QSH Pro tersimpan di profil Anda."
    );
    return false;
  };

  const handleActivatePlan = async () => {
    if (busy) return;
    if (!requireAccountForUpgrade()) return;
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const entry = await activateSubscription(selectedCycle, selectedMethod);
      void triggerHaptic("medium");
      setSuccessMsg(
        `Alhamdulillah! QSH Pro (${entry.amountLabel}) berhasil diaktifkan.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal mengaktifkan paket.");
    } finally {
      setBusy(false);
    }
  };

  const handleStartTrial = async () => {
    if (busy) return;
    if (!requireAccountForUpgrade()) return;
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await startFreeTrial();
      void triggerHaptic("medium");
      setSuccessMsg("Uji coba gratis QSH Pro 7 hari telah aktif!");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memulai uji coba gratis."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRedeemVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !voucherCode.trim()) return;
    if (!requireAccountForUpgrade()) return;
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const entry = await redeemVoucher(voucherCode);
      void triggerHaptic("medium");
      setVoucherCode("");
      setSuccessMsg(`Voucher berhasil ditukar (${entry.note}).`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Kode voucher tidak dapat diproses."
      );
    } finally {
      setBusy(false);
    }
  };

  const selectedPlan =
    PRICING_PLANS.find((p) => p.cycle === selectedCycle) ?? PRICING_PLANS[1];

  return (
    <div
      onClick={closeModal}
      role="dialog"
      aria-modal="true"
      aria-label="Akun dan QSH Pro"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl sm:rounded-3xl"
      >
        {/* Modal Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-[var(--gold)]">
              <Crown className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--text)]">
                {modalTab === "upgrade"
                  ? "AUDIRA QSH Pro"
                  : modalTab === "register"
                  ? "Daftar Akun QSH"
                  : "Masuk Akun QSH"}
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                {modalTab === "upgrade"
                  ? "Ibadah inti tetap gratis · Pro untuk kenyamanan & sync"
                  : "Simpan progres tilawah, bookmark & paket Pro Anda"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeModal}
            aria-label="Tutup jendela akun"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="shrink-0 border-b border-[var(--border)]/70 bg-[var(--bg)]/50 px-5 py-2.5">
          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1">
            {[
              { id: "login" as const, label: "Masuk" },
              { id: "register" as const, label: "Daftar" },
              { id: "upgrade" as const, label: "QSH Pro" },
            ].map((t) => {
              const active = modalTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setSuccessMsg(null);
                    setModalTab(t.id);
                  }}
                  className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
                    active
                      ? t.id === "upgrade"
                        ? "bg-[var(--gold)] text-[#171204]"
                        : "bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text)]"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] pt-4">
          {errorMsg && (
            <div className="rounded-2xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-500">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--accent)]">
              {successMsg}
            </div>
          )}

          {/* AUTH VIEWS: LOGIN & REGISTER */}
          {(modalTab === "login" || modalTab === "register") && (
            <div className="space-y-4">
              {pendingReturnToUpgrade && (
                <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--gold)]/35 bg-[var(--gold-soft)] px-3.5 py-2.5 text-xs text-[var(--text)]">
                  <Sparkles className="h-4 w-4 shrink-0 text-[var(--gold)]" />
                  <span>
                    Setelah masuk/daftar, Anda akan langsung diarahkan kembali ke halaman aktivasi{" "}
                    <strong>QSH Pro</strong>.
                  </span>
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-3">
                {modalTab === "register" && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
                    >
                      Nama Lengkap
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      required
                      minLength={2}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Contoh: Ahmad Fauzi"
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
                  >
                    Alamat Email
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
                  >
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2.5 pl-3.5 pr-10 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={
                        showPassword
                          ? "Sembunyikan kata sandi"
                          : "Tampilkan kata sandi"
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text)]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {modalTab === "login" && backendMode === "supabase" && (
                    <div className="mt-1.5 flex justify-end">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleResetPassword()}
                        className="text-[11px] font-semibold text-[var(--accent)] hover:underline"
                      >
                        Lupa kata sandi?
                      </button>
                    </div>
                  )}
                </div>

                {modalTab === "register" && (
                  <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-[11px] leading-relaxed text-[var(--text-muted)]">
                    <input
                      type="checkbox"
                      checked={consentChecked}
                      onChange={(e) => setConsentChecked(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
                    />
                    <span>
                      Saya berusia minimal 13 tahun (atau didampingi orang tua) serta menyetujui{" "}
                      <Link href="/ketentuan" onClick={closeModal} className="font-semibold text-[var(--accent)] underline">
                        Ketentuan Layanan
                      </Link>
                      ,{" "}
                      <Link href="/privasi" onClick={closeModal} className="font-semibold text-[var(--accent)] underline">
                        Kebijakan Privasi
                      </Link>
                      ,{" "}
                      <Link href="/penafian" onClick={closeModal} className="font-semibold text-[var(--accent)] underline">
                        Penafian
                      </Link>
                      , &amp;{" "}
                      <Link href="/lisensi" onClick={closeModal} className="font-semibold text-[var(--accent)] underline">
                        Lisensi AUDIRA
                      </Link>
                      .
                    </span>
                  </label>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-95 disabled:opacity-60"
                >
                  {busy
                    ? "Memproses..."
                    : modalTab === "register"
                    ? "Daftar Akun Gratis"
                    : "Masuk Sekarang"}
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-1 border-t border-[var(--border)]" />
                <span className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {backendMode === "supabase" ? "Atau OAuth" : "Atau Coba Cepat"}
                </span>
                <div className="flex-1 border-t border-[var(--border)]" />
              </div>

              {backendMode === "supabase" ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleGoogleLogin()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs font-bold text-[var(--text)] transition hover:bg-[var(--surface-muted)] disabled:opacity-60"
                >
                  <UserCheck className="h-4 w-4 text-[var(--accent)]" />
                  <span>Lanjutkan dengan Google</span>
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDemoLogin("free")}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)]"
                  >
                    <UserCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>Demo Gratis</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDemoLogin("pro")}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--gold)]/45 bg-[var(--gold-soft)] px-3 py-2.5 text-xs font-bold text-[var(--gold)] hover:opacity-90"
                  >
                    <Crown className="h-3.5 w-3.5" />
                    <span>Demo QSH Pro</span>
                  </button>
                </div>
              )}

              <p className="rounded-xl bg-[var(--bg)] px-3.5 py-2.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
                {backendMode === "supabase"
                  ? "Supabase Cloud Aktif: autentikasi & status langganan tersinkronisasi aman dengan server Supabase."
                  : "Mode Lokal Aktif · Siap Supabase: akun tersimpan di perangkat ini dan otomatis beralih ke Supabase saat .env.local diisi."}
              </p>
            </div>
          )}

          {/* PAYWALL / UPGRADE VIEW */}
          {modalTab === "upgrade" && (
            <div className="space-y-4">
              {activeFeatureMeta && (
                <div className="rounded-2xl border border-[var(--gold)]/45 bg-[var(--gold-soft)] p-3.5">
                  <div className="flex items-start gap-2.5">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold)]" />
                    <div>
                      <p className="text-xs font-bold text-[var(--gold)]">
                        Fitur QSH Pro: {activeFeatureMeta.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[var(--text)]">
                        {activeFeatureMeta.description}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {proActive && (
                <div className="rounded-2xl border border-[var(--accent)]/45 bg-[var(--accent-soft)] p-3.5 text-xs">
                  <p className="font-bold text-[var(--accent)]">
                    Status Akun: QSH Pro Aktif
                  </p>
                  <p className="mt-0.5 text-[var(--text)]">
                    Seluruh fitur Pro sudah terbuka di akun {user?.name ?? "Anda"}.
                  </p>
                </div>
              )}

              {/* Ethical Freemium Promise */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                    Tetap 100% Gratis
                  </p>
                  <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
                    {CORE_FREE_HIGHLIGHTS.map((item) => (
                      <li key={item} className="flex items-start gap-1.5">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-[var(--gold)]/40 bg-[var(--gold-soft)]/50 p-3.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
                    Terbuka di QSH Pro
                  </p>
                  <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-[var(--text)]">
                    {Object.values(PRO_FEATURES).map((feat) => (
                      <li key={feat.key} className="flex items-start gap-1.5">
                        <Crown className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--gold)]" />
                        <span>{feat.benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Pricing Cards */}
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Pilih Paket QSH Pro
                </p>
                <div className="grid gap-2">
                  {PRICING_PLANS.map((plan) => {
                    const selected = selectedCycle === plan.cycle;
                    return (
                      <button
                        key={plan.cycle}
                        type="button"
                        onClick={() => setSelectedCycle(plan.cycle)}
                        className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                          selected
                            ? "border-[var(--gold)] bg-[var(--gold-soft)] shadow-xs"
                            : "border-[var(--border)] bg-[var(--bg)] hover:border-[var(--gold)]/50"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[var(--text)]">
                              {plan.name}
                            </span>
                            {plan.badge && (
                              <span className="rounded-full bg-[var(--gold)] px-2 py-0.5 text-[10px] font-bold text-[#171204]">
                                {plan.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                            {plan.description}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-sm font-extrabold text-[var(--text)]">
                            {plan.priceLabel}
                          </p>
                          <p className="text-[10px] text-[var(--text-muted)]">
                            {plan.periodLabel}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment Method & Checkout */}
              {demoCheckoutAllowed ? (
                <>
                  <div>
                    <p className="mb-1.5 text-xs font-semibold text-[var(--text-muted)]">
                      Metode Pembayaran (Simulasi)
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {PAYMENT_METHOD_OPTIONS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setSelectedMethod(m.id)}
                          className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                            selectedMethod === m.id
                              ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                              : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)]"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleActivatePlan()}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--gold)] px-4 py-3 text-sm font-bold text-[#171204] shadow-sm transition hover:opacity-95 disabled:opacity-60"
                    >
                      <Crown className="h-4 w-4" />
                      <span>
                        {busy
                          ? "Memproses..."
                          : user
                          ? `Aktifkan ${selectedPlan.name} · ${selectedPlan.priceLabel}`
                          : `Daftar & Aktifkan · ${selectedPlan.priceLabel}`}
                      </span>
                    </button>

                    {(!user || !subscription.trialUsed) && !proActive && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleStartTrial()}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-2.5 text-xs font-bold text-[var(--accent)] transition hover:opacity-90 disabled:opacity-60"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Mulai Uji Coba Gratis 7 Hari</span>
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className="space-y-2.5 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                  <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                    Pembayaran otomatis (QRIS / Virtual Account / Google Play Billing) sedang dalam tahap finalisasi gateway. Anda dapat langsung mencoba seluruh fitur Pro dengan{" "}
                    <strong className="text-[var(--text)]">Uji Coba Gratis 7 Hari</strong> atau menukarkan kode voucher resmi.
                  </p>
                  {(!user || !subscription.trialUsed) && !proActive && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleStartTrial()}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--gold)] px-4 py-2.5 text-xs font-bold text-[#171204] transition hover:opacity-90 disabled:opacity-60"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Mulai Uji Coba Gratis 7 Hari</span>
                    </button>
                  )}
                </div>
              )}

              {/* Voucher Accordion */}
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3">
                <button
                  type="button"
                  onClick={() => setVoucherOpen((v) => !v)}
                  className="flex w-full items-center justify-between text-xs font-semibold text-[var(--text)]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Ticket className="h-4 w-4 text-[var(--gold)]" />
                    <span>Punya Kode Voucher?</span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[var(--text-muted)] transition-transform ${
                      voucherOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {voucherOpen && (
                  <form onSubmit={handleRedeemVoucher} className="mt-3 space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={voucherCode}
                        onChange={(e) => setVoucherCode(e.target.value)}
                        placeholder="Masukkan kode voucher..."
                        className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs uppercase text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={busy || !voucherCode.trim()}
                        className="shrink-0 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-foreground)] disabled:opacity-50"
                      >
                        Tukar
                      </button>
                    </div>
                    {demoCheckoutAllowed && (
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Kode uji simulasi: <code>BERKAH7</code>,{" "}
                        <code>QSHPRO2026</code>, atau <code>AUDIRALIFETIME</code>.
                      </p>
                    )}
                  </form>
                )}
              </div>

              <p className="text-center text-[11px] leading-relaxed text-[var(--text-muted)]">
                {backendMode === "supabase"
                  ? demoCheckoutAllowed
                    ? "Terhubung ke Supabase Cloud (Mode Staging Checkout)."
                    : "Terhubung ke Supabase Cloud — status langganan diverifikasi oleh server."
                  : "Mode Simulasi Lokal — tidak ada penagihan nyata. Isi .env.local untuk mengaktifkan Supabase Auth & Cloud Sync."}
              </p>

              <div className="space-y-1 text-center text-[11px] text-[var(--text-muted)]">
                <p>
                  Dengan melanjutkan, Anda menyetujui{" "}
                  <Link href="/ketentuan" onClick={closeModal} className="font-semibold text-[var(--accent)] hover:underline">
                    Ketentuan
                  </Link>
                  ,{" "}
                  <Link href="/privasi" onClick={closeModal} className="font-semibold text-[var(--accent)] hover:underline">
                    Privasi
                  </Link>
                  ,{" "}
                  <Link href="/penafian" onClick={closeModal} className="font-semibold text-[var(--accent)] hover:underline">
                    Penafian
                  </Link>
                  ,{" "}
                  <Link href="/pengembalian-dana" onClick={closeModal} className="font-semibold text-[var(--accent)] hover:underline">
                    Refund
                  </Link>
                  , &amp;{" "}
                  <Link href="/lisensi" onClick={closeModal} className="font-semibold text-[var(--accent)] hover:underline">
                    Lisensi AUDIRA
                  </Link>
                  .
                </p>
                <p className="text-[10px]">
                  © 2026 AUDIRA · Agus Dwi Rianto · All Rights Reserved
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpenCheck,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  FileCheck2,
  Globe,
  Lock,
  Mail,
  MessageCircle,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { ANDROID_PERMISSIONS, APK_RELEASE } from "@/data/apk-release";
import { copyTextSafe, isNativePlatform } from "@/lib/native-bridge";
import { useHydrated } from "@/lib/use-hydrated";
import { CURRENT_LEGAL_VERSION, useSettingsStore } from "@/stores/settingsStore";

const INSTALL_STEPS = [
  {
    step: "01",
    title: "Unduh APK Hanya dari Kanal Resmi AUDIRA",
    body: "Setujui ketentuan lisensi di atas, lalu tekan tombol Unduh Android APK resmi (GitHub Releases / portal resmi audira.my.id).",
  },
  {
    step: "02",
    title: "Verifikasi Checksum SHA-256 (Disarankan)",
    body: "Cocokkan nilai SHA-256 berkas APK yang terunduh dengan checksum resmi di bawah untuk memastikan berkas asli dan belum dimodifikasi.",
  },
  {
    step: "03",
    title: "Izinkan Pemasangan dari Browser Anda",
    body: "Saat Android meminta izin 'Install unknown apps', aktifkan hanya untuk browser yang Anda pakai mengunduh (Chrome/Firefox), lalu lanjutkan Install.",
  },
  {
    step: "04",
    title: "Buka AUDIRA QSH & Atur Lokasi Ibadah",
    body: "Setelah terpasang, izinkan lokasi/notifikasi bila ingin pengingat adzan akurat. Semua fitur inti (Qur'an, Sholat, Kiblat, Dzikir, Iqro, Zakat) bebas iklan.",
  },
];

const LEGAL_HUB_LINKS = [
  {
    href: "/lisensi",
    title: "Lisensi Komersial Berbayar & EULA",
    desc: "Ketentuan hak cipta AUDIRA, lisensi instansi/komersial, dan atribusi open-source.",
    icon: Scale,
  },
  {
    href: "/ketentuan",
    title: "Ketentuan Layanan (Terms)",
    desc: "Aturan penggunaan layanan web, PWA, Android APK, dan paket QSH Pro.",
    icon: BookOpenCheck,
  },
  {
    href: "/privasi",
    title: "Kebijakan Privasi (UU PDP)",
    desc: "Transparansi lokasi GPS, penyimpanan lokal IndexedDB, Cloud Sync, dan Hapus Akun.",
    icon: ShieldCheck,
  },
  {
    href: "/penafian",
    title: "Penafian Hukum & Keagamaan",
    desc: "Bukan fatwa/layanan medis, batas tanggung jawab (Liability), & Notice & Takedown.",
    icon: AlertTriangle,
  },
  {
    href: "/pengembalian-dana",
    title: "Kebijakan Refund & Anti-Abuse",
    desc: "Aturan pengembalian dana, Google Play Billing, & larangan Mod APK / scraping.",
    icon: CreditCard,
  },
  {
    href: "/tentang",
    title: "Tentang & Etika Penggunaan",
    desc: "Identitas aplikasi v0.1.0, adab konten suci, dan kontak resmi pengembang.",
    icon: Sparkles,
  },
];

export function UnduhClient() {
  const hydrated = useHydrated();
  const nativeApp = hydrated && isNativePlatform();

  const legalConsentVersion = useSettingsStore((s) => s.legalConsentVersion);
  const acceptLegalConsent = useSettingsStore((s) => s.acceptLegalConsent);

  const [manualToggle, setManualToggle] = useState<boolean | null>(null);
  const [consentPrompt, setConsentPrompt] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const previouslyAccepted =
    hydrated && legalConsentVersion === CURRENT_LEGAL_VERSION;
  const agreed = manualToggle ?? previouslyAccepted;

  const handleToggleConsent = () => {
    const next = !agreed;
    setManualToggle(next);
    if (next) {
      setConsentPrompt(false);
      acceptLegalConsent(CURRENT_LEGAL_VERSION);
    }
  };

  const handleCopySha = async () => {
    const ok = await copyTextSafe(APK_RELEASE.sha256);
    if (ok) {
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 2000);
    }
  };

  const handleCopyDownloadUrl = async () => {
    const ok = await copyTextSafe(APK_RELEASE.downloadUrl);
    if (ok) {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/lainnya"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Setelan &amp; Menu</span>
        </Link>

        <Link
          href="/lisensi"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--surface-muted)]"
        >
          <Scale className="h-3.5 w-3.5" />
          <span>Baca EULA &amp; Lisensi</span>
        </Link>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-gradient-to-br from-[#1b5e4b] via-[#154c3d] to-[#0d352a] p-6 text-white shadow-md sm:p-7">
        <div
          aria-hidden="true"
          className="islamic-pattern-bg pointer-events-none absolute inset-0 opacity-10"
        />

        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200">
              <Smartphone className="h-3.5 w-3.5" />
              <span>
                Versi {APK_RELEASE.versionName} · {APK_RELEASE.minAndroid}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-300/20 px-3 py-1 text-[11px] font-semibold text-amber-100">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{APK_RELEASE.releaseChannel}</span>
            </span>
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Unduh Aplikasi Resmi AUDIRA QSH
            </h1>
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-white/85 sm:text-sm">
              Pendamping ibadah harian Al-Qur&apos;an, Jadwal Sholat, Kiblat, Dzikir, Iqro 1–6, dan Zakat — bebas iklan selamanya dengan dukungan mode offline-first.
            </p>
          </div>

          {nativeApp ? (
            <div className="rounded-2xl border border-emerald-300/35 bg-black/25 p-4 text-xs text-white/90">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                <div className="min-w-0 flex-1 space-y-2">
                  <p className="font-bold text-white">
                    Anda sedang menggunakan AUDIRA QSH versi Android APK.
                  </p>
                  <p className="text-white/80">
                    Bagikan tautan resmi ini kepada keluarga atau jamaah agar mereka hanya mengunduh APK asli bebas modifikasi.
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyDownloadUrl}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-300 px-3.5 py-2 text-xs font-bold text-[#171204] transition hover:bg-amber-200"
                  >
                    {copiedUrl ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Tautan Unduhan Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Salin Tautan Unduhan APK</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 rounded-2xl border border-white/15 bg-black/20 p-4">
              {/* Clickwrap Consent before download */}
              <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-white/90">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={handleToggleConsent}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/40 accent-amber-300"
                />
                <span>
                  Saya telah membaca dan menyetujui{" "}
                  <Link
                    href="/lisensi"
                    className="font-semibold text-amber-200 underline hover:text-amber-100"
                  >
                    Lisensi &amp; EULA
                  </Link>
                  ,{" "}
                  <Link
                    href="/ketentuan"
                    className="font-semibold text-amber-200 underline hover:text-amber-100"
                  >
                    Ketentuan Layanan
                  </Link>
                  ,{" "}
                  <Link
                    href="/privasi"
                    className="font-semibold text-amber-200 underline hover:text-amber-100"
                  >
                    Kebijakan Privasi
                  </Link>
                  , dan{" "}
                  <Link
                    href="/penafian"
                    className="font-semibold text-amber-200 underline hover:text-amber-100"
                  >
                    Penafian
                  </Link>{" "}
                  AUDIRA QSH, serta tidak akan memodifikasi atau mendistribusikan ulang APK tanpa izin tertulis.
                </span>
              </label>

              {consentPrompt && !agreed && (
                <p className="rounded-xl bg-amber-400/20 px-3 py-2 text-[11px] font-medium text-amber-100">
                  Centang persetujuan Lisensi &amp; EULA terlebih dahulu sebelum mengunduh APK resmi.
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {agreed ? (
                  <a
                    href={APK_RELEASE.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => acceptLegalConsent(CURRENT_LEGAL_VERSION)}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-300 px-4 py-2.5 text-xs font-extrabold text-[#171204] shadow-sm transition hover:bg-amber-200 sm:text-sm"
                  >
                    <Download className="h-4 w-4" />
                    <span>
                      Unduh Android APK ({APK_RELEASE.versionName} ·{" "}
                      {APK_RELEASE.sizeLabel})
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConsentPrompt(true)}
                    className="inline-flex items-center gap-2 rounded-xl border border-amber-200/40 bg-white/10 px-4 py-2.5 text-xs font-bold text-white/85 transition hover:bg-white/15 sm:text-sm"
                  >
                    <Lock className="h-4 w-4 text-amber-200" />
                    <span>Setujui Lisensi untuk Unduh APK</span>
                  </button>
                )}

                <a
                  href={APK_RELEASE.githubReleasesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
                >
                  <span>Rilis GitHub Resmi</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <a
                  href="#pwa"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-3.5 py-2.5 text-xs font-semibold text-white/85 transition hover:bg-white/10"
                >
                  <span>Install PWA (iOS / Web)</span>
                </a>
              </div>
            </div>
          )}

          <p className="border-t border-white/15 pt-3 text-[11px] text-white/80">
            Hak Cipta © 2026 <strong>Agus Dwi Rianto (AUDIRA)</strong> · Audira Multimedia Digital / Audira Sukses Mandiri ·{" "}
            <span className="font-mono text-amber-200">
              {APK_RELEASE.packageId}
            </span>
          </p>
        </div>
      </section>

      {/* Release Specs & SHA-256 Verification */}
      <section className="surface-card space-y-4 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-[var(--accent)]" />
            <h2 className="text-base font-bold text-[var(--text)]">
              Spesifikasi Rilis &amp; Verifikasi Keaslian (Anti-Mod APK)
            </h2>
          </div>
          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)]">
            {APK_RELEASE.releaseDate}
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3">
          {[
            { label: "Application ID", value: APK_RELEASE.packageId, mono: true },
            {
              label: "Versi Aplikasi",
              value: `v${APK_RELEASE.versionName} (Build ${APK_RELEASE.versionCode})`,
            },
            { label: "Minimum OS", value: APK_RELEASE.minAndroid },
            { label: "Target SDK", value: APK_RELEASE.targetAndroid },
            { label: "Ukuran Berkas APK", value: APK_RELEASE.sizeLabel },
            { label: "Status Distribusi", value: APK_RELEASE.releaseChannel },
          ].map((spec) => (
            <div
              key={spec.label}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3"
            >
              <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                {spec.label}
              </p>
              <p
                className={`mt-0.5 text-xs font-bold text-[var(--text)] ${
                  spec.mono ? "font-mono" : ""
                }`}
              >
                {spec.value}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[var(--text)]">
              Checksum Resmi SHA-256 (app-debug.apk)
            </p>
            <button
              type="button"
              onClick={handleCopySha}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)] hover:bg-[var(--surface-muted)]"
            >
              {copiedHash ? (
                <>
                  <Check className="h-3 w-3" />
                  <span>Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Salin SHA-256</span>
                </>
              )}
            </button>
          </div>
          <p className="mt-2 break-all font-mono text-[11px] leading-relaxed text-[var(--text-muted)]">
            {APK_RELEASE.sha256}
          </p>
          <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-muted)]">
            Jangan memasang berkas APK yang berasal dari situs pihak ketiga tidak dikenal atau memiliki checksum berbeda. AUDIRA tidak bertanggung jawab atas kerusakan maupun penyalahgunaan dari berkas APK hasil modifikasi (*Mod APK*).
          </p>
        </div>
      </section>

      {/* Panduan Instalasi Android & PWA */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="surface-card space-y-3 rounded-2xl p-5">
          <h2 className="text-base font-bold text-[var(--text)]">
            Cara Pasang Android APK dengan Aman
          </h2>
          <div className="space-y-2.5">
            {INSTALL_STEPS.map((item) => (
              <div
                key={item.step}
                className="flex gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-xs font-extrabold text-[var(--accent)]">
                  {item.step}
                </span>
                <div>
                  <p className="text-xs font-bold text-[var(--text)]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-muted)]">
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          id="pwa"
          className="surface-card space-y-3 rounded-2xl p-5"
        >
          <h2 className="text-base font-bold text-[var(--text)]">
            Alternatif Tanpa APK: Install Web App (PWA)
          </h2>
          <p className="text-xs leading-relaxed text-[var(--text-muted)]">
            Untuk pengguna **iPhone/iPad (iOS)**, **Desktop**, atau pengguna Android yang tidak ingin memasang berkas APK terpisah, AUDIRA QSH juga dapat di-install langsung sebagai Progressive Web App:
          </p>
          <div className="space-y-2.5 text-xs leading-relaxed text-[var(--text-muted)]">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
              <p className="font-bold text-[var(--text)]">
                Android (Google Chrome / Edge)
              </p>
              <p className="mt-0.5">
                Buka situs AUDIRA QSH → ketuk ikon menu <strong>⋮</strong> di kanan atas → pilih <strong>Tambahkan ke Layar Utama / Install App</strong>.
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
              <p className="font-bold text-[var(--text)]">
                iPhone &amp; iPad (Safari)
              </p>
              <p className="mt-0.5">
                Buka di Safari → ketuk tombol <strong>Bagikan (Share)</strong> → pilih <strong>Tambah ke Layar Utama (Add to Home Screen)</strong>.
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
              <p className="font-bold text-[var(--text)]">
                Desktop (Chrome / Edge Windows &amp; macOS)
              </p>
              <p className="mt-0.5">
                Klik ikon <strong>Install</strong> di ujung kanan bilah alamat browser untuk membuka AUDIRA QSH sebagai aplikasi mandiri.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Android Permission Transparency */}
      <section className="surface-card space-y-3 rounded-2xl p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[var(--accent)]" />
          <h2 className="text-base font-bold text-[var(--text)]">
            Transparansi Izin Perangkat Android
          </h2>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {ANDROID_PERMISSIONS.map((perm) => (
            <div
              key={perm.code}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5"
            >
              <p className="text-xs font-bold text-[var(--text)]">
                {perm.name}
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-[var(--accent)]">
                {perm.code}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                {perm.purpose}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-[var(--gold)]">
                Status: {perm.required}
              </p>
            </div>
          ))}
        </div>
        <p className="rounded-xl border border-emerald-500/25 bg-[var(--accent-soft)]/50 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text)]">
          <strong>Komitmen Privasi:</strong> AUDIRA QSH tidak pernah meminta izin akses Kontak, SMS/Panggilan, Kamera, Mikrofon, maupun Galeri foto pribadi Anda.
        </p>
      </section>

      {/* Commercial License, EULA & Anti-Abuse */}
      <section className="surface-card space-y-4 rounded-2xl border-amber-500/35 p-5">
        <div className="flex items-start gap-2.5">
          <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold)]" />
          <div>
            <h2 className="text-base font-bold text-[var(--text)]">
              Hak Cipta, Lisensi Berbayar Komersial &amp; Aturan Distribusi APK
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
              Seluruh kode sumber, desain antarmuka, kompilasi aset, paket APK, dan merek <strong>AUDIRA QSH</strong> merupakan karya cipta eksklusif milik <strong>Agus Dwi Rianto (AUDIRA)</strong> — <em>Audira Multimedia Digital / Audira Sukses Mandiri</em> (dilindungi UU Hak Cipta No. 28 Tahun 2014).
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
            <p className="text-xs font-bold text-[var(--accent)]">
              Lisensi Penggunaan Pribadi (Gratis)
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
              Penggunaan aplikasi web dan Android APK untuk ibadah pribadi, keluarga, dan pembelajaran non-komersial diberikan secara gratis serta bebas iklan untuk fitur ibadah inti.
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
            <p className="text-xs font-bold text-[var(--gold)]">
              Lisensi Berbayar / Komersial &amp; Instansi
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
              Penggunaan komersial, distribusi ulang, <em>rebranding / white-label</em>, penyisipan di produk pihak ketiga, atau deployment untuk masjid/sekolah/lembaga dengan nama sendiri wajib memiliki{" "}
              <Link href="/lisensi" className="font-semibold text-[var(--accent)] underline">
                Lisensi Komersial Berbayar resmi AUDIRA
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-amber-500/30 bg-[var(--gold-soft)]/40 p-3.5 text-xs leading-relaxed text-[var(--text)]">
          <div className="flex items-start gap-2">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold)]" />
            <p>
              <strong>Larangan Keras:</strong> Dilarang membongkar balik (<em>reverse engineering / decompile</em>), membuat atau menyebarkan <em>Mod APK</em>, membypass sistem QSH Pro, mengunggah ulang APK ini ke Google Play Store / toko aplikasi lain atas nama pihak ketiga, atau menyalahgunakan konten suci Al-Qur&apos;an.
            </p>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {LEGAL_HUB_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 transition hover:border-[var(--accent)]"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[var(--text)]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-[var(--text-muted)]">
                      {item.desc}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Official Contact */}
      <section className="surface-card rounded-2xl p-5">
        <h2 className="text-sm font-bold text-[var(--text)]">
          Kontak Lisensi Berbayar &amp; Pelaporan Pelanggaran
        </h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Hubungi pemilik hak cipta untuk pengajuan lisensi komersial/white-label, kemitraan instansi, atau pelaporan APK palsu:
        </p>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
          <a
            href={APK_RELEASE.officialWebUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs hover:border-[var(--accent)]"
          >
            <Globe className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            <div className="min-w-0">
              <p className="font-bold text-[var(--text)]">Situs Resmi</p>
              <p className="truncate text-[var(--text-muted)]">audira.my.id</p>
            </div>
          </a>

          <a
            href={`mailto:${APK_RELEASE.officialEmail}`}
            className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs hover:border-[var(--accent)]"
          >
            <Mail className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            <div className="min-w-0">
              <p className="font-bold text-[var(--text)]">Email Resmi</p>
              <p className="truncate text-[var(--text-muted)]">
                {APK_RELEASE.officialEmail}
              </p>
            </div>
          </a>

          <a
            href="https://wa.me/6282112001600"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs hover:border-[var(--accent)]"
          >
            <MessageCircle className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            <div className="min-w-0">
              <p className="font-bold text-[var(--text)]">WhatsApp Resmi</p>
              <p className="truncate text-[var(--text-muted)]">
                {APK_RELEASE.officialWhatsapp}
              </p>
            </div>
          </a>
        </div>
      </section>
    </div>
  );
}

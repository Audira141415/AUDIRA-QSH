import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpenCheck,
  ChevronRight,
  CreditCard,
  Globe,
  Mail,
  MessageCircle,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export const metadata = {
  title: "Tentang, Aturan & Legal — AUDIRA QSH",
  description:
    "Informasi versi aplikasi, aturan penggunaan beretika, penafian keagamaan, pusat dokumen legal, dan kontak resmi AUDIRA QSH.",
};

const USAGE_RULES = [
  {
    title: "1. Akses Ibadah Inti Gratis & Tanpa Iklan",
    body: "Membaca Al-Qur'an, tafsir Kemenag, jadwal sholat, kompas kiblat, dzikir, doa harian, tasbih, dan kalkulator zakat bebas iklan selamanya. Paket QSH Pro hanya untuk fitur kenyamanan tambahan.",
  },
  {
    title: "2. Adab & Etika Konten Suci",
    body: "Saat menggunakan fitur Salin Ayat atau Bagikan Kartu Gambar PNG, pengguna wajib menjaga kehormatan lafaz Al-Qur'an serta dilarang memotong atau memelintir terjemahan untuk tujuan yang menyesatkan.",
  },
  {
    title: "3. Rujukan Ilmiah & Penafian Keagamaan",
    body: "Pewarnaan tajwid otomatis, perhitungan jadwal sholat astronomis, penanggalan Hijriah, serta kalkulator zakat adalah alat bantu. Penetapan awal bulan Hijriah tetap merujuk sidang itsbat Kemenag RI, dan bacaan Al-Qur'an tetap dianjurkan bertalaqqi dengan guru.",
  },
  {
    title: "4. Aturan Akun, Voucher & Kepatuhan Sistem",
    body: "Satu akun ditujukan untuk penggunaan pribadi. Dilarang menyalahgunakan kode voucher, memanipulasi sesi/billing, atau mendistribusikan ulang aset aplikasi tanpa lisensi resmi AUDIRA.",
  },
];

const LEGAL_DOC_LINKS = [
  {
    href: "/lisensi",
    title: "Lisensi Aplikasi, EULA & Hak Cipta",
    desc: "Lisensi Komersial Berbayar AUDIRA, batasan penggunaan & atribusi open-source",
    icon: Scale,
  },
  {
    href: "/ketentuan",
    title: "Ketentuan Layanan (Terms of Service)",
    desc: "Kebijakan layanan, paket QSH Pro, atribusi data & penafian teknis",
    icon: BookOpenCheck,
  },
  {
    href: "/privasi",
    title: "Kebijakan Privasi (Privacy Policy)",
    desc: "Pengelolaan GPS, notifikasi, cache lokal IndexedDB, Cloud Sync, UU PDP & Hapus Akun",
    icon: ShieldCheck,
  },
  {
    href: "/penafian",
    title: "Penafian Hukum, Keagamaan & Teknis",
    desc: "Bukan fatwa/layanan medis, batas tanggung jawab (Liability), & prosedur Notice & Takedown",
    icon: AlertTriangle,
  },
  {
    href: "/pengembalian-dana",
    title: "Kebijakan Refund & Anti-Penyalahgunaan",
    desc: "Aturan pengembalian dana, larangan scraping/mod APK & penangguhan akun",
    icon: CreditCard,
  },
];

export default function TentangPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/lainnya"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Setelan &amp; Menu</span>
        </Link>
      </div>

      {/* App Identity Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-gradient-to-br from-[#1b5e4b] via-[#154c3d] to-[#0d352a] p-6 text-white shadow-md">
        <div
          aria-hidden="true"
          className="islamic-pattern-bg pointer-events-none absolute inset-0 opacity-10"
        />
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-300 text-xl font-extrabold text-[#171204] shadow-sm">
              Q
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                <Sparkles className="h-3 w-3" />
                <span>Versi 0.1.0 · Offline-First</span>
              </div>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight">
                AUDIRA QSH
              </h1>
              <p className="mt-0.5 text-xs text-white/85 sm:text-sm">
                Pendamping Ibadah Harian — Al-Qur&apos;an, Sholat, Kiblat, Dzikir, Iqro &amp; Zakat
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-4 border-t border-white/15 pt-3 text-xs text-white/80">
          Hak Cipta © 2026 <strong>Agus Dwi Rianto (AUDIRA)</strong> · Audira Multimedia Digital / Audira Sukses Mandiri · All Rights Reserved.
        </div>
      </section>

      {/* Aturan Penggunaan */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-bold text-[var(--text)]">
            Aturan Penggunaan &amp; Etika Aplikasi
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Pedoman resmi bagi seluruh pengguna aplikasi web, PWA, dan Android APK AUDIRA QSH.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {USAGE_RULES.map((rule) => (
            <div
              key={rule.title}
              className="surface-card space-y-1.5 rounded-2xl p-4"
            >
              <h3 className="text-sm font-bold text-[var(--accent)]">
                {rule.title}
              </h3>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                {rule.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Pusat Dokumen Legal & Lisensi */}
      <section className="space-y-2.5">
        <h2 className="text-base font-bold text-[var(--text)]">
          Dokumen Legal, Lisensi &amp; Kebijakan
        </h2>
        <div className="surface-card divide-y divide-[var(--border)]/70 overflow-hidden rounded-2xl">
          {LEGAL_DOC_LINKS.map((doc) => {
            const Icon = doc.icon;
            return (
              <Link
                key={doc.href}
                href={doc.href}
                className="group flex items-center gap-3.5 px-4 py-3.5 transition hover:bg-[var(--surface-muted)]/60"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
                    {doc.title}
                  </p>
                  <p className="truncate text-xs text-[var(--text-muted)]">
                    {doc.desc}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Kontak Resmi */}
      <section className="surface-card space-y-3 rounded-2xl p-5">
        <h2 className="text-base font-bold text-[var(--text)]">
          Pengembang &amp; Dukungan Resmi
        </h2>
        <p className="text-xs leading-relaxed text-[var(--text-muted)]">
          Dikembangkan dan dikelola oleh <strong>Agus Dwi Rianto (AUDIRA)</strong> — Audira Multimedia Digital / Audira Sukses Mandiri. Hubungi kami untuk bantuan teknis, laporan bug, atau pengajuan Lisensi Komersial Berbayar:
        </p>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <a
            href="https://audira.my.id"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-[var(--text)] hover:border-[var(--accent)]"
          >
            <Globe className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>audira.my.id</span>
          </a>
          <a
            href="mailto:agusdwirianto@gmail.com"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-[var(--text)] hover:border-[var(--accent)]"
          >
            <Mail className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>agusdwirianto@gmail.com</span>
          </a>
          <a
            href="https://wa.me/6282112001600"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-[var(--text)] hover:border-[var(--accent)]"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>+62 821-1200-1600</span>
          </a>
        </div>
      </section>
    </div>
  );
}

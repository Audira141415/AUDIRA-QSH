import Link from "next/link";
import { ArrowLeft, Award, BookOpenCheck, Mail, MessageCircle, Scale, ShieldAlert } from "lucide-react";

export const metadata = {
  title: "Lisensi & Hak Cipta — AUDIRA QSH",
  description:
    "Lisensi Komersial Berbayar, Perjanjian Lisensi Pengguna Akhir (EULA), hak cipta AUDIRA (Agus Dwi Rianto), serta atribusi data dan pustaka pihak ketiga.",
};

const OPEN_SOURCE_NOTICES = [
  { name: "Next.js & React", license: "MIT License", purpose: "Framework Web & App Router" },
  { name: "Tailwind CSS", license: "MIT License", purpose: "Sistem gaya & tema editorial" },
  { name: "Capacitor Android", license: "MIT License", purpose: "Runtime native Android APK/AAB" },
  { name: "Adhan JS", license: "MIT License", purpose: "Kalkulasi waktu sholat & kiblat astronomis" },
  { name: "Dexie.js", license: "Apache-2.0 License", purpose: "Penyimpanan offline IndexedDB" },
  { name: "Zustand", license: "MIT License", purpose: "Manajemen state aplikasi" },
  { name: "Lucide React", license: "ISC License", purpose: "Ikon antarmuka" },
  { name: "Supabase JS", license: "MIT License", purpose: "Klien Auth & Cloud Sync opsional" },
];

export default function LisensiPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/tentang"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Tentang &amp; Legal</span>
        </Link>

        <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
          <Link
            href="/ketentuan"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[var(--text-muted)] hover:text-[var(--accent)]"
          >
            Ketentuan
          </Link>
          <Link
            href="/privasi"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[var(--text-muted)] hover:text-[var(--accent)]"
          >
            Privasi
          </Link>
          <Link
            href="/penafian"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[var(--text-muted)] hover:text-[var(--accent)]"
          >
            Penafian
          </Link>
          <Link
            href="/pengembalian-dana"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[var(--text-muted)] hover:text-[var(--accent)]"
          >
            Refund
          </Link>
        </div>
      </div>

      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--gold-soft)] px-3 py-1 text-xs font-bold text-[var(--gold)]">
          <Scale className="h-4 w-4" />
          <span>Lisensi &amp; Hak Cipta</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Lisensi Aplikasi &amp; Hak Cipta AUDIRA QSH
        </h1>
        <p className="text-xs text-[var(--text-muted)]">
          Hak Cipta © 2026 Agus Dwi Rianto (AUDIRA) · Audira Multimedia Digital / Audira Sukses Mandiri · All Rights Reserved
        </p>
      </header>

      {/* Banner Hak Cipta Eksklusif */}
      <section className="rounded-3xl border border-[var(--gold)]/45 bg-gradient-to-br from-[#1b5e4b] via-[#154c3d] to-[#0d352a] p-5 text-white shadow-md sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-300/20 text-amber-200">
            <Award className="h-5 w-5" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-200">
              Proprietary Paid Commercial License
            </p>
            <h2 className="text-lg font-bold">
              Kepemilikan Intelektual Resmi AUDIRA
            </h2>
            <p className="text-xs leading-relaxed text-white/85 sm:text-sm">
              Seluruh kode sumber, desain antarmuka <em>Warm Mushaf Editorial</em>, sistem tajwid, skema database, plugin native Android, serta merek <strong>AUDIRA QSH</strong> merupakan kekayaan intelektual eksklusif milik <strong>Agus Dwi Rianto (AUDIRA)</strong> — <strong>Audira Multimedia Digital / Audira Sukses Mandiri</strong>.
            </p>
          </div>
        </div>
      </section>

      <article className="surface-card space-y-6 rounded-3xl p-5 text-sm leading-relaxed text-[var(--text)] sm:p-7">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--accent)]">
            1. Perjanjian Lisensi Pengguna Akhir (EULA)
          </h2>
          <p className="text-[var(--text-muted)]">
            Pengguna individu diberikan lisensi terbatas, non-eksklusif, tidak dapat dipindahtangankan, dan dapat dicabut untuk mengunduh serta menggunakan aplikasi <strong>AUDIRA QSH</strong> guna keperluan ibadah, pembelajaran, dan penggunaan pribadi non-komersial.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-red-500">
            <ShieldAlert className="h-4 w-4" />
            <span>2. Larangan Keras &amp; Pembatasan Lisensi</span>
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-[var(--text-muted)]">
            <li>
              Dilarang menyalin, mendistribusikan ulang, menjual kembali (<em>resell</em>), menyewakan, atau mempublikasikan ulang kode sumber maupun paket aplikasi (Web/PWA/APK/AAB) tanpa perjanjian <strong>Lisensi Komersial Berbayar</strong> tertulis dari AUDIRA.
            </li>
            <li>
              Dilarang melakukan rekayasa balik (<em>reverse engineering</em>), dekompilasi, atau mem-bypass mekanisme langganan/entitlement <strong>QSH Pro</strong>, voucher, maupun webhook pembayaran.
            </li>
            <li>
              Dilarang melakukan <em>white-label</em>, menghapus atribusi hak cipta AUDIRA, atau mengunggah salinan aplikasi ini ke Google Play Store, Apple App Store, maupun toko aplikasi lain atas nama pihak ketiga tanpa lisensi resmi.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--accent)]">
            3. Lisensi Komersial Berbayar, White-Label &amp; Enterprise
          </h2>
          <p className="text-[var(--text-muted)]">
            Untuk instansi, yayasan, pesantren, perusahaan, atau pengembang yang ingin memperoleh <strong>Lisensi Komersial Berbayar</strong> (Lisensi Kode Sumber, Hak White-Label, atau Deployment Enterprise), silakan hubungi pemilik hak cipta secara resmi:
          </p>
          <div className="mt-2 flex flex-wrap gap-2 pt-1">
            <a
              href="mailto:agusdwirianto@gmail.com?subject=Permohonan%20Lisensi%20Komersial%20AUDIRA%20QSH"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-foreground)]"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>agusdwirianto@gmail.com</span>
            </a>
            <a
              href="https://wa.me/6282112001600"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs font-bold text-[var(--text)] hover:border-[var(--accent)]"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>WhatsApp +62 821-1200-1600</span>
            </a>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-[var(--accent)]">
            <BookOpenCheck className="h-4 w-4" />
            <span>4. Atribusi Sumber Data Keagamaan</span>
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-[var(--text-muted)]">
            <li>
              Teks Al-Qur&apos;an Rasm, terjemahan Bahasa Indonesia, Tafsir Kemenag RI, audio murottal Qari, serta katalog 227 doa harian bersumber dari layanan publik <strong>EQuran.id</strong> dan <strong>AlQuran.cloud</strong>.
            </li>
            <li>
              Data lokasi kota Indonesia, panduan tata cara sholat, dzikir ma&apos;tsurat, Asmaul Husna, dan kurikulum Iqro disusun dari rujukan literatur Islam mu&apos;tabar.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-bold text-[var(--accent)]">
            5. Pemberitahuan Pustaka Open-Source Pihak Ketiga
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Komponen pihak ketiga di bawah ini digunakan sesuai lisensi masing-masing:
          </p>
          <div className="divide-y divide-[var(--border)]/70 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)]">
            {OPEN_SOURCE_NOTICES.map((lib) => (
              <div
                key={lib.name}
                className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-bold text-[var(--text)]">{lib.name}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">{lib.purpose}</p>
                </div>
                <span className="rounded-full bg-[var(--surface)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                  {lib.license}
                </span>
              </div>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}

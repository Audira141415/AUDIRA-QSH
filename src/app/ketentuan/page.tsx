import Link from "next/link";
import { ArrowLeft, BookOpenCheck } from "lucide-react";

export const metadata = {
  title: "Ketentuan Layanan — AUDIRA QSH",
  description:
    "Ketentuan penggunaan layanan, atribusi sumber Al-Qur'an, dan kebijakan paket AUDIRA QSH Pro.",
};

export default function TermsOfServicePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/akun"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Akun</span>
        </Link>
      </div>

      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--gold-soft)] px-3 py-1 text-xs font-bold text-[var(--gold)]">
          <BookOpenCheck className="h-4 w-4" />
          <span>Ketentuan Layanan</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Ketentuan Layanan AUDIRA QSH
        </h1>
        <p className="text-xs text-[var(--text-muted)]">
          Terakhir diperbarui: 15 Desember 2026 · AUDIRA (https://audira.my.id)
        </p>
      </header>

      <article className="surface-card space-y-5 rounded-3xl p-5 text-sm leading-relaxed text-[var(--text)] sm:p-7">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--accent)]">
            1. Akses Ibadah Inti Gratis (Ethical Freemium)
          </h2>
          <p className="text-[var(--text-muted)]">
            Akses membaca seluruh 114 surah Al-Qur&apos;an, terjemahan dan tafsir Kemenag RI, jadwal sholat, kompas kiblat, dzikir, 227 doa harian, tasbih digital, serta kalkulator zakat disediakan gratis tanpa iklan. Paket opsional <strong>AUDIRA QSH Pro</strong> hanya ditujukan untuk fitur kenyamanan tambahan seperti Cloud Sync, koleksi Qari &amp; Muadzin penuh, alat uji hafalan, serta Iqro Jilid 3–6.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--accent)]">
            2. Atribusi Data Keagamaan
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-[var(--text-muted)]">
            <li>
              Teks Al-Qur&apos;an, terjemahan Bahasa Indonesia, dan Tafsir Kemenag RI bersumber dari layanan publik EQuran.id dan AlQuran.cloud.
            </li>
            <li>
              Jadwal sholat dihitung secara astronomis menggunakan pustaka <em>Adhan</em> dengan parameter default Kemenag RI (Subuh 20°, Isya 18°, Ikhtiyat +2 menit) serta pilihan metode Muhammadiyah, MWL, ISNA, Umm al-Qura, dan Mesir.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--accent)]">
            3. Penafian Akurasi Teknis &amp; Penentuan Kalender
          </h2>
          <p className="text-[var(--text-muted)]">
            Penandaan warna tajwid otomatis bersifat panduan belajar bantu dan tidak menggantikan talaqqi langsung bersama guru Al-Qur&apos;an atau mushaf cetak terverifikasi. Penetapan awal bulan Ramadhan, Syawal, dan Dzulhijjah di Indonesia tetap merujuk pada keputusan resmi sidang itsbat Kementerian Agama RI (gunakan fitur koreksi tanggal Hijriah bila perlu).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--accent)]">
            4. Perubahan Layanan
          </h2>
          <p className="text-[var(--text-muted)]">
            AUDIRA berhak memperbarui fitur aplikasi dan ketentuan layanan sewaktu-waktu demi peningkatan kualitas dan keamanan. Penggunaan aplikasi secara berkelanjutan berarti Anda menyetujui ketentuan yang berlaku.
          </p>
        </section>
      </article>
    </div>
  );
}

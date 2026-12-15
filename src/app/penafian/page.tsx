import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Compass,
  HeartHandshake,
  Mail,
  ShieldAlert,
} from "lucide-react";

export const metadata = {
  title: "Penafian Hukum & Keagamaan — AUDIRA QSH",
  description:
    "Penafian keagamaan, kesehatan mental, finansial zakat, sensor kompas/GPS, batas tanggung jawab (Limitation of Liability), dan prosedur koreksi konten AUDIRA QSH.",
};

export default function PenafianPage() {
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
            href="/pengembalian-dana"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[var(--text-muted)] hover:text-[var(--accent)]"
          >
            Refund &amp; Anti-Abuse
          </Link>
          <Link
            href="/lisensi"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[var(--text-muted)] hover:text-[var(--accent)]"
          >
            Lisensi
          </Link>
        </div>
      </div>

      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--gold-soft)] px-3 py-1 text-xs font-bold text-[var(--gold)]">
          <AlertTriangle className="h-4 w-4" />
          <span>Penafian &amp; Batasan Tanggung Jawab</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Penafian Hukum, Keagamaan &amp; Teknis
        </h1>
        <p className="text-xs text-[var(--text-muted)]">
          Berlaku efektif: 15 Desember 2026 · Pengelola: Agus Dwi Rianto (AUDIRA) · Yurisdiksi: Republik Indonesia
        </p>
      </header>

      <article className="surface-card space-y-6 rounded-3xl p-5 text-sm leading-relaxed text-[var(--text)] sm:p-7">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--accent)]">
            1. Bukan Fatwa Syariah, Pengganti Tashih, maupun Talaqqi
          </h2>
          <p className="text-[var(--text-muted)]">
            Seluruh konten Al-Qur&apos;an, terjemahan, tafsir, modul Belajar Iqro, panduan sholat, pewarnaan tajwid otomatis, serta pelafalan suara buatan (TTS Arab) disediakan semata-mata sebagai <strong>alat bantu edukasi dan ibadah</strong>. Aplikasi ini tidak mengeluarkan fatwa keagamaan resmi, bukan pengganti mushaf cetak bertashih LPMQ Kementerian Agama RI, dan tidak menggantikan bimbingan langsung (<em>talaqqi</em>) bersama guru atau ulama yang kompeten.
          </p>
        </section>

        <section className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-[var(--accent)]">
            <HeartHandshake className="h-4 w-4 shrink-0" />
            <span>2. Penafian Kesehatan Mental &amp; Medis (Fitur Suasana Hati)</span>
          </h2>
          <p className="text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
            Fitur <strong>&ldquo;Ayat &amp; Doa Sesuai Suasana Hati&rdquo;</strong> di Beranda hanya menyajikan kutipan refleksi spiritual untuk ketenangan batin. Fitur ini <strong>bukan layanan medis, bukan diagnosis psikologis, bukan konseling psikiatri, dan bukan pengganti penanganan profesional</strong>. Apabila Anda mengalami tekanan psikologis berat atau keadaan darurat kesehatan jiwa, segera hubungi dokter, psikolog, psikiater, atau layanan darurat medis nasional (<strong>119</strong>).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--accent)]">
            3. Penafian Kalkulator Zakat &amp; Estimasi Finansial
          </h2>
          <p className="text-[var(--text-muted)]">
            Hasil perhitungan pada modul <strong>Kalkulator Zakat</strong> merupakan estimasi otomatis berdasarkan angka harta, utang, harga emas, atau harga beras yang Anda masukkan sendiri. AUDIRA tidak memberikan nasihat hukum syariah, akuntansi, maupun perpajakan resmi. Untuk kasus harta kompleks (perusahaan, pertanian, saham khusus, atau haul gabungan), konsultasikan langsung dengan BAZNAS, Lembaga Amil Zakat (LAZ) resmi, atau ulama setempat.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-[var(--accent)]">
            <Compass className="h-4 w-4 shrink-0" />
            <span>4. Penafian Jadwal Sholat, Kompas Kiblat &amp; Alarm Latar</span>
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-[var(--text-muted)]">
            <li>
              <strong>Jadwal Sholat &amp; Kalender Hijriah:</strong> Dihitung secara matematis-astronomis. Penetapan awal bulan Ramadhan, 1 Syawal, dan 10 Dzulhijjah di Indonesia tetap tunduk pada keputusan resmi Sidang Itsbat Kementerian Agama RI.
            </li>
            <li>
              <strong>Kompas Kiblat:</strong> Ketepatan kompas digital sangat bergantung pada kalibrasi sensor magnetometer perangkat, posisi mendatar, serta bebas dari gangguan medan magnet (casing magnetik, logam, atau speaker).
            </li>
            <li>
              <strong>Notifikasi &amp; Adzan Android:</strong> Pengiriman notifikasi tepat waktu di latar belakang dipengaruhi oleh izin sistem operasi (<em>Exact Alarm</em>), pembatasan baterai (<em>Battery Optimization / Doze Mode</em>) dari masing-masing vendor ponsel, serta status pengaktifan ulang perangkat. AUDIRA tidak bertanggung jawab atas terlewatnya waktu ibadah akibat kendala perangkat keras atau sistem operasi pengguna.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--accent)]">
            5. Hak Pihak Ketiga &amp; Prosedur Koreksi / Notice &amp; Takedown
          </h2>
          <p className="text-[var(--text-muted)]">
            AUDIRA tidak mengklaim kepemilikan hak cipta atas teks suci Al-Qur&apos;an, terjemahan/tafsir resmi Kemenag RI, maupun rekaman audio murottal Qari dan Muadzin pihak ketiga yang diakses/disediakan untuk tujuan dakwah non-komersial. Jika Anda menemukan kesalahan ketik teks Arab/terjemahan, kesalahan teknis hukum bacaan, atau merasa memiliki hak cipta atas materi pihak ketiga tertentu, silakan kirim pemberitahuan resmi (*Notice &amp; Takedown*) ke{" "}
            <a
              href="mailto:agusdwirianto@gmail.com?subject=Koreksi%20atau%20Notice%20Takedown%20AUDIRA%20QSH"
              className="font-semibold text-[var(--accent)] underline"
            >
              agusdwirianto@gmail.com
            </a>{" "}
            untuk ditindaklanjuti dalam waktu maksimal 3×24 jam kerja.
          </p>
        </section>

        <section className="space-y-2 rounded-2xl border border-red-500/25 bg-red-500/5 p-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-red-500">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>6. Pembatasan Tanggung Jawab, Ganti Rugi &amp; Yurisdiksi Hukum</span>
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
            <li>
              <strong>Layanan &ldquo;Sebagaimana Adanya&rdquo; (AS IS):</strong> Aplikasi disediakan tanpa jaminan bebas gangguan jaringan, ketersediaan API pihak ketiga, atau kesesuaian mutlak untuk tujuan khusus di luar fungsi ibadah pribadi.
            </li>
            <li>
              <strong>Batas Tanggung Jawab (Limitation of Liability):</strong> Sejauh diizinkan hukum yang berlaku, total tanggung jawab hukum AUDIRA dan pengelolanya atas klaim apa pun terkait penggunaan aplikasi dibatasi maksimal sebesar jumlah biaya langganan QSH Pro yang benar-benar telah Anda bayarkan dalam 12 bulan terakhir (atau Rp 0 bagi pengguna paket Gratis).
            </li>
            <li>
              <strong>Indemnifikasi (Pembebasan Tuntutan):</strong> Anda setuju untuk membebaskan dan melindungi AUDIRA (Agus Dwi Rianto beserta mitra) dari segala klaim, kerugian, atau tuntutan hukum pihak ketiga yang timbul akibat penyalahgunaan aplikasi, modifikasi teks/konten oleh Anda, atau pelanggaran terhadap Ketentuan Layanan ini.
            </li>
            <li>
              <strong>Force Majeure &amp; Hukum yang Berlaku:</strong> AUDIRA dibebaskan dari tanggung jawab atas kegagalan layanan akibat keadaan kahar (gangguan internet global, pemadaman server cloud/API publik, bencana alam, atau regulasi pemerintah). Penafsiran dan penyelesaian sengketa tunduk pada hukum Negara Kesatuan Republik Indonesia (termasuk UU ITE, UU PDP No. 27/2022, dan UU Hak Cipta No. 28/2014).
            </li>
          </ul>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4 text-xs text-[var(--text-muted)]">
          <span>Pertanyaan hukum atau koreksi konten?</span>
          <a
            href="mailto:agusdwirianto@gmail.com"
            className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent)] hover:underline"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>agusdwirianto@gmail.com</span>
          </a>
        </div>
      </article>
    </div>
  );
}

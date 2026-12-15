import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Kebijakan Privasi — AUDIRA QSH",
  description:
    "Kebijakan privasi penggunaan data lokasi, notifikasi, penyimpanan lokal, dan akun Cloud Sync di AUDIRA QSH.",
};

export default function PrivacyPolicyPage() {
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
            href="/lisensi"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[var(--text-muted)] hover:text-[var(--accent)]"
          >
            Lisensi &amp; EULA
          </Link>
          <Link
            href="/ketentuan"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[var(--text-muted)] hover:text-[var(--accent)]"
          >
            Ketentuan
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
            Refund &amp; Anti-Abuse
          </Link>
        </div>
      </div>

      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold text-[var(--accent)]">
          <ShieldCheck className="h-4 w-4" />
          <span>Kebijakan Privasi</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Kebijakan Privasi AUDIRA QSH
        </h1>
        <p className="text-xs text-[var(--text-muted)]">
          Terakhir diperbarui: 15 Desember 2026 · Pengelola: Audira Multimedia Digital (Agus Dwi Rianto)
        </p>
      </header>

      <article className="surface-card space-y-5 rounded-3xl p-5 text-sm leading-relaxed text-[var(--text)] sm:p-7">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--accent)]">
            1. Prinsip Offline-First &amp; Tanpa Iklan
          </h2>
          <p className="text-[var(--text-muted)]">
            AUDIRA QSH dirancang sebagai pendamping ibadah harian yang tenang, bebas iklan, dan tidak menjual data pengguna kepada pihak ketiga mana pun. Seluruh fitur ibadah inti (membaca Al-Qur&apos;an, jadwal sholat, kompas kiblat, dzikir, doa, tasbih, dan kalkulator zakat) dapat digunakan tanpa membuat akun.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--accent)]">
            2. Data yang Diproses &amp; Tujuannya
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-[var(--text-muted)]">
            <li>
              <strong>Lokasi (GPS / Pilihan Kota):</strong> Digunakan secara lokal di perangkat untuk menghitung jadwal sholat astronomis serta arah dan jarak kiblat. Koordinat GPS tidak dikirim atau dilacak ke server iklan.
            </li>
            <li>
              <strong>Data Ibadah Lokal (IndexedDB &amp; LocalStorage):</strong> Bookmark ayat, catatan tadabbur, penanda terakhir dibaca, progres Iqro, target khatam, dan pengaturan tampilan disimpan secara lokal di perangkat Anda.
            </li>
            <li>
              <strong>Notifikasi &amp; Alarm Tepat Waktu (Android):</strong> Digunakan hanya untuk menjadwalkan pengingat waktu sholat dan kumandang adzan sesuai kota dan preferensi yang Anda aktifkan.
            </li>
            <li>
              <strong>Akun &amp; Cloud Sync Opsional (Supabase):</strong> Jika Anda memilih mendaftar atau masuk akun, kami menyimpan nama, alamat email, status keanggotaan QSH Pro, serta snapshot cadangan ibadah Anda secara terenkripsi untuk keperluan sinkronisasi lintas perangkat.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--accent)]">
            3. Dasar Pemrosesan, Retensi Data &amp; Kepatuhan UU PDP
          </h2>
          <p className="text-[var(--text-muted)]">
            Pemrosesan data pribadi mengacu pada prinsip transparansi dan persetujuan pengguna sesuai <strong>UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)</strong>. Data akun &amp; Cloud Sync disimpan selama akun Anda aktif dan dihapus permanen segera setelah Anda menggunakan fitur{" "}
            <Link href="/akun" className="font-semibold text-[var(--accent)] underline">
              Hapus Akun
            </Link>{" "}
            (maksimal 7 hari kerja untuk pembersihan log cadangan server). Komunikasi dengan server menggunakan enkripsi TLS/HTTPS.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--accent)]">
            4. Perlindungan Anak &amp; Batas Usia
          </h2>
          <p className="text-[var(--text-muted)]">
            Pembuatan akun dan transaksi QSH Pro ditujukan bagi pengguna berusia minimal <strong>13 tahun</strong> (atau dengan pengawasan orang tua/wali). Modul edukasi seperti Belajar Iqro &amp; Hijaiyah dapat digunakan anak-anak secara lokal tanpa akun dan tanpa pelacakan data pribadi apa pun.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--accent)]">
            5. Layanan Pihak Ketiga
          </h2>
          <p className="text-[var(--text-muted)]">
            Aplikasi mengambil teks Al-Qur&apos;an, tafsir, audio murottal Qari, serta katalog doa dari penyedia publik (EQuran.id dan AlQuran.cloud), pelafalan Arab opsional melalui Cartesia TTS, serta autentikasi/sinkronisasi opsional melalui Supabase. Data yang sudah disimpan ke cache offline dapat diakses tanpa internet.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--accent)]">
            6. Hak Akses, Ekspor &amp; Penghapusan Akun
          </h2>
          <p className="text-[var(--text-muted)]">
            Anda dapat mengekspor seluruh data ibadah lokal kapan saja dalam format JSON di halaman{" "}
            <Link href="/lainnya" className="font-semibold text-[var(--accent)] underline">
              Setelan &amp; Offline
            </Link>
            . Pengguna yang masuk akun dapat menghapus akun beserta seluruh data cloud dan data lokal secara permanen langsung dari tombol <strong>Hapus Akun</strong> di halaman{" "}
            <Link href="/akun" className="font-semibold text-[var(--accent)] underline">
              Akun &amp; QSH Pro
            </Link>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--accent)]">
            7. Kontak Pengelola &amp; Petugas Privasi
          </h2>
          <p className="text-[var(--text-muted)]">
            Jika Anda memiliki pertanyaan terkait privasi atau permintaan penghapusan data, hubungi kami melalui email{" "}
            <a
              href="mailto:agusdwirianto@gmail.com"
              className="font-semibold text-[var(--accent)] underline"
            >
              agusdwirianto@gmail.com
            </a>{" "}
            atau situs resmi{" "}
            <a
              href="https://audira.my.id"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[var(--accent)] underline"
            >
              https://audira.my.id
            </a>
            .
          </p>
        </section>
      </article>
    </div>
  );
}

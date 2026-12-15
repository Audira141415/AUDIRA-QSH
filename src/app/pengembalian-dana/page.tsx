import Link from "next/link";
import {
  ArrowLeft,
  Ban,
  CreditCard,
  Mail,
  MessageCircle,
  RefreshCcw,
  ShieldCheck,
} from "lucide-react";

export const metadata = {
  title: "Kebijakan Pembayaran, Refund & Anti-Penyalahgunaan — AUDIRA QSH",
  description:
    "Aturan langganan QSH Pro, kebijakan pengembalian dana (refund), larangan penyalahgunaan teknis (Acceptable Use Policy), dan penangguhan akun AUDIRA QSH.",
};

export default function PengembalianDanaPage() {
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
            href="/penafian"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[var(--text-muted)] hover:text-[var(--accent)]"
          >
            Penafian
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
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold text-[var(--accent)]">
          <CreditCard className="h-4 w-4" />
          <span>Pembayaran, Refund &amp; Anti-Penyalahgunaan</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Kebijakan Langganan, Refund &amp; Penggunaan Wajar
        </h1>
        <p className="text-xs text-[var(--text-muted)]">
          Terakhir diperbarui: 15 Desember 2026 · Pengelola: Agus Dwi Rianto (AUDIRA)
        </p>
      </header>

      <article className="surface-card space-y-6 rounded-3xl p-5 text-sm leading-relaxed text-[var(--text)] sm:p-7">
        <section className="space-y-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-[var(--accent)]">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>1. Transparansi Paket Gratis &amp; QSH Pro</span>
          </h2>
          <p className="text-[var(--text-muted)]">
            AUDIRA QSH menerapkan prinsip <strong>Ethical Freemium</strong>. Fitur ibadah inti tetap gratis tanpa iklan. Paket opsional <strong>QSH Pro</strong> (Uji Coba 7 Hari, Bulanan, Tahunan, atau Sekali Bayar/Lifetime) hanya membuka fitur kenyamanan tambahan. Status Pro terikat pada akun pengguna yang terverifikasi di server setelah pembayaran sukses.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-[var(--accent)]">
            <RefreshCcw className="h-4 w-4 shrink-0" />
            <span>2. Kebijakan Pengembalian Dana (Refund Policy)</span>
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-[var(--text-muted)]">
            <li>
              <strong>Transaksi melalui Google Play Store:</strong> Seluruh penagihan, pembatalan langganan berkala, dan permohonan pengembalian dana tunduk sepenuhnya pada kebijakan dan sistem <em>Google Play Billing</em>.
            </li>
            <li>
              <strong>Transaksi Web (QRIS / Virtual Account / E-Wallet):</strong> Pengembalian dana dapat diajukan dalam maksimal <strong>7 hari kalender</strong> sejak transaksi apabila terjadi: (a) pendebetan ganda (<em>double charge</em>) akibat gangguan gateway, atau (b) status QSH Pro gagal aktif lebih dari 24 jam setelah dana terverifikasi masuk.
            </li>
            <li>
              <strong>Pengecualian Refund:</strong> Transaksi kode voucher promo gratis, akun yang terbukti melakukan pelanggaran berat/kecurangan, atau permohonan di luar batas 7 hari setelah fitur Pro digunakan penuh tidak memenuhi syarat pengembalian dana.
            </li>
          </ul>
        </section>

        <section className="space-y-2 rounded-2xl border border-red-500/25 bg-red-500/5 p-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-red-500">
            <Ban className="h-4 w-4 shrink-0" />
            <span>3. Kebijakan Penggunaan yang Dilarang (Anti-Penyalahgunaan)</span>
          </h2>
          <p className="text-xs text-[var(--text-muted)] sm:text-sm">
            Untuk melindungi stabilitas layanan serta mencegah penyalahgunaan teknis maupun hukum, pengguna <strong>dilarang keras</strong>:
          </p>
          <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
            <li>
              Melakukan <em>scraping</em> massal, pengiriman permintaan otomatis (<em>bot/flooding</em>), atau penyalahgunaan endpoint API (<code>/api/tts</code>, <code>/api/quran/*</code>, <code>/api/doa</code>, <code>/api/billing/webhook</code>).
            </li>
            <li>
              Memodifikasi, mem-bypass, mendistribusikan APK modifikasi (<em>cracked/modded APK</em>), atau mengeksploitasi voucher/billing secara tidak sah.
            </li>
            <li>
              Mengubah teks Al-Qur&apos;an, terjemahan, atau doa yang diambil dari aplikasi lalu menyebarkannya dengan mengatasnamakan AUDIRA QSH atau memelintir maknanya.
            </li>
            <li>
              Menggunakan aplikasi untuk ujaran kebencian, penipuan, atau aktivitas yang melanggar hukum Republik Indonesia.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--accent)]">
            4. Hak Penangguhan &amp; Penghentian Akses
          </h2>
          <p className="text-[var(--text-muted)]">
            AUDIRA berhak membatasi laju akses (<em>rate limit</em>), membekukan sementara, atau menonaktifkan akun beserta status QSH Pro secara sepihak tanpa kewajiban ganti rugi apabila terdeteksi aktivitas penipuan pembayaran, eksploitasi sistem, atau pelanggaran kebijakan di atas.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--accent)]">
            5. Pengajuan Refund &amp; Pelaporan Penyalahgunaan
          </h2>
          <p className="text-[var(--text-muted)]">
            Sertakan ID transaksi/order, email akun, dan bukti pembayaran saat mengajukan refund atau laporan penyalahgunaan:
          </p>
          <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
            <a
              href="mailto:agusdwirianto@gmail.com?subject=Permohonan%20Refund%20atau%20Laporan%20AUDIRA%20QSH"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-[var(--accent-foreground)]"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>agusdwirianto@gmail.com</span>
            </a>
            <a
              href="https://wa.me/6282112001600"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-[var(--text)] hover:border-[var(--accent)]"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>WhatsApp +62 821-1200-1600</span>
            </a>
          </div>
        </section>
      </article>
    </div>
  );
}

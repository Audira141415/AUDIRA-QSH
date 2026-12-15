import Link from "next/link";
import { BookOpen, Clock, Compass, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <div className="surface-card w-full space-y-5 rounded-3xl p-7">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-xl font-extrabold text-[var(--accent)]">
          404
        </div>
        <div>
          <h1 className="text-xl font-bold text-[var(--text)]">
            Halaman Tidak Ditemukan
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
            Tautan yang Anda buka tidak tersedia atau telah dipindahkan. Pilih menu utama di bawah untuk melanjutkan.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-2.5 text-[var(--accent-foreground)]"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Beranda</span>
          </Link>
          <Link
            href="/quran"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-[var(--text)]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Al-Qur&apos;an</span>
          </Link>
          <Link
            href="/sholat"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-[var(--text)]"
          >
            <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Jadwal Sholat</span>
          </Link>
          <Link
            href="/kiblat"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-[var(--text)]"
          >
            <Compass className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Arah Kiblat</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

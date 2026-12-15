"use client";

import { RotateCcw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body className="flex min-h-screen items-center justify-center bg-[#FAF7F0] p-6 text-[#1B211E] antialiased">
        <div className="w-full max-w-md space-y-4 rounded-3xl border border-[#E5DCCB] bg-white p-6 text-center shadow-md">
          <h1 className="text-lg font-bold">AUDIRA QSH Perlu Dimuat Ulang</h1>
          <p className="text-sm text-[#5A645E]">
            Terjadi kesalahan tak terduga pada aplikasi. Silakan muat ulang halaman.
          </p>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1B5E4B] px-5 py-2.5 text-sm font-semibold text-white"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Muat Ulang Aplikasi</span>
          </button>
        </div>
      </body>
    </html>
  );
}

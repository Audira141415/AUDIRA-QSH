"use client";

import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Ayah, SurahTafsir } from "@/types/quran";

interface TafsirModalProps {
  open: boolean;
  onClose: () => void;
  surahName: string;
  ayahNumber: number;
  totalAyah: number;
  ayatList: Ayah[];
  tafsirData: SurahTafsir | null;
  loading: boolean;
  error: string | null;
  onChangeAyah: (ayahNumber: number) => void;
}

export function TafsirModal({
  open,
  onClose,
  surahName,
  ayahNumber,
  totalAyah,
  ayatList,
  tafsirData,
  loading,
  error,
  onChangeAyah,
}: TafsirModalProps) {
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [ayahNumber, open]);

  if (!open) return null;

  const currentAyah = ayatList.find((a) => a.nomorAyat === ayahNumber);
  const currentTafsir = tafsirData?.tafsir.find((t) => t.ayat === ayahNumber);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Tafsir QS ${surahName} Ayat ${ayahNumber}`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl sm:rounded-3xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--gold)]">
              Tafsir Kemenag RI
            </p>
            <h2 className="text-lg font-bold text-[var(--text)]">
              QS. {surahName} · Ayat {ayahNumber}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tafsir"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div ref={bodyRef} className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {currentAyah && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-4">
              <p className="font-arabic text-right text-2xl leading-loose text-[var(--text)]">
                {currentAyah.teksArab}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                {currentAyah.teksIndonesia}
              </p>
            </div>
          )}

          {loading ? (
            <div className="space-y-3">
              <div className="h-4 w-3/4 animate-pulse rounded bg-[var(--surface-muted)]" />
              <div className="h-4 w-full animate-pulse rounded bg-[var(--surface-muted)]" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-[var(--surface-muted)]" />
            </div>
          ) : error ? (
            <p className="rounded-xl bg-red-500/10 p-4 text-sm text-red-600 [data-theme='dark']:text-red-300">
              {error}
            </p>
          ) : currentTafsir ? (
            <div className="space-y-3 text-sm leading-relaxed text-[var(--text)] sm:text-base">
              {currentTafsir.teks
                .split(/\n+/)
                .filter(Boolean)
                .map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--text-muted)]">
              Tafsir untuk ayat ini belum tersedia.
            </p>
          )}
        </div>

        {/* Footer navigation */}
        <div className="flex items-center justify-between border-t border-[var(--border)] px-5 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pt-3">
          <button
            type="button"
            disabled={ayahNumber <= 1}
            onClick={() => onChangeAyah(ayahNumber - 1)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)] disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Ayat {Math.max(1, ayahNumber - 1)}</span>
          </button>

          <span className="text-xs font-medium text-[var(--text-muted)]">
            {ayahNumber} / {totalAyah}
          </span>

          <button
            type="button"
            disabled={ayahNumber >= totalAyah}
            onClick={() => onChangeAyah(ayahNumber + 1)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)] disabled:opacity-40"
          >
            <span>Ayat {Math.min(totalAyah, ayahNumber + 1)}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

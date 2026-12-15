"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { isQariFree } from "@/lib/entitlements";
import { useHydrated } from "@/lib/use-hydrated";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { useAudioStore } from "@/stores/audioStore";
import { isProActive, useAuthStore } from "@/stores/authStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { QARI_LIST, type QariId } from "@/types/quran";

interface ReaderSettingsSheetProps {
  open: boolean;
  onClose: () => void;
}

export function ReaderSettingsSheet({ open, onClose }: ReaderSettingsSheetProps) {
  const hydrated = useHydrated();
  const subscription = useAuthStore((s) => s.subscription);
  const openPaywall = useAuthStore((s) => s.openPaywall);
  const activeIsPro = hydrated && isProActive(subscription);
  const {
    arabicFontSize,
    arabicFontFamily,
    showLatin,
    showTranslation,
    readingMode,
    qariId,
    tajwidEnabled,
    memorizeMode,
    setArabicFontSize,
    setArabicFontFamily,
    setShowLatin,
    setShowTranslation,
    setReadingMode,
    setQariId,
    setTajwidEnabled,
    setMemorizeMode,
  } = useSettingsStore();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Bacaan"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-3.5">
          <h2 className="text-lg font-bold text-[var(--text)]">
            Pengaturan Bacaan
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-5">
          {/* Tema */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Tema Tampilan
            </p>
            <ThemeSwitcher />
          </div>

          {/* Mode Baca */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Mode Tampilan Ayat
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "list" as const, label: "Ayat & Makna" },
                { id: "mushaf" as const, label: "Mode Mushaf" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setReadingMode(m.id)}
                  className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                    readingMode === m.id
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Ukuran Font Arab */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Ukuran Huruf Arab
              </p>
              <span className="tabular-nums text-xs font-bold text-[var(--accent)]">
                {arabicFontSize}px
              </span>
            </div>
            <input
              type="range"
              min={22}
              max={44}
              step={2}
              value={arabicFontSize}
              onChange={(e) => setArabicFontSize(Number(e.target.value))}
              className="w-full accent-[var(--accent)]"
            />
          </div>

          {/* Jenis Font Arab */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Gaya Khat Arab
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "scheherazade" as const, label: "Scheherazade New" },
                { id: "amiri" as const, label: "Amiri Klasik" },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setArabicFontFamily(f.id)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    arabicFontFamily === f.id
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles Latin & Terjemahan */}
          <div className="space-y-2.5">
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[var(--border)] px-3.5 py-2.5">
              <span className="text-sm font-medium">Tampilkan Transliterasi Latin</span>
              <input
                type="checkbox"
                checked={showLatin}
                onChange={(e) => setShowLatin(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[var(--border)] px-3.5 py-2.5">
              <span className="text-sm font-medium">Tampilkan Terjemahan Indonesia</span>
              <input
                type="checkbox"
                checked={showTranslation}
                onChange={(e) => setShowTranslation(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[var(--border)] px-3.5 py-2.5">
              <span className="text-sm font-medium">Tajwid Berwarna (Interaktif)</span>
              <input
                type="checkbox"
                checked={tajwidEnabled}
                onChange={(e) => setTajwidEnabled(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[var(--border)] px-3.5 py-2.5">
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-medium">Mode Uji Hafalan</p>
                  {!activeIsPro && (
                    <span className="rounded-full bg-[var(--gold)] px-1.5 py-0.5 text-[10px] font-bold text-[#171204]">
                      PRO
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Samarkan kata Arab — ketuk untuk mengintip
                </p>
              </div>
              <input
                type="checkbox"
                checked={activeIsPro && memorizeMode}
                onChange={(e) => {
                  if (e.target.checked && !activeIsPro) {
                    openPaywall("memorize_tools");
                    return;
                  }
                  setMemorizeMode(e.target.checked);
                }}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
          </div>

          {/* Pilihan Qari */}
          <div>
            <label
              htmlFor="qari-select"
              className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]"
            >
              Qari Audio Murottal
            </label>
            <select
              id="qari-select"
              value={qariId}
              onChange={(e) => {
                const nextQari = e.target.value as QariId;
                if (!isQariFree(nextQari) && !activeIsPro) {
                  openPaywall("all_qari");
                  return;
                }
                setQariId(nextQari);
                useAudioStore.getState().setActiveQariId(nextQari);
              }}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
            >
              {QARI_LIST.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.name}
                  {!isQariFree(q.id) && !activeIsPro ? " (Pro)" : ""}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

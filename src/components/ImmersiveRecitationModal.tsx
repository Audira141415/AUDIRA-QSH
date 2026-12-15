"use client";

import { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Moon,
  Pause,
  Play,
  Repeat,
  Repeat1,
  SkipBack,
  SkipForward,
  X,
} from "lucide-react";
import {
  AudioWaveBars,
  AyahRosette,
  SyncedText,
} from "@/components/RecitationVisuals";
import { getPrayerAtmosphere } from "@/lib/atmosphere";
import { calculateDailySchedule } from "@/lib/prayer-calc";
import { useHydrated } from "@/lib/use-hydrated";
import { useAudioStore } from "@/stores/audioStore";
import { isProActive, useAuthStore } from "@/stores/authStore";
import { useLocationStore } from "@/stores/locationStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { QARI_LIST } from "@/types/quran";

function formatSec(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function ImmersiveRecitationModal() {
  const {
    immersiveOpen,
    setImmersiveOpen,
    surahNomor,
    surahNama,
    currentAyah,
    totalAyah,
    playlist,
    isPlaying,
    isLoading,
    progress,
    duration,
    playbackRate,
    repeatMode,
    loopRange,
    activeQariId,
    sleepTimerMode,
    sleepTimerEndsAt,
    setIsPlaying,
    prevAyah,
    nextAyah,
    requestSeek,
    cycleRepeatMode,
    setPlaybackRate,
    setSleepTimer,
  } = useAudioStore();

  const {
    arabicFontFamily,
    arabicFontSize,
    showLatin,
    tajwidEnabled,
    memorizeMode,
    prayerMethod,
    prayerMadhab,
    setMemorizeMode,
  } = useSettingsStore();
  const hydrated = useHydrated();
  const subscription = useAuthStore((s) => s.subscription);
  const openPaywall = useAuthStore((s) => s.openPaywall);
  const activeIsPro = hydrated && isProActive(subscription);
  const { lat, lng } = useLocationStore();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (!immersiveOpen) return;
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, [immersiveOpen, sleepTimerEndsAt]);

  useEffect(() => {
    if (!immersiveOpen || typeof document === "undefined") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [immersiveOpen]);

  useEffect(() => {
    if (!immersiveOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setImmersiveOpen(false);
      } else if (
        e.key === " " &&
        document.activeElement?.tagName !== "BUTTON" &&
        document.activeElement?.tagName !== "INPUT"
      ) {
        e.preventDefault();
        setIsPlaying(!useAudioStore.getState().isPlaying);
      } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        nextAyah(true);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        prevAyah();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [immersiveOpen, setImmersiveOpen, setIsPlaying, nextAyah, prevAyah]);

  const currentItem = playlist.find((a) => a.nomorAyat === currentAyah);
  if (!immersiveOpen || !surahNomor || !currentItem) {
    return null;
  }

  const prevItem = playlist.find((a) => a.nomorAyat === currentAyah - 1);
  const nextItem = playlist.find((a) => a.nomorAyat === currentAyah + 1);
  const qariName =
    QARI_LIST.find((q) => q.id === activeQariId)?.shortName || "Qari";

  const arabProgress =
    duration > 0 ? Math.min(1, Math.max(0, progress / duration)) : 0;

  const arabicClass =
    arabicFontFamily === "amiri" ? "font-arabic-amiri" : "font-arabic";
  const heroArabicSize = Math.max(30, Math.min(48, arabicFontSize + 6));
  const atmosphere = getPrayerAtmosphere(
    calculateDailySchedule(lat, lng, now, undefined, {
      method: prayerMethod,
      madhab: prayerMadhab,
    }),
    now
  );

  const cycleRate = () => {
    const rates = [1, 1.25, 1.5, 0.75];
    const next = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
    setPlaybackRate(next);
  };

  const cycleSleepTimer = () => {
    if (sleepTimerMode === "off") {
      setSleepTimer(15);
    } else if (sleepTimerMode === "duration") {
      const minsLeft = sleepTimerEndsAt
        ? Math.ceil((sleepTimerEndsAt - Date.now()) / 60_000)
        : 0;
      if (minsLeft <= 15) {
        setSleepTimer(30);
      } else {
        setSleepTimer("end-of-surah");
      }
    } else {
      setSleepTimer(null);
    }
  };

  const sleepLabel =
    sleepTimerMode === "end-of-surah"
      ? "Akhir Surah"
      : sleepTimerMode === "duration" && sleepTimerEndsAt
      ? `${Math.max(1, Math.ceil((sleepTimerEndsAt - now.getTime()) / 60_000))}m`
      : "Timer";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Mode Fokus Tilawah QS. ${surahNama} Ayat ${currentAyah}`}
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-gradient-to-b ${atmosphere.modalGradient} text-[#f5f1e6]`}
    >
      {/* Subtle geometric lattice + ambient breathing glow */}
      <div
        aria-hidden="true"
        className="islamic-pattern-bg pointer-events-none absolute inset-0 opacity-[0.06]"
      />
      {atmosphere.showStars && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(255,255,255,0.18)_1px,transparent_1px),radial-gradient(circle_at_82%_18%,rgba(255,255,255,0.16)_1px,transparent_1px),radial-gradient(circle_at_68%_78%,rgba(255,255,255,0.14)_1px,transparent_1px)] bg-[length:140px_140px] opacity-60"
        />
      )}
      <div
        aria-hidden="true"
        className={`animate-ambient-breathe pointer-events-none absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full ${atmosphere.glowClass} blur-3xl sm:h-[480px] sm:w-[480px]`}
      />

      {/* Top Bar */}
      <header className="relative z-10 flex items-center justify-between gap-3 border-b border-white/10 px-4 pb-3.5 pt-[calc(0.875rem+env(safe-area-inset-top,0px))] sm:px-8">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <AudioWaveBars active={isPlaying} size="sm" tone="light" />
            <p className="truncate text-sm font-bold tracking-tight sm:text-base">
              QS. {surahNama} · Ayat {currentAyah}/{totalAyah}
            </p>
          </div>
          <p className="mt-0.5 truncate text-xs text-white/70">
            {qariName} ·{" "}
            {isLoading ? "Memuat audio murottal..." : "Tilawah Arab"}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (!memorizeMode && !activeIsPro) {
                openPaywall("memorize_tools");
                return;
              }
              setMemorizeMode(!memorizeMode);
            }}
            aria-label="Toggle mode uji hafalan"
            title={
              activeIsPro
                ? "Mode Uji Hafalan"
                : "Mode Uji Hafalan (QSH Pro)"
            }
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition ${
              activeIsPro && memorizeMode
                ? "border-amber-300/50 bg-amber-300/20 text-amber-200"
                : "border-white/15 bg-white/10 text-white/80 hover:bg-white/20"
            }`}
          >
            {activeIsPro && memorizeMode ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            <span className="hidden md:inline">Hafalan</span>
            {!activeIsPro && (
              <span className="rounded bg-amber-300 px-1 py-0.2 text-[9px] font-extrabold text-[#171204]">
                PRO
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setImmersiveOpen(false)}
            aria-label="Tutup mode fokus"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Center Stage: Previous -> Active -> Next */}
      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-4 overflow-y-auto px-5 py-6 sm:px-8">
        {/* Previous Ayah Preview */}
        {prevItem && (
          <button
            type="button"
            onClick={prevAyah}
            className="group flex items-center justify-between gap-3 rounded-2xl border border-white/5 bg-white/[0.03] px-4 py-2.5 text-left opacity-55 transition hover:border-white/15 hover:opacity-85"
          >
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-white/70">
              <ChevronUp className="h-3.5 w-3.5" />
              Ayat {prevItem.nomorAyat}
            </span>
            <p className="font-arabic truncate text-base text-white/80">
              {prevItem.teksArab}
            </p>
          </button>
        )}

        {/* Active Hero Card */}
        <div className="rounded-3xl border border-white/15 bg-white/[0.06] p-5 shadow-2xl backdrop-blur-md sm:p-8">
          <div className="mb-4 flex items-center justify-between gap-2">
            <AyahRosette value={currentAyah} active size="lg" />
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-amber-200">
              <AudioWaveBars active={isPlaying} size="xs" tone="light" />
              <span>Melantunkan Ayat</span>
            </div>
          </div>

          <p
            className={`${arabicClass} text-right leading-[2.3] text-[#faf5e8]`}
            style={{ fontSize: `${heroArabicSize}px` }}
          >
            <SyncedText
              text={currentItem.teksArab}
              progress={arabProgress}
              active={isPlaying}
              isArabic
              tone="immersive"
              tajwidEnabled={tajwidEnabled}
              memorizeBlur={memorizeMode}
            />
          </p>

          <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
            {showLatin && (
              <p className="text-xs font-medium italic leading-relaxed text-emerald-200/90 sm:text-sm">
                <SyncedText
                  text={currentItem.teksLatin}
                  progress={arabProgress}
                  active={isPlaying}
                  tone="immersive"
                />
              </p>
            )}
            <p className="text-sm leading-relaxed text-white/85 sm:text-base">
              {currentItem.teksIndonesia}
            </p>
          </div>
        </div>

        {/* Next Ayah Preview */}
        {nextItem && (
          <button
            type="button"
            onClick={() => nextAyah(true)}
            className="group flex items-center justify-between gap-3 rounded-2xl border border-white/5 bg-white/[0.03] px-4 py-2.5 text-left opacity-55 transition hover:border-white/15 hover:opacity-85"
          >
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-white/70">
              <ChevronDown className="h-3.5 w-3.5" />
              Ayat {nextItem.nomorAyat}
            </span>
            <p className="font-arabic truncate text-base text-white/80">
              {nextItem.teksArab}
            </p>
          </button>
        )}
      </div>

      {/* Bottom Controls Dock */}
      <footer className="relative z-10 border-t border-white/10 bg-black/25 px-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] pt-4 backdrop-blur-md sm:px-8">
        <div className="mx-auto max-w-2xl space-y-3">
          {/* Seekable Progress */}
          <div className="flex items-center gap-3">
            <span className="tabular-nums w-10 text-right text-xs text-white/70">
              {formatSec(progress)}
            </span>
            <input
              type="range"
              min={0}
              max={duration > 0 ? duration : 1}
              step={0.05}
              value={Math.min(progress, duration || 1)}
              onChange={(e) => requestSeek(Number(e.target.value))}
              aria-label="Geser posisi audio tilawah"
              className="h-1.5 flex-1 cursor-pointer accent-amber-300"
            />
            <span className="tabular-nums w-10 text-xs text-white/70">
              {formatSec(duration)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={cycleRepeatMode}
              aria-label={`Mode ulang: ${repeatMode}`}
              className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition ${
                repeatMode !== "off"
                  ? "bg-amber-300/20 text-amber-200"
                  : "text-white/70 hover:bg-white/10"
              }`}
            >
              {repeatMode === "one" ? (
                <Repeat1 className="h-4 w-4" />
              ) : (
                <Repeat className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">
                {repeatMode === "one"
                  ? "Ulang Ayat"
                  : repeatMode === "surah"
                  ? "Ulang Surah"
                  : "Ulang"}
              </span>
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={prevAyah}
                disabled={currentAyah <= (loopRange ? loopRange.start : 1)}
                aria-label="Ayat sebelumnya"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-white transition hover:bg-white/10 disabled:opacity-30"
              >
                <SkipBack className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                aria-label={isPlaying ? "Jeda tilawah" : "Putar tilawah"}
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-300 text-[#081914] shadow-lg transition hover:bg-amber-200"
              >
                {isPlaying ? (
                  <Pause className="h-5 w-5" />
                ) : (
                  <Play className="h-5 w-5 translate-x-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => nextAyah(true)}
                disabled={
                  currentAyah >= (loopRange ? loopRange.end : totalAyah) &&
                  repeatMode === "off" &&
                  !loopRange
                }
                aria-label="Ayat berikutnya"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-white transition hover:bg-white/10 disabled:opacity-30"
              >
                <SkipForward className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={cycleSleepTimer}
                aria-label="Sleep Timer Murottal"
                title="Klik untuk mengganti durasi Sleep Timer"
                className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition ${
                  sleepTimerMode !== "off"
                    ? "bg-amber-300/20 text-amber-200"
                    : "text-white/75 hover:bg-white/10"
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{sleepLabel}</span>
              </button>
              <button
                type="button"
                onClick={cycleRate}
                aria-label="Kecepatan tilawah"
                className="h-10 rounded-xl px-2.5 text-xs font-semibold text-white/80 transition hover:bg-white/10"
              >
                {playbackRate}x
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

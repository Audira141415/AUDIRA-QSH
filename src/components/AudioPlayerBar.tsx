"use client";

import { useEffect, useRef, useState } from "react";
import {
  Maximize2,
  Moon,
  Pause,
  Play,
  Repeat,
  Repeat1,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Volume2,
  X,
} from "lucide-react";
import Link from "next/link";
import { ImmersiveRecitationModal } from "@/components/ImmersiveRecitationModal";
import { AudioWaveBars } from "@/components/RecitationVisuals";
import { useHydrated } from "@/lib/use-hydrated";
import { useAudioStore } from "@/stores/audioStore";
import { isProActive, useAuthStore } from "@/stores/authStore";
import { QARI_LIST } from "@/types/quran";

function formatSec(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function AudioPlayerBar() {
  const hydrated = useHydrated();
  const subscription = useAuthStore((s) => s.subscription);
  const openPaywall = useAuthStore((s) => s.openPaywall);
  const activeIsPro = hydrated && isProActive(subscription);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playTokenRef = useRef(0);
  const [hafalanOpen, setHafalanOpen] = useState(false);
  const [sleepMenuOpen, setSleepMenuOpen] = useState(false);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number | null>(
    null
  );

  const {
    isPlaying,
    isLoading,
    surahNomor,
    surahNama,
    currentAyah,
    totalAyah,
    playlist,
    repeatMode,
    repeatTarget,
    repeatIteration,
    loopRange,
    playbackRate,
    progress,
    duration,
    seekRequest,
    activeQariId,
    sleepTimerMode,
    sleepTimerEndsAt,
    errorMessage,
    setIsPlaying,
    setIsLoading,
    setProgress,
    setImmersiveOpen,
    setSleepTimer,
    clearSleepTimer,
    requestSeek,
    clearSeekRequest,
    setError,
    cycleRepeatMode,
    setRepeatTarget,
    setLoopRange,
    setPlaybackRate,
    nextAyah,
    prevAyah,
    stop,
  } = useAudioStore();

  const [rangeStart, setRangeStart] = useState("1");
  const [rangeEnd, setRangeEnd] = useState("1");

  useEffect(() => {
    if (hafalanOpen) return;
    if (loopRange) {
      setRangeStart(String(loopRange.start));
      setRangeEnd(String(loopRange.end));
    } else if (totalAyah > 0) {
      setRangeStart(String(currentAyah));
      setRangeEnd(String(Math.min(totalAyah, currentAyah + 4)));
    }
  }, [loopRange, totalAyah, currentAyah, hafalanOpen]);

  const currentItem = playlist.find((a) => a.nomorAyat === currentAyah);
  const qariAudioUrl = currentItem?.audio?.[activeQariId] || "";
  const qariName =
    QARI_LIST.find((q) => q.id === activeQariId)?.shortName || "Qari";

  const activeSourceUrl = surahNomor ? qariAudioUrl : "";
  const activeSourceKey = `${surahNomor}:${currentAyah}:${activeSourceUrl}`;

  // Smooth ~18fps progress sync while audio plays (for word-by-word highlight)
  useEffect(() => {
    if (!isPlaying || !surahNomor) return;
    let rafId = 0;
    let lastEmit = 0;
    const tick = (now: number) => {
      const audio = audioRef.current;
      if (audio && !audio.paused && now - lastEmit >= 55) {
        lastEmit = now;
        setProgress(audio.currentTime, audio.duration || 0);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, surahNomor, setProgress]);

  // Countdown for duration sleep timer
  useEffect(() => {
    if (sleepTimerMode !== "duration" || !sleepTimerEndsAt) {
      setSleepRemainingSec(null);
      return;
    }

    const updateRemaining = () => {
      const diffSec = Math.ceil((sleepTimerEndsAt - Date.now()) / 1000);
      if (diffSec <= 0) {
        setSleepRemainingSec(0);
        setIsPlaying(false);
        clearSleepTimer();
      } else {
        setSleepRemainingSec(diffSec);
      }
    };

    updateRemaining();
    const timer = setInterval(updateRemaining, 1000);
    return () => clearInterval(timer);
  }, [sleepTimerMode, sleepTimerEndsAt, setIsPlaying, clearSleepTimer]);

  // Sync audio source and play state
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!surahNomor || !activeSourceUrl) {
      audio.pause();
      audio.removeAttribute("src");
      audio.removeAttribute("data-src-key");
      return;
    }

    if (audio.getAttribute("data-src-key") !== activeSourceKey) {
      audio.src = activeSourceUrl;
      audio.setAttribute("data-src-key", activeSourceKey);
      audio.load();
    }

    audio.playbackRate = playbackRate;

    if (isPlaying) {
      const token = ++playTokenRef.current;
      audio
        .play()
        .then(() => {
          if (playTokenRef.current !== token) return;
          setIsLoading(false);
          setError(null);
        })
        .catch((err: unknown) => {
          if (playTokenRef.current !== token) return;
          if (err instanceof Error && err.name === "AbortError") return;
          if (err instanceof Error && err.name === "NotAllowedError") {
            setError("Ketuk tombol Putar untuk memulai murottal.");
          } else {
            setError("Audio murottal gagal diputar. Periksa koneksi internet.");
          }
          setIsLoading(false);
          setIsPlaying(false);
        });
    } else {
      playTokenRef.current += 1;
      audio.pause();
    }
  }, [
    surahNomor,
    activeSourceUrl,
    activeSourceKey,
    isPlaying,
    playbackRate,
    setIsLoading,
    setIsPlaying,
    setError,
  ]);

    // Apply seek requests from range slider
  useEffect(() => {
    if (seekRequest === null || !audioRef.current) return;
    audioRef.current.currentTime = seekRequest;
    clearSeekRequest();
  }, [seekRequest, clearSeekRequest]);

  // MediaSession API: lockscreen & headset controls
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    const ms = navigator.mediaSession;
    if (!surahNomor) {
      ms.metadata = null;
      ms.playbackState = "none";
      return;
    }

    if (typeof MediaMetadata !== "undefined") {
      ms.metadata = new MediaMetadata({
        title: `${surahNama || `Surah ${surahNomor}`} · Ayat ${currentAyah}/${totalAyah}`,
        artist: qariName,
        album: "AUDIRA QSH · Al-Qur'an Murottal",
        artwork: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
        ],
      });
    }
    ms.playbackState = isPlaying ? "playing" : "paused";

    const safeSetHandler = (
      action: MediaSessionAction,
      handler: MediaSessionActionHandler | null
    ) => {
      try {
        ms.setActionHandler(action, handler);
      } catch {
        // Ignore unsupported action in current browser/WebView
      }
    };

    safeSetHandler("play", () => setIsPlaying(true));
    safeSetHandler("pause", () => setIsPlaying(false));
    safeSetHandler("previoustrack", () => prevAyah());
    safeSetHandler("nexttrack", () => nextAyah(true));
    safeSetHandler("stop", () => stop());
    safeSetHandler("seekto", (details) => {
      if (typeof details.seekTime === "number") {
        requestSeek(details.seekTime);
      }
    });

    return () => {
      safeSetHandler("play", null);
      safeSetHandler("pause", null);
      safeSetHandler("previoustrack", null);
      safeSetHandler("nexttrack", null);
      safeSetHandler("stop", null);
      safeSetHandler("seekto", null);
    };
  }, [
    surahNomor,
    surahNama,
    currentAyah,
    totalAyah,
    qariName,
    isPlaying,
    setIsPlaying,
    prevAyah,
    nextAyah,
    stop,
    requestSeek,
  ]);

  const advanceAfterAyah = () => {
    const prevAyahNum = currentAyah;
    const maxAyah = loopRange ? loopRange.end : totalAyah;
    if (
      sleepTimerMode === "end-of-surah" &&
      repeatMode !== "one" &&
      currentAyah >= maxAyah
    ) {
      setIsPlaying(false);
      clearSleepTimer();
      return;
    }
    const continued = nextAyah();
    const state = useAudioStore.getState();
    if (
      continued &&
      audioRef.current &&
      state.currentAyah === prevAyahNum
    ) {
      const token = ++playTokenRef.current;
      audioRef.current.currentTime = 0;
      audioRef.current
        .play()
        .then(() => {
          if (playTokenRef.current !== token) return;
          setIsLoading(false);
        })
        .catch(() => {});
    }
  };

  const handleTrackEnded = () => {
    advanceAfterAyah();
  };

  const handleTrackError = () => {
    const state = useAudioStore.getState();
    if (!state.surahNomor || !activeSourceUrl) return;
    audioRef.current?.removeAttribute("data-src-key");
    setError("Audio gagal dimuat.");
    setIsLoading(false);
    setIsPlaying(false);
  };

  if (!surahNomor) {
    return (
      <>
        <audio ref={audioRef} preload="none" className="hidden" />
        <ImmersiveRecitationModal />
      </>
    );
  }

  const cycleRate = () => {
    const rates = [1, 1.25, 1.5, 0.75];
    const next = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
    setPlaybackRate(next);
  };

  const handleApplyRange = () => {
    const s = Number.parseInt(rangeStart, 10) || 1;
    const e = Number.parseInt(rangeEnd, 10) || s;
    setLoopRange({ start: s, end: e });
    setHafalanOpen(false);
  };

  return (
    <>
      <audio
        ref={audioRef}
        preload="auto"
        onLoadStart={() => setIsLoading(true)}
        onCanPlay={() => setIsLoading(false)}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          setProgress(el.currentTime, el.duration || 0);
        }}
        onEnded={handleTrackEnded}
        onError={handleTrackError}
      />

      <div className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] left-0 right-0 z-40 px-3 pb-2 md:bottom-4 md:left-64 md:px-6">
        <div className="mx-auto max-w-3xl">
          {/* Hafalan Mode Popover */}
          {hafalanOpen && (
            <div className="mb-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
                  Mode Hafalan &amp; Muraja&apos;ah
                </p>
                <button
                  type="button"
                  onClick={() => setHafalanOpen(false)}
                  aria-label="Tutup mode hafalan"
                  className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-[var(--text-muted)]">
                    Ulangi per Ayat
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { val: 1, label: "1x" },
                      { val: 3, label: "3x" },
                      { val: 5, label: "5x" },
                      { val: 0, label: "∞ Terus" },
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => setRepeatTarget(opt.val)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                          repeatTarget === opt.val &&
                          (opt.val === 1
                            ? repeatMode !== "one" || repeatTarget === 1
                            : repeatMode === "one")
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                            : "border-[var(--border)] text-[var(--text-muted)]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-xs font-semibold text-[var(--text-muted)]">
                    Rentang Loop Ayat (1–{totalAyah})
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={totalAyah}
                      value={rangeStart}
                      onChange={(e) => setRangeStart(e.target.value)}
                      aria-label="Dari ayat"
                      className="w-16 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-semibold"
                    />
                    <span className="text-xs text-[var(--text-muted)]">s/d</span>
                    <input
                      type="number"
                      min={1}
                      max={totalAyah}
                      value={rangeEnd}
                      onChange={(e) => setRangeEnd(e.target.value)}
                      aria-label="Sampai ayat"
                      className="w-16 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={handleApplyRange}
                      className="rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-foreground)]"
                    >
                      Set
                    </button>
                    {loopRange && (
                      <button
                        type="button"
                        onClick={() => setLoopRange(null)}
                        className="rounded-xl border border-[var(--border)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-muted)]"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Sleep Timer Popover */}
          {sleepMenuOpen && (
            <div className="mb-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                  Sleep Timer Murottal
                </p>
                <button
                  type="button"
                  onClick={() => setSleepMenuOpen(false)}
                  aria-label="Tutup sleep timer"
                  className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {[15, 30, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      setSleepTimer(mins);
                      setSleepMenuOpen(false);
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      sleepTimerMode === "duration" &&
                      sleepRemainingSec !== null &&
                      Math.ceil(sleepRemainingSec / 60) <= mins &&
                      Math.ceil(sleepRemainingSec / 60) > mins - 15
                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                        : "border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
                    }`}
                  >
                    {mins} Menit
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setSleepTimer("end-of-surah");
                    setSleepMenuOpen(false);
                  }}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    sleepTimerMode === "end-of-surah"
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
                  }`}
                >
                  Akhir Surah
                </button>
                {sleepTimerMode !== "off" && (
                  <button
                    type="button"
                    onClick={() => {
                      clearSleepTimer();
                      setSleepMenuOpen(false);
                    }}
                    className="rounded-xl border border-red-500/35 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-500/10 [data-theme='dark']:text-red-300"
                  >
                    Matikan
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 shadow-lg backdrop-blur-md">
            {/* Interactive Seek Bar */}
            <div className="flex items-center px-3 pt-1.5">
              <input
                type="range"
                min={0}
                max={duration > 0 ? duration : 1}
                step={0.1}
                value={Math.min(progress, duration > 0 ? duration : 1)}
                onChange={(e) => requestSeek(Number(e.target.value))}
                aria-label="Geser posisi audio"
                className="h-1.5 w-full cursor-pointer accent-[var(--accent)]"
              />
            </div>

            <div className="flex items-center justify-between gap-2 px-3 py-2 sm:px-4">
              <Link
                href={`/quran/${surahNomor}#ayat-${currentAyah}`}
                className="flex min-w-0 flex-1 items-center gap-2.5"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  {isPlaying ? (
                    <AudioWaveBars active size="sm" tone="accent" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-semibold text-[var(--text)]">
                      {surahNama} · Ayat {currentAyah}
                      <span className="text-xs font-normal text-[var(--text-muted)]">
                        /{totalAyah}
                      </span>
                    </p>
                    {repeatMode === "one" && repeatTarget > 1 && (
                      <span className="shrink-0 rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--gold)]">
                        {repeatIteration}/{repeatTarget}x
                      </span>
                    )}
                    {loopRange && (
                      <span className="shrink-0 rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                        Loop {loopRange.start}-{loopRange.end}
                      </span>
                    )}
                    {sleepTimerMode !== "off" && (
                      <span className="shrink-0 rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--gold)]">
                        {sleepTimerMode === "end-of-surah"
                          ? "Akhir Surah"
                          : `${Math.max(
                              1,
                              Math.ceil((sleepRemainingSec ?? 0) / 60)
                            )}m`}
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-[var(--text-muted)]">
                    {errorMessage
                      ? errorMessage
                      : isLoading
                      ? `Memuat ${qariName}...`
                      : `${qariName} · ${formatSec(progress)} / ${formatSec(duration)}`}
                  </p>
                </div>
              </Link>

              <div className="flex items-center gap-1 sm:gap-1.5">
                <button
                  type="button"
                  onClick={() => setImmersiveOpen(true)}
                  aria-label="Mode fokus layar penuh"
                  title="Mode Fokus Layar Penuh"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSleepMenuOpen((v) => !v);
                    setHafalanOpen(false);
                  }}
                  aria-label="Sleep Timer Murottal"
                  title="Sleep Timer Murottal"
                  className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                    sleepMenuOpen || sleepTimerMode !== "off"
                      ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                      : "text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                  }`}
                >
                  <Moon className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!activeIsPro) {
                      openPaywall("memorize_tools");
                      return;
                    }
                    setHafalanOpen((v) => !v);
                    setSleepMenuOpen(false);
                  }}
                  aria-label="Mode hafalan"
                  title={
                    activeIsPro
                      ? "Mode Hafalan (Ulang N kali & Rentang)"
                      : "Mode Hafalan & Loop A–B (QSH Pro)"
                  }
                  className={`relative flex h-9 w-9 items-center justify-center rounded-xl transition ${
                    hafalanOpen ||
                    loopRange ||
                    (repeatMode === "one" && repeatTarget !== 1)
                      ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                      : "text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                  }`}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  {!activeIsPro && (
                    <span
                      aria-hidden="true"
                      className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[var(--gold)]"
                    />
                  )}
                </button>

                <button
                  type="button"
                  onClick={cycleRate}
                  aria-label="Kecepatan putar"
                  className="hidden rounded-lg px-2 py-1 text-xs font-semibold text-[var(--text-muted)] hover:bg-[var(--surface-muted)] sm:inline-flex"
                >
                  {playbackRate}x
                </button>

                <button
                  type="button"
                  onClick={cycleRepeatMode}
                  aria-label={`Mode ulang: ${repeatMode}`}
                  title={`Ulang: ${
                    repeatMode === "off"
                      ? "Mati"
                      : repeatMode === "one"
                      ? "Ulangi Ayat"
                      : "Ulangi Surah"
                  }`}
                  className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                    repeatMode !== "off"
                      ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                  }`}
                >
                  {repeatMode === "one" ? (
                    <Repeat1 className="h-4 w-4" />
                  ) : (
                    <Repeat className="h-4 w-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={prevAyah}
                  disabled={currentAyah <= (loopRange ? loopRange.start : 1)}
                  aria-label="Ayat sebelumnya"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text)] hover:bg-[var(--surface-muted)] disabled:opacity-35"
                >
                  <SkipBack className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  aria-label={isPlaying ? "Jeda audio" : "Putar audio"}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)] transition hover:bg-[var(--accent-hover)]"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4 translate-x-0.5" />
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
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text)] hover:bg-[var(--surface-muted)] disabled:opacity-35"
                >
                  <SkipForward className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => stop()}
                  aria-label="Tutup pemutar audio"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ImmersiveRecitationModal />
    </>
  );
}

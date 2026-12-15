"use client";

import { useEffect, useRef } from "react";
import {
  BookOpen,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  X,
} from "lucide-react";
import { ADZAN_LINES, DOA_SETELAH_ADZAN } from "@/data/adzan-data";
import { AudioWaveBars } from "@/components/RecitationVisuals";
import { playPrayerReminderSound } from "@/lib/adzan-sound";
import { useAdzanStore } from "@/stores/adzanStore";

function formatSec(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function AdzanPlayerOverlay() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playTokenRef = useRef(0);

  const {
    isPlaying,
    isOverlayOpen,
    stage,
    prayerLabel,
    cityName,
    muadzinName,
    audioUrl,
    isFajr,
    autoDuaAfter,
    progress,
    duration,
    autoplayBlocked,
    startDoaAdzan,
    setIsPlaying,
    setOverlayOpen,
    setProgress,
    setAutoplayBlocked,
    stopAdzan,
  } = useAdzanStore();

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audioUrl) {
      audio.pause();
      audio.removeAttribute("src");
      audio.removeAttribute("data-src-key");
      return;
    }

    const srcKey = `${stage}:${audioUrl}`;
    if (audio.getAttribute("data-src-key") !== srcKey) {
      audio.src = audioUrl;
      audio.setAttribute("data-src-key", srcKey);
      audio.load();
    }

    if (isPlaying) {
      const token = ++playTokenRef.current;
      audio
        .play()
        .then(() => {
          if (playTokenRef.current !== token) return;
          setAutoplayBlocked(false);
        })
        .catch((err: unknown) => {
          if (playTokenRef.current !== token) return;
          if (err instanceof Error && err.name === "AbortError") return;
          setAutoplayBlocked(true);
          setIsPlaying(false);
          playPrayerReminderSound("adzan");
        });
    } else {
      playTokenRef.current += 1;
      audio.pause();
    }
  }, [audioUrl, stage, isPlaying, setAutoplayBlocked, setIsPlaying]);

  useEffect(() => {
    if (!isOverlayOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOverlayOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOverlayOpen, setOverlayOpen]);

  // MediaSession API: lockscreen & headset controls for Adzan / Doa Adzan
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    const ms = navigator.mediaSession;
    if (!audioUrl) {
      ms.metadata = null;
      ms.playbackState = "none";
      return;
    }

    if (typeof MediaMetadata !== "undefined") {
      ms.metadata = new MediaMetadata({
        title: stage === "doa" ? DOA_SETELAH_ADZAN.title : prayerLabel,
        artist: stage === "doa" ? DOA_SETELAH_ADZAN.source : muadzinName,
        album: "AUDIRA QSH · Pengingat Sholat",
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
        // Ignore unsupported action
      }
    };

    safeSetHandler("play", () => setIsPlaying(true));
    safeSetHandler("pause", () => setIsPlaying(false));
    safeSetHandler("stop", () => stopAdzan());

    return () => {
      safeSetHandler("play", null);
      safeSetHandler("pause", null);
      safeSetHandler("stop", null);
    };
  }, [audioUrl, stage, prayerLabel, muadzinName, isPlaying, setIsPlaying, stopAdzan]);

  const handleManualUnlockPlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio
      .play()
      .then(() => {
        setAutoplayBlocked(false);
        setIsPlaying(true);
      })
      .catch(() => {
        playPrayerReminderSound("adzan");
      });
  };

  const handleEnded = () => {
    if (stage === "adzan" && autoDuaAfter) {
      startDoaAdzan();
      return;
    }
    stopAdzan();
  };

  const ratio =
    duration > 0 ? Math.min(1, Math.max(0, progress / duration)) : 0;
  const displayLines = ADZAN_LINES.filter((line) => isFajr || !line.subuhOnly);

  return (
    <>
      <audio
        ref={audioRef}
        preload="auto"
        className="hidden"
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          setProgress(el.currentTime, el.duration || 0);
        }}
        onEnded={handleEnded}
        onError={() => {
          audioRef.current?.removeAttribute("data-src-key");
          setIsPlaying(false);
        }}
      />

      {/* Modal Khusyuk Panggilan Adzan */}
      {Boolean(audioUrl) && isOverlayOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Panggilan ${prayerLabel}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-6"
        >
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
            {/* Hero Header */}
            <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-[#0e342a] via-[#174d3e] to-[#0b231c] p-5 text-white">
              <div
                aria-hidden="true"
                className="islamic-pattern-bg pointer-events-none absolute inset-0 opacity-10"
              />
              <div className="relative z-10 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-amber-200">
                    <AudioWaveBars active={isPlaying} size="xs" tone="light" />
                    <span>
                      {stage === "doa"
                        ? "Doa Setelah Adzan"
                        : isFajr
                        ? "Adzan Subuh (Tatswib)"
                        : "Kumandang Adzan"}
                    </span>
                  </div>
                  <h2 className="mt-2 truncate text-xl font-bold tracking-tight sm:text-2xl">
                    {stage === "doa"
                      ? DOA_SETELAH_ADZAN.title
                      : `${prayerLabel}${cityName ? ` — ${cityName}` : ""}`}
                  </h2>
                  <p className="mt-0.5 truncate text-xs text-white/80">
                    {stage === "doa"
                      ? `${DOA_SETELAH_ADZAN.source} · Bacaan Audio Asli`
                      : `Muadzin: ${muadzinName}`}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setOverlayOpen(false)}
                    aria-label="Perkecil jendela adzan"
                    title="Perkecil"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
                  >
                    <Minimize2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={stopAdzan}
                    aria-label="Hentikan adzan"
                    title="Hentikan & Tutup"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white hover:bg-red-500/80"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Player Controls */}
              <div className="relative z-10 mt-4 space-y-2.5">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full bg-amber-300 transition-[width] duration-200 ease-linear"
                    style={{ width: `${Math.round(ratio * 100)}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="tabular-nums text-xs text-white/80">
                    {formatSec(progress)} / {formatSec(duration)}
                  </span>

                  <div className="flex items-center gap-2">
                    {autoplayBlocked ? (
                      <button
                        type="button"
                        onClick={handleManualUnlockPlay}
                        className="inline-flex items-center gap-2 rounded-xl bg-amber-300 px-4 py-2 text-xs font-bold text-[#081914] shadow-md hover:bg-amber-200"
                      >
                        <Volume2 className="h-4 w-4" />
                        <span>Bunyikan Adzan Penuh</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-300 px-4 py-2 text-xs font-bold text-[#081914] shadow-md hover:bg-amber-200"
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="h-3.5 w-3.5" />
                            <span>Jeda</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" />
                            <span>Lanjut Putar</span>
                          </>
                        )}
                      </button>
                    )}

                    {stage === "adzan" && (
                      <button
                        type="button"
                        onClick={startDoaAdzan}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Doa Adzan</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Reading Body: Lafaz & Jawaban Adzan OR Doa Setelah Adzan */}
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
              {stage === "doa" ? (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 sm:p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
                    Bacaan Doa Setelah Mendengar Adzan
                  </p>
                  <p className="font-arabic mt-3 text-right text-2xl leading-loose text-[var(--text)] sm:text-3xl">
                    {DOA_SETELAH_ADZAN.arabic}
                  </p>
                  <p className="mt-3 text-xs italic leading-relaxed text-[var(--accent)] sm:text-sm">
                    {DOA_SETELAH_ADZAN.latin}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                    &ldquo;{DOA_SETELAH_ADZAN.translation}&rdquo;
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                      Lafaz Adzan &amp; Jawabannya Saat Dikumandangkan
                    </p>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {displayLines.length} bait
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {displayLines.map((line) => (
                      <div
                        key={line.id}
                        className={`rounded-2xl border p-3.5 ${
                          line.subuhOnly
                            ? "border-[var(--gold)]/50 bg-[var(--gold-soft)]/50"
                            : "border-[var(--border)] bg-[var(--bg)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[var(--accent)]">
                            #{line.id} · {line.repeat}
                          </span>
                          <span className="text-[11px] text-[var(--text-muted)]">
                            {line.translation}
                          </span>
                        </div>
                        <p className="font-arabic mt-2 text-right text-xl leading-loose text-[var(--text)]">
                          {line.arabic}
                        </p>
                        <p className="text-xs italic text-[var(--accent)]">
                          {line.latin}
                        </p>
                        <div className="mt-2 rounded-xl bg-[var(--surface)] px-3 py-2 text-xs">
                          <span className="font-bold text-[var(--gold)]">
                            Jawab:{" "}
                          </span>
                          <span className="font-arabic ml-1 text-base text-[var(--text)]">
                            {line.response.arabic}
                          </span>
                          <span className="ml-2 text-[11px] text-[var(--text-muted)]">
                            ({line.response.latin})
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Mini-Bar when minimized */}
      {Boolean(audioUrl) && !isOverlayOpen && (
        <div className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] left-0 right-0 z-40 px-3 pb-2 md:bottom-4 md:left-64 md:px-6">
          <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-[var(--accent)] bg-[var(--surface)]/95 shadow-xl backdrop-blur-md">
            <div className="h-1 w-full bg-[var(--accent-soft)]">
              <div
                className="h-full bg-[var(--accent)] transition-[width] duration-200 ease-linear"
                style={{ width: `${Math.round(ratio * 100)}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
              <button
                type="button"
                onClick={() => setOverlayOpen(true)}
                className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <AudioWaveBars active={isPlaying} size="sm" tone="accent" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[var(--text)]">
                    {stage === "doa" ? DOA_SETELAH_ADZAN.title : prayerLabel}
                  </p>
                  <p className="truncate text-xs text-[var(--text-muted)]">
                    {stage === "doa"
                      ? DOA_SETELAH_ADZAN.source
                      : muadzinName}{" "}
                    · {formatSec(progress)} / {formatSec(duration)}
                  </p>
                </div>
              </button>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setOverlayOpen(true)}
                  aria-label="Buka tampilan adzan penuh"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  aria-label={isPlaying ? "Jeda adzan" : "Putar adzan"}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4 translate-x-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={stopAdzan}
                  aria-label="Hentikan adzan"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

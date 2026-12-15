"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from "lucide-react";
import { AudioWaveBars } from "@/components/RecitationVisuals";
import { pickPreferredMaleSpeechVoice } from "@/data/tts-voices";
import {
  isNativePlatform,
  isStaticMobileBuild,
  speakNativeTts,
  stopNativeTts,
} from "@/lib/native-bridge";
import {
  cleanArabicForSpeech,
  formatArabicForTts,
  hasArabicChars,
  splitTextChunks,
} from "@/lib/text-chunks";
import { useSpeechStore } from "@/stores/speechStore";

interface SpeechSegment {
  url: string;
  rawText: string;
}

export function SpeechPlayerBar() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playTokenRef = useRef(0);
  const speechTokenRef = useRef(0);
  const nativeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const {
    isPlaying,
    isLoading,
    activeId,
    activeLabel,
    playbackRate,
    queue,
    queueIndex,
    segmentProgress,
    errorMessage,
    togglePlay,
    setIsPlaying,
    setIsLoading,
    setSegmentProgress,
    setPlaybackRate,
    setError,
    nextInQueue,
    prevInQueue,
    stop,
  } = useSpeechStore();

  const itemKey = `${activeId ?? ""}:${queueIndex}`;
  const [segState, setSegState] = useState<{ key: string; index: number }>({
    key: "",
    index: 0,
  });

  const currentItem = queue[queueIndex];

  const segments = useMemo<SpeechSegment[]>(() => {
    if (!currentItem) return [];
    const list: SpeechSegment[] = [];

    if (currentItem.directAudioUrl) {
      list.push({
        url: currentItem.directAudioUrl,
        rawText: cleanArabicForSpeech(currentItem.arabicText),
      });
    } else if (hasArabicChars(currentItem.arabicText)) {
      const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "";
      const useOfflineSpeechOnly = isStaticMobileBuild() && !apiBase;
      const arChunks = splitTextChunks(
        formatArabicForTts(currentItem.arabicText),
        650
      );
      for (const chunk of arChunks) {
        list.push({
          url: useOfflineSpeechOnly
            ? ""
            : `${apiBase}/api/tts?lang=ar&v=tariq&q=${encodeURIComponent(chunk)}`,
          rawText: chunk,
        });
      }
    }

    return list;
  }, [currentItem]);

  const segIndex = segState.key === itemKey ? segState.index : 0;
  const safeSegIndex = segIndex < segments.length ? segIndex : 0;
  const currentSeg = segments[safeSegIndex];

  const clearNativeProgressTimer = useCallback(() => {
    if (nativeTimerRef.current) {
      clearInterval(nativeTimerRef.current);
      nativeTimerRef.current = null;
    }
  }, []);

  const cancelAllSpeechEngines = useCallback(() => {
    speechTokenRef.current += 1;
    clearNativeProgressTimer();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    void stopNativeTts();
  }, [clearNativeProgressTimer]);

  // Warm voice list listener for Chromium cold start
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const warm = () => {
      try {
        synth.getVoices();
      } catch {
        // Ignore
      }
    };
    warm();
    synth.addEventListener?.("voiceschanged", warm);
    return () => {
      synth.removeEventListener?.("voiceschanged", warm);
    };
  }, []);

  useEffect(() => {
    if (activeId && currentItem && segments.length === 0) {
      setError("Pelafalan Arab tidak tersedia untuk bacaan ini.");
      setIsPlaying(false);
    }
  }, [activeId, currentItem, segments.length, setError, setIsPlaying]);

  useEffect(() => {
    if (!activeId) {
      cancelAllSpeechEngines();
    }
    return () => {
      clearNativeProgressTimer();
    };
  }, [activeId, cancelAllSpeechEngines, clearNativeProgressTimer]);

  // Sync smooth ~18fps HTMLAudio progress ratio for live highlight
  useEffect(() => {
    if (!activeId || !currentSeg || !currentSeg.url) return;
    setSegmentProgress(0);
    if (!isPlaying) return;

    let rafId = 0;
    let lastEmit = 0;
    const tick = (now: number) => {
      const audio = audioRef.current;
      if (audio && !audio.paused && audio.duration > 0 && now - lastEmit >= 55) {
        lastEmit = now;
        setSegmentProgress(
          Math.min(1, Math.max(0, audio.currentTime / audio.duration))
        );
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeId, currentSeg, isPlaying, setSegmentProgress]);

  // Prefetch next TTS segment while the current segment is playing
  useEffect(() => {
    if (!isPlaying || !activeId) return;
    const nextSeg = segments[safeSegIndex + 1];
    if (nextSeg?.url && nextSeg.url.includes("/api/tts")) {
      fetch(nextSeg.url, { cache: "force-cache" }).catch(() => {});
    }
  }, [isPlaying, activeId, segments, safeSegIndex]);

  const advanceSegmentOrQueue = useCallback(() => {
    clearNativeProgressTimer();
    setSegmentProgress(1);
    if (safeSegIndex + 1 < segments.length) {
      setSegState({ key: itemKey, index: safeSegIndex + 1 });
    } else {
      nextInQueue();
    }
  }, [clearNativeProgressTimer, setSegmentProgress, safeSegIndex, segments.length, itemKey, nextInQueue]);

  const speakWithWebOrNativeTts = useCallback(() => {
    const storeState = useSpeechStore.getState();
    if (!storeState.activeId || !storeState.isPlaying || !currentSeg) {
      return;
    }

    const token = ++speechTokenRef.current;
    clearNativeProgressTimer();
    setSegmentProgress(0);

    // 1. Native Android Capacitor TextToSpeech (works offline inside APK WebView)
    if (isNativePlatform()) {
      setIsLoading(true);
      setError(null);
      const estimatedMs = Math.max(
        1800,
        Math.round((currentSeg.rawText.length * 75) / Math.max(0.6, playbackRate))
      );
      const startedAt = Date.now();
      nativeTimerRef.current = setInterval(() => {
        if (speechTokenRef.current !== token) return;
        const ratio = Math.min(0.95, (Date.now() - startedAt) / estimatedMs);
        setSegmentProgress(ratio);
      }, 90);

      setIsLoading(false);
      speakNativeTts(currentSeg.rawText, "ar-SA", playbackRate)
        .then((res) => {
          if (speechTokenRef.current !== token) return;
          clearNativeProgressTimer();
          if (!res.cancelled) {
            advanceSegmentOrQueue();
          }
        })
        .catch((err: unknown) => {
          if (speechTokenRef.current !== token) return;
          clearNativeProgressTimer();
          const msg =
            err instanceof Error && err.message.trim()
              ? err.message.trim()
              : "Pelafalan TTS perangkat tidak tersedia.";
          setError(msg);
          setIsLoading(false);
          setIsPlaying(false);
        });
      return;
    }

    // 2. Web Speech API fallback on desktop/mobile browsers
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setError("Audio pelafalan tidak tersedia di perangkat ini.");
      setIsLoading(false);
      setIsPlaying(false);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(currentSeg.rawText);
      utter.lang = "ar-SA";
      const maleVoice = pickPreferredMaleSpeechVoice("ar");
      if (maleVoice) utter.voice = maleVoice;
      utter.rate = playbackRate;
      const estimatedMs = Math.max(
        1600,
        Math.round((currentSeg.rawText.length * 75) / Math.max(0.6, playbackRate))
      );
      const startedAt = Date.now();
      nativeTimerRef.current = setInterval(() => {
        if (speechTokenRef.current !== token) return;
        setSegmentProgress(Math.min(0.95, (Date.now() - startedAt) / estimatedMs));
      }, 90);

      utter.onend = () => {
        if (speechTokenRef.current !== token) return;
        advanceSegmentOrQueue();
      };
      utter.onerror = (ev) => {
        if (speechTokenRef.current !== token) return;
        clearNativeProgressTimer();
        if (ev?.error === "canceled" || ev?.error === "interrupted") return;
        setError("Pelafalan offline tidak tersedia di perangkat ini.");
        setIsLoading(false);
        setIsPlaying(false);
      };
      setIsLoading(false);
      setError(null);
      window.speechSynthesis.speak(utter);
    } catch {
      clearNativeProgressTimer();
      setError("Pelafalan gagal diputar.");
      setIsLoading(false);
      setIsPlaying(false);
    }
  }, [
    currentSeg,
    playbackRate,
    clearNativeProgressTimer,
    advanceSegmentOrQueue,
    setError,
    setIsLoading,
    setIsPlaying,
    setSegmentProgress,
  ]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!activeId || !currentSeg) {
      playTokenRef.current += 1;
      audio.pause();
      audio.removeAttribute("src");
      audio.removeAttribute("data-src-key");
      return;
    }

    // Native APK static mode without external TTS host: speak via Native Android TTS / Web Speech API
    if (!currentSeg.url) {
      playTokenRef.current += 1;
      audio.pause();
      audio.removeAttribute("src");
      audio.removeAttribute("data-src-key");
      if (isPlaying) {
        speakWithWebOrNativeTts();
      } else {
        cancelAllSpeechEngines();
      }
      return;
    }

    const srcKey = `${activeId}:${queueIndex}:${safeSegIndex}:${currentSeg.url}`;
    if (audio.getAttribute("data-src-key") !== srcKey) {
      audio.src = currentSeg.url;
      audio.setAttribute("data-src-key", srcKey);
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
          if (!currentItem?.directAudioUrl) {
            speakWithWebOrNativeTts();
            return;
          }
          setError("Audio pelafalan gagal diputar.");
          setIsLoading(false);
          setIsPlaying(false);
        });
    } else {
      playTokenRef.current += 1;
      audio.pause();
    }
  }, [
    activeId,
    queueIndex,
    safeSegIndex,
    currentSeg,
    currentItem?.directAudioUrl,
    isPlaying,
    playbackRate,
    speakWithWebOrNativeTts,
    cancelAllSpeechEngines,
    setIsLoading,
    setIsPlaying,
    setError,
  ]);

  const handleAudioError = () => {
    const state = useSpeechStore.getState();
    if (!state.activeId || !currentSeg?.url) return;
    audioRef.current?.removeAttribute("data-src-key");
    speakWithWebOrNativeTts();
  };

  const cycleRate = () => {
    const rates = [0.95, 0.8, 1.15];
    const idx = rates.indexOf(playbackRate);
    setPlaybackRate(rates[(idx + 1) % rates.length]);
  };

  const statusLabel = errorMessage
    ? errorMessage
    : isLoading
    ? "Memuat pelafalan Arab..."
    : currentItem?.directAudioUrl
    ? "Audio Qari"
    : "Pelafalan Arab";

  return (
    <>
      <audio
        ref={audioRef}
        preload="auto"
        className="hidden"
        onLoadStart={() => {
          if (activeId && currentSeg?.url) setIsLoading(true);
        }}
        onCanPlay={() => setIsLoading(false)}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          if (currentSeg && el.duration > 0) {
            setSegmentProgress(
              Math.min(1, Math.max(0, el.currentTime / el.duration))
            );
          }
        }}
        onEnded={advanceSegmentOrQueue}
        onError={handleAudioError}
      />

      {activeId && currentItem && (
        <div className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] left-0 right-0 z-40 px-3 pb-2 md:bottom-4 md:left-64 md:px-6">
          <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 shadow-lg backdrop-blur-md">
            <div className="h-1 w-full bg-[var(--surface-muted)]">
              <div
                className="h-full bg-[var(--gold)] transition-[width] duration-150 ease-linear"
                style={{ width: `${Math.round(segmentProgress * 100)}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-[var(--gold)]">
                  {isPlaying ? (
                    <AudioWaveBars active size="sm" tone="gold" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--text)]">
                    {activeLabel}
                    {queue.length > 1 && (
                      <span className="ml-1.5 text-xs font-normal text-[var(--text-muted)]">
                        ({queueIndex + 1}/{queue.length})
                      </span>
                    )}
                  </p>
                  <p className="truncate text-xs text-[var(--text-muted)]">
                    {statusLabel}
                    {segments.length > 1 ? ` · ${safeSegIndex + 1}/${segments.length}` : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 sm:gap-1.5">
                <button
                  type="button"
                  onClick={cycleRate}
                  aria-label="Kecepatan pelafalan"
                  className="rounded-lg px-2 py-1 text-xs font-semibold text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                >
                  {playbackRate === 0.8
                    ? "0.8x"
                    : playbackRate === 1.15
                    ? "1.15x"
                    : "Normal"}
                </button>

                {queue.length > 1 && (
                  <button
                    type="button"
                    onClick={prevInQueue}
                    disabled={queueIndex <= 0}
                    aria-label="Bacaan sebelumnya"
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text)] hover:bg-[var(--surface-muted)] disabled:opacity-35"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (isPlaying) {
                      cancelAllSpeechEngines();
                    }
                    togglePlay();
                  }}
                  aria-label={isPlaying ? "Jeda pelafalan" : "Putar pelafalan"}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)] transition hover:bg-[var(--accent-hover)]"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4 translate-x-0.5" />
                  )}
                </button>

                {queue.length > 1 && (
                  <button
                    type="button"
                    onClick={() => nextInQueue()}
                    disabled={queueIndex + 1 >= queue.length}
                    aria-label="Bacaan berikutnya"
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text)] hover:bg-[var(--surface-muted)] disabled:opacity-35"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    cancelAllSpeechEngines();
                    stop();
                  }}
                  aria-label="Tutup pemutar pelafalan"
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

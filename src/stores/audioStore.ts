"use client";

import { create } from "zustand";
import {
  activateAudioChannel,
  registerAudioChannel,
} from "@/lib/audio-coordinator";
import type { Ayah, QariId } from "@/types/quran";

export type RepeatMode = "off" | "one" | "surah";
export type SleepTimerMode = "off" | "duration" | "end-of-surah";

export interface LoopRange {
  start: number;
  end: number;
}

interface AudioState {
  isPlaying: boolean;
  isLoading: boolean;
  surahNomor: number | null;
  surahNama: string;
  currentAyah: number;
  totalAyah: number;
  playlist: Ayah[];
  repeatMode: RepeatMode;
  repeatTarget: number; // 1, 3, 5, or 0 (infinite)
  repeatIteration: number;
  loopRange: LoopRange | null;
  playbackRate: number;
  progress: number;
  duration: number;
  seekRequest: number | null;
  activeQariId: QariId;
  immersiveOpen: boolean;
  sleepTimerMode: SleepTimerMode;
  sleepTimerEndsAt: number | null;
  errorMessage: string | null;
  playAyah: (params: {
    surahNomor: number;
    surahNama: string;
    ayahNumber: number;
    playlist: Ayah[];
    qariId: QariId;
  }) => void;
  playSurah: (params: {
    surahNomor: number;
    surahNama: string;
    playlist: Ayah[];
    qariId: QariId;
  }) => void;
  setIsPlaying: (playing: boolean) => void;
  setIsLoading: (loading: boolean) => void;
  setProgress: (progress: number, duration: number) => void;
  setImmersiveOpen: (open: boolean) => void;
  setSleepTimer: (option: number | "end-of-surah" | null) => void;
  clearSleepTimer: () => void;
  requestSeek: (seconds: number) => void;
  clearSeekRequest: () => void;
  setError: (msg: string | null) => void;
  setRepeatMode: (mode: RepeatMode) => void;
  cycleRepeatMode: () => void;
  setRepeatTarget: (target: number) => void;
  setLoopRange: (range: LoopRange | null) => void;
  setPlaybackRate: (rate: number) => void;
  setActiveQariId: (qariId: QariId) => void;
  nextAyah: (forceAdvance?: boolean) => boolean;
  prevAyah: () => void;
  stop: () => void;
}

export const useAudioStore = create<AudioState>((set, get) => ({
  isPlaying: false,
  isLoading: false,
  surahNomor: null,
  surahNama: "",
  currentAyah: 1,
  totalAyah: 0,
  playlist: [],
  repeatMode: "off",
  repeatTarget: 1,
  repeatIteration: 1,
  loopRange: null,
  playbackRate: 1,
  progress: 0,
  duration: 0,
  seekRequest: null,
  activeQariId: "05",
  immersiveOpen: false,
  sleepTimerMode: "off",
  sleepTimerEndsAt: null,
  errorMessage: null,

  playAyah: ({ surahNomor, surahNama, ayahNumber, playlist, qariId }) => {
    activateAudioChannel("audio");
    set((state) => ({
      surahNomor,
      surahNama,
      currentAyah: ayahNumber,
      totalAyah: playlist.length,
      playlist,
      activeQariId: qariId,
      isPlaying: true,
      isLoading: true,
      progress: 0,
      duration: 0,
      repeatIteration: 1,
      loopRange:
        state.surahNomor === surahNomor ? state.loopRange : null,
      errorMessage: null,
    }));
  },

  playSurah: ({ surahNomor, surahNama, playlist, qariId }) => {
    activateAudioChannel("audio");
    set((state) => ({
      surahNomor,
      surahNama,
      currentAyah: 1,
      totalAyah: playlist.length,
      playlist,
      activeQariId: qariId,
      isPlaying: true,
      isLoading: true,
      progress: 0,
      duration: 0,
      repeatIteration: 1,
      loopRange:
        state.surahNomor === surahNomor ? state.loopRange : null,
      errorMessage: null,
    }));
  },

  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setProgress: (progress, duration) => set({ progress, duration }),
  setImmersiveOpen: (immersiveOpen) => set({ immersiveOpen }),
  setSleepTimer: (option) => {
    if (option === null) {
      set({ sleepTimerMode: "off", sleepTimerEndsAt: null });
    } else if (option === "end-of-surah") {
      set({ sleepTimerMode: "end-of-surah", sleepTimerEndsAt: null });
    } else if (option > 0) {
      set({
        sleepTimerMode: "duration",
        sleepTimerEndsAt: Date.now() + option * 60_000,
      });
    }
  },
  clearSleepTimer: () =>
    set({ sleepTimerMode: "off", sleepTimerEndsAt: null }),
  requestSeek: (seconds) => set({ seekRequest: seconds, progress: seconds }),
  clearSeekRequest: () => set({ seekRequest: null }),
  setError: (errorMessage) => set({ errorMessage, isLoading: false }),
  setRepeatMode: (repeatMode) => set({ repeatMode, repeatIteration: 1 }),
  cycleRepeatMode: () => {
    const order: RepeatMode[] = ["off", "one", "surah"];
    const curr = get().repeatMode;
    const next = order[(order.indexOf(curr) + 1) % order.length];
    set({
      repeatMode: next,
      repeatIteration: 1,
      repeatTarget:
        next === "one" && get().repeatTarget === 1 ? 0 : get().repeatTarget,
    });
  },
  setRepeatTarget: (repeatTarget) =>
    set({
      repeatTarget,
      repeatIteration: 1,
      repeatMode:
        repeatTarget === 1
          ? get().repeatMode === "one"
            ? "off"
            : get().repeatMode
          : "one",
    }),
  setLoopRange: (loopRange) => {
    const { totalAyah, currentAyah } = get();
    if (!loopRange) {
      set({ loopRange: null });
      return;
    }
    const start = Math.max(1, Math.min(loopRange.start, loopRange.end));
    const end = Math.min(totalAyah || loopRange.end, Math.max(loopRange.start, loopRange.end));
    const nextCurrent =
      currentAyah < start || currentAyah > end ? start : currentAyah;
    set({
      loopRange: { start, end },
      currentAyah: nextCurrent,
      repeatIteration: 1,
    });
  },
  setPlaybackRate: (playbackRate) => set({ playbackRate }),
  setActiveQariId: (activeQariId) => set({ activeQariId }),

  nextAyah: (forceAdvance = false) => {
    const {
      currentAyah,
      totalAyah,
      repeatMode,
      repeatTarget,
      repeatIteration,
      loopRange,
    } = get();

    // Per-ayah repeat handling (infinite when 0, or N times when repeatTarget > 1)
    if (!forceAdvance && repeatMode === "one") {
      if (repeatTarget === 0 || repeatIteration < repeatTarget) {
        set({
          progress: 0,
          isPlaying: true,
          repeatIteration: repeatIteration + 1,
        });
        return true;
      }
    }

    // Check A-B loop range boundary
    if (loopRange && currentAyah >= loopRange.end) {
      set({
        currentAyah: loopRange.start,
        progress: 0,
        duration: 0,
        isLoading: loopRange.start !== currentAyah,
        isPlaying: true,
        repeatIteration: 1,
      });
      return true;
    }

    const minAyah = loopRange ? loopRange.start : 1;
    const maxAyah = loopRange ? loopRange.end : totalAyah;

    if (currentAyah < maxAyah) {
      set({
        currentAyah: Math.max(minAyah, currentAyah + 1),
        progress: 0,
        duration: 0,
        isLoading: true,
        isPlaying: true,
        repeatIteration: 1,
      });
      return true;
    }

    if (repeatMode === "surah" && totalAyah > 0) {
      set({
        currentAyah: minAyah,
        progress: 0,
        duration: 0,
        isLoading: true,
        isPlaying: true,
        repeatIteration: 1,
      });
      return true;
    }

    set({
      isPlaying: false,
      progress: 0,
      repeatIteration: 1,
    });
    return false;
  },

  prevAyah: () => {
    const { currentAyah, loopRange } = get();
    const minAyah = loopRange ? loopRange.start : 1;
    if (currentAyah > minAyah) {
      set({
        currentAyah: currentAyah - 1,
        progress: 0,
        duration: 0,
        isLoading: true,
        isPlaying: true,
        repeatIteration: 1,
      });
    }
  },

  stop: () =>
    set({
      isPlaying: false,
      isLoading: false,
      surahNomor: null,
      surahNama: "",
      currentAyah: 1,
      totalAyah: 0,
      playlist: [],
      loopRange: null,
      repeatIteration: 1,
      progress: 0,
      duration: 0,
      immersiveOpen: false,
      sleepTimerMode: "off",
      sleepTimerEndsAt: null,
      seekRequest: null,
      errorMessage: null,
    }),
}));

registerAudioChannel("audio", () => {
  useAudioStore.getState().stop();
});

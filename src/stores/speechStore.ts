"use client";

import { create } from "zustand";
import {
  activateAudioChannel,
  registerAudioChannel,
} from "@/lib/audio-coordinator";

export interface SpeechQueueItem {
  id: string;
  label: string;
  arabicText: string;
  directAudioUrl?: string;
}

interface SpeechState {
  isPlaying: boolean;
  isLoading: boolean;
  activeId: string | null;
  activeLabel: string;
  segmentProgress: number;
  playbackRate: number;
  queue: SpeechQueueItem[];
  queueIndex: number;
  errorMessage: string | null;
  speakItem: (item: SpeechQueueItem) => void;
  speakQueue: (items: SpeechQueueItem[], startIndex?: number) => void;
  nextInQueue: () => boolean;
  prevInQueue: () => void;
  togglePlay: () => void;
  setIsPlaying: (playing: boolean) => void;
  setIsLoading: (loading: boolean) => void;
  setSegmentProgress: (progress: number) => void;
  setPlaybackRate: (rate: number) => void;
  setError: (msg: string | null) => void;
  stop: () => void;
}

export const useSpeechStore = create<SpeechState>((set, get) => ({
  isPlaying: false,
  isLoading: false,
  activeId: null,
  activeLabel: "",
  segmentProgress: 0,
  playbackRate: 0.95,
  queue: [],
  queueIndex: 0,
  errorMessage: null,

  speakItem: (item) => {
    const { activeId, isPlaying, stop } = get();
    if (activeId === item.id && isPlaying) {
      stop();
      return;
    }
    activateAudioChannel("speech");
    set({
      queue: [item],
      queueIndex: 0,
      activeId: item.id,
      activeLabel: item.label,
      segmentProgress: 0,
      isPlaying: true,
      isLoading: true,
      errorMessage: null,
    });
  },

  speakQueue: (items, startIndex = 0) => {
    if (!items.length) return;
    activateAudioChannel("speech");
    const safeIdx = Math.max(0, Math.min(startIndex, items.length - 1));
    const current = items[safeIdx];
    set({
      queue: items,
      queueIndex: safeIdx,
      activeId: current.id,
      activeLabel: current.label,
      segmentProgress: 0,
      isPlaying: true,
      isLoading: true,
      errorMessage: null,
    });
  },

  nextInQueue: () => {
    const { queue, queueIndex } = get();
    if (queueIndex + 1 < queue.length) {
      const nextIdx = queueIndex + 1;
      const next = queue[nextIdx];
      set({
        queueIndex: nextIdx,
        activeId: next.id,
        activeLabel: next.label,
        segmentProgress: 0,
        isPlaying: true,
        isLoading: true,
        errorMessage: null,
      });
      return true;
    }
    set({
      isPlaying: false,
      isLoading: false,
      activeId: null,
      activeLabel: "",
      segmentProgress: 0,
      queue: [],
      queueIndex: 0,
    });
    return false;
  },

  prevInQueue: () => {
    const { queue, queueIndex } = get();
    if (queueIndex > 0) {
      const prevIdx = queueIndex - 1;
      const prev = queue[prevIdx];
      set({
        queueIndex: prevIdx,
        activeId: prev.id,
        activeLabel: prev.label,
        segmentProgress: 0,
        isPlaying: true,
        isLoading: true,
        errorMessage: null,
      });
    }
  },

  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setSegmentProgress: (segmentProgress) =>
    set({
      segmentProgress: Math.min(1, Math.max(0, segmentProgress)),
    }),
  setPlaybackRate: (playbackRate) => set({ playbackRate }),
  setError: (errorMessage) => set({ errorMessage, isLoading: false }),
  stop: () =>
    set({
      isPlaying: false,
      isLoading: false,
      activeId: null,
      activeLabel: "",
      segmentProgress: 0,
      queue: [],
      queueIndex: 0,
      errorMessage: null,
    }),
}));

registerAudioChannel("speech", () => {
  useSpeechStore.getState().stop();
});

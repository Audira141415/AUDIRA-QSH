"use client";

import { create } from "zustand";
import { DOA_ADZAN_AUDIO_URL, type FardhuPrayerKey } from "@/data/adzan-data";
import {
  activateAudioChannel,
  registerAudioChannel,
} from "@/lib/audio-coordinator";

export type AdzanStage = "adzan" | "doa";

export interface StartAdzanPayload {
  prayerKey: FardhuPrayerKey | "preview";
  prayerLabel: string;
  cityName: string;
  muadzinName: string;
  audioUrl: string;
  isFajr?: boolean;
  autoDuaAfter?: boolean;
  openOverlay?: boolean;
}

interface AdzanState {
  isPlaying: boolean;
  isOverlayOpen: boolean;
  stage: AdzanStage;
  prayerKey: FardhuPrayerKey | "preview";
  prayerLabel: string;
  cityName: string;
  muadzinName: string;
  audioUrl: string;
  isFajr: boolean;
  autoDuaAfter: boolean;
  progress: number;
  duration: number;
  autoplayBlocked: boolean;
  startAdzan: (payload: StartAdzanPayload) => void;
  startDoaAdzan: () => void;
  setIsPlaying: (playing: boolean) => void;
  setOverlayOpen: (open: boolean) => void;
  setProgress: (progress: number, duration: number) => void;
  setAutoplayBlocked: (blocked: boolean) => void;
  stopAdzan: () => void;
}

export const useAdzanStore = create<AdzanState>((set) => ({
  isPlaying: false,
  isOverlayOpen: false,
  stage: "adzan",
  prayerKey: "preview",
  prayerLabel: "",
  cityName: "",
  muadzinName: "",
  audioUrl: "",
  isFajr: false,
  autoDuaAfter: true,
  progress: 0,
  duration: 0,
  autoplayBlocked: false,

  startAdzan: ({
    prayerKey,
    prayerLabel,
    cityName,
    muadzinName,
    audioUrl,
    isFajr = false,
    autoDuaAfter = true,
    openOverlay = true,
  }) => {
    activateAudioChannel("adzan");
    set({
      isPlaying: true,
      isOverlayOpen: openOverlay,
      stage: "adzan",
      prayerKey,
      prayerLabel,
      cityName,
      muadzinName,
      audioUrl,
      isFajr,
      autoDuaAfter,
      progress: 0,
      duration: 0,
      autoplayBlocked: false,
    });
  },

  startDoaAdzan: () => {
    activateAudioChannel("adzan");
    set({
      stage: "doa",
      audioUrl: DOA_ADZAN_AUDIO_URL,
      isPlaying: true,
      progress: 0,
      duration: 0,
      autoplayBlocked: false,
    });
  },

  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setOverlayOpen: (isOverlayOpen) => set({ isOverlayOpen }),
  setProgress: (progress, duration) => set({ progress, duration }),
  setAutoplayBlocked: (autoplayBlocked) => set({ autoplayBlocked }),
  stopAdzan: () =>
    set({
      isPlaying: false,
      isOverlayOpen: false,
      stage: "adzan",
      audioUrl: "",
      progress: 0,
      duration: 0,
      autoplayBlocked: false,
    }),
}));

registerAudioChannel("adzan", () => {
  useAdzanStore.getState().stopAdzan();
});

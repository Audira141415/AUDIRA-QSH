"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AdzanMuadzinId, FardhuPrayerKey } from "@/data/adzan-data";
import type { ReminderSoundMode } from "@/lib/adzan-sound";
import type { PrayerMadhabId, PrayerMethodId } from "@/lib/prayer-calc";
import type { QariId } from "@/types/quran";

export type AppTheme = "parchment" | "sepia" | "dark";
export type ArabicFontFamily = "scheherazade" | "amiri";
export type ReadingMode = "list" | "mushaf";

export const CURRENT_LEGAL_VERSION = "2026-12-15";

export const DEFAULT_PRAYER_ALERTS: Record<FardhuPrayerKey, boolean> = {
  subuh: true,
  dzuhur: true,
  ashar: true,
  maghrib: true,
  isya: true,
};

interface SettingsState {
  theme: AppTheme;
  arabicFontSize: number;
  arabicFontFamily: ArabicFontFamily;
  showLatin: boolean;
  showTranslation: boolean;
  readingMode: ReadingMode;
  qariId: QariId;
  prayerNotificationEnabled: boolean;
  reminderSound: ReminderSoundMode;
  adzanMuadzin: AdzanMuadzinId;
  useFajrAdzan: boolean;
  playDuaAfterAdzan: boolean;
  prayerAlerts: Record<FardhuPrayerKey, boolean>;
  prayerMethod: PrayerMethodId;
  prayerMadhab: PrayerMadhabId;
  hijriOffsetDays: number;
  tajwidEnabled: boolean;
  memorizeMode: boolean;
  legalConsentVersion: string | null;
  legalConsentAcceptedAt: number | null;
  setTheme: (theme: AppTheme) => void;
  setArabicFontSize: (size: number) => void;
  setArabicFontFamily: (family: ArabicFontFamily) => void;
  setShowLatin: (show: boolean) => void;
  setShowTranslation: (show: boolean) => void;
  setReadingMode: (mode: ReadingMode) => void;
  setQariId: (qariId: QariId) => void;
  setPrayerNotificationEnabled: (enabled: boolean) => void;
  setReminderSound: (sound: ReminderSoundMode) => void;
  setAdzanMuadzin: (muadzin: AdzanMuadzinId) => void;
  setUseFajrAdzan: (use: boolean) => void;
  setPlayDuaAfterAdzan: (play: boolean) => void;
  togglePrayerAlert: (key: FardhuPrayerKey) => void;
  setPrayerMethod: (method: PrayerMethodId) => void;
  setPrayerMadhab: (madhab: PrayerMadhabId) => void;
  setHijriOffsetDays: (days: number) => void;
  setTajwidEnabled: (enabled: boolean) => void;
  setMemorizeMode: (enabled: boolean) => void;
  acceptLegalConsent: (version: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: "parchment",
      arabicFontSize: 30,
      arabicFontFamily: "scheherazade",
      showLatin: true,
      showTranslation: true,
      readingMode: "list",
      qariId: "05",
      prayerNotificationEnabled: false,
      reminderSound: "adzan",
      adzanMuadzin: "makkah",
      useFajrAdzan: true,
      playDuaAfterAdzan: true,
      prayerAlerts: { ...DEFAULT_PRAYER_ALERTS },
      prayerMethod: "kemenag",
      prayerMadhab: "shafi",
      hijriOffsetDays: 0,
      tajwidEnabled: true,
      memorizeMode: false,
      legalConsentVersion: null,
      legalConsentAcceptedAt: null,
      setTheme: (theme) => set({ theme }),
      setArabicFontSize: (arabicFontSize) =>
        set({ arabicFontSize: Math.min(44, Math.max(22, arabicFontSize)) }),
      setArabicFontFamily: (arabicFontFamily) => set({ arabicFontFamily }),
      setShowLatin: (showLatin) => set({ showLatin }),
      setShowTranslation: (showTranslation) => set({ showTranslation }),
      setReadingMode: (readingMode) => set({ readingMode }),
      setQariId: (qariId) => set({ qariId }),
      setPrayerNotificationEnabled: (prayerNotificationEnabled) =>
        set({ prayerNotificationEnabled }),
      setReminderSound: (reminderSound) => set({ reminderSound }),
      setAdzanMuadzin: (adzanMuadzin) => set({ adzanMuadzin }),
      setUseFajrAdzan: (useFajrAdzan) => set({ useFajrAdzan }),
      setPlayDuaAfterAdzan: (playDuaAfterAdzan) => set({ playDuaAfterAdzan }),
      togglePrayerAlert: (key) =>
        set((state) => {
          const merged = { ...DEFAULT_PRAYER_ALERTS, ...state.prayerAlerts };
          return {
            prayerAlerts: {
              ...merged,
              [key]: !merged[key],
            },
          };
        }),
      setPrayerMethod: (prayerMethod) => set({ prayerMethod }),
      setPrayerMadhab: (prayerMadhab) => set({ prayerMadhab }),
      setHijriOffsetDays: (days) =>
        set({ hijriOffsetDays: Math.max(-2, Math.min(2, Math.trunc(days))) }),
      setTajwidEnabled: (tajwidEnabled) => set({ tajwidEnabled }),
      setMemorizeMode: (memorizeMode) => set({ memorizeMode }),
      acceptLegalConsent: (version) =>
        set({
          legalConsentVersion: version,
          legalConsentAcceptedAt: Date.now(),
        }),
    }),
    {
      name: "audira-qsh-settings",
    }
  )
);

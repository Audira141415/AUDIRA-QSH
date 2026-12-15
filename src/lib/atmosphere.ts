import type { DailyPrayerSchedule } from "@/lib/prayer-calc";

export type PrayerAtmosphereId = "fajr" | "day" | "sunset" | "night";

export interface PrayerAtmosphere {
  id: PrayerAtmosphereId;
  label: string;
  heroGradient: string;
  modalGradient: string;
  glowClass: string;
  showStars: boolean;
}

const ATMOSPHERES: Record<PrayerAtmosphereId, PrayerAtmosphere> = {
  fajr: {
    id: "fajr",
    label: "Suasana Fajar · Subuh Penuh Berkah",
    heroGradient: "from-[#123d46] via-[#1b5e4b] to-[#2d6253]",
    modalGradient: "from-[#0a232b] via-[#10332b] to-[#081915]",
    glowClass: "bg-amber-300/15",
    showStars: true,
  },
  day: {
    id: "day",
    label: "Suasana Siang · Terang Zamrud",
    heroGradient: "from-[#1b5e4b] via-[#165242] to-[#0f3d31]",
    modalGradient: "from-[#0b251d] via-[#0e2d23] to-[#081914]",
    glowClass: "bg-emerald-400/15",
    showStars: false,
  },
  sunset: {
    id: "sunset",
    label: "Suasana Senja · Sore Penuh Syukur",
    heroGradient: "from-[#1f4e45] via-[#2c4a3e] to-[#5a4124]",
    modalGradient: "from-[#162724] via-[#1b2c25] to-[#261b10]",
    glowClass: "bg-amber-400/20",
    showStars: false,
  },
  night: {
    id: "night",
    label: "Suasana Malam · Tenang & Syahdu",
    heroGradient: "from-[#0b2228] via-[#0e3028] to-[#081914]",
    modalGradient: "from-[#061318] via-[#091f1a] to-[#040d0a]",
    glowClass: "bg-teal-300/15",
    showStars: true,
  },
};

export function getPrayerAtmosphere(
  schedule: DailyPrayerSchedule,
  now: Date
): PrayerAtmosphere {
  const t = now.getTime();
  if (t >= schedule.subuh.getTime() && t < schedule.terbit.getTime()) {
    return ATMOSPHERES.fajr;
  }
  if (t >= schedule.terbit.getTime() && t < schedule.ashar.getTime()) {
    return ATMOSPHERES.day;
  }
  if (t >= schedule.ashar.getTime() && t < schedule.isya.getTime()) {
    return ATMOSPHERES.sunset;
  }
  return ATMOSPHERES.night;
}

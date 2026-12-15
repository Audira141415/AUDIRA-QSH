"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { IndonesiaCity } from "@/data/indonesia-cities";

export type IndonesiaTimezone =
  | "Asia/Jakarta"
  | "Asia/Makassar"
  | "Asia/Jayapura";

function inferTimezoneFromLng(lng: number): IndonesiaTimezone {
  if (lng < 115) return "Asia/Jakarta";
  if (lng < 126) return "Asia/Makassar";
  return "Asia/Jayapura";
}

function resolveGpsTimezone(lng: number): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && tz.trim().length > 0) {
      return tz;
    }
  } catch {
    // Fallback to longitude-based Indonesian zone
  }
  return inferTimezoneFromLng(lng);
}

interface LocationState {
  cityId: string;
  cityName: string;
  province: string;
  lat: number;
  lng: number;
  tz: string;
  isAutoGps: boolean;
  setCity: (city: IndonesiaCity) => void;
  setGpsLocation: (lat: number, lng: number, label?: string) => void;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      cityId: "jakarta",
      cityName: "Jakarta Pusat",
      province: "DKI Jakarta",
      lat: -6.1754,
      lng: 106.8272,
      tz: "Asia/Jakarta",
      isAutoGps: false,
      setCity: (city) =>
        set({
          cityId: city.id,
          cityName: city.name,
          province: city.province,
          lat: city.lat,
          lng: city.lng,
          tz: city.tz,
          isAutoGps: false,
        }),
      setGpsLocation: (lat, lng, label) =>
        set({
          cityId: "gps",
          cityName: label || "Lokasi GPS Anda",
          province: `${lat.toFixed(3)}, ${lng.toFixed(3)}`,
          lat,
          lng,
          tz: resolveGpsTimezone(lng),
          isAutoGps: true,
        }),
    }),
    {
      name: "audira-qsh-location",
    }
  )
);

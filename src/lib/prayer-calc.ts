import {
  CalculationMethod,
  Coordinates,
  Madhab,
  PrayerTimes,
  Qibla,
} from "adhan";

export type PrayerKey =
  | "imsak"
  | "subuh"
  | "terbit"
  | "dhuha"
  | "dzuhur"
  | "ashar"
  | "maghrib"
  | "isya";

export type PrayerMethodId =
  | "kemenag"
  | "muhammadiyah"
  | "mwl"
  | "isna"
  | "umm_al_qura"
  | "egypt";

export type PrayerMadhabId = "shafi" | "hanafi";

export interface PrayerCalcOptions {
  method?: PrayerMethodId;
  madhab?: PrayerMadhabId;
}

export const PRAYER_METHOD_OPTIONS: Array<{
  id: PrayerMethodId;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    id: "kemenag",
    label: "Kemenag RI (Standar Indonesia)",
    shortLabel: "Kemenag RI",
    description: "Subuh 20°, Isya 18°, Ikhtiyat +2 menit",
  },
  {
    id: "muhammadiyah",
    label: "Muhammadiyah (Hisab Wujudul Hilal)",
    shortLabel: "Muhammadiyah",
    description: "Subuh 18°, Isya 18°, Ikhtiyat +2 menit",
  },
  {
    id: "mwl",
    label: "Muslim World League (MWL)",
    shortLabel: "MWL",
    description: "Subuh 18°, Isya 17° (Internasional)",
  },
  {
    id: "umm_al_qura",
    label: "Umm al-Qura (Makkah)",
    shortLabel: "Umm al-Qura",
    description: "Subuh 18.5°, Isya 90 menit pasca Maghrib",
  },
  {
    id: "isna",
    label: "ISNA (Amerika Utara)",
    shortLabel: "ISNA",
    description: "Subuh 15°, Isya 15°",
  },
  {
    id: "egypt",
    label: "Egyptian General Authority",
    shortLabel: "Mesir",
    description: "Subuh 19.5°, Isya 17.5°",
  },
];

export interface DailyPrayerSchedule {
  date: Date;
  imsak: Date;
  subuh: Date;
  terbit: Date;
  dhuha: Date;
  dzuhur: Date;
  ashar: Date;
  maghrib: Date;
  isya: Date;
}

export interface PrayerRow {
  key: PrayerKey;
  label: string;
  time: Date;
  isFardhu: boolean;
}

export interface NextPrayerInfo {
  key: PrayerKey;
  label: string;
  time: Date;
  remainingMs: number;
  formattedCountdown: string;
  isTomorrow: boolean;
}

export interface QiblaInfo {
  bearing: number;
  cardinal: string;
  distanceKm: number;
}

export interface HijriInfo {
  formatted: string;
  day: number;
  monthName: string;
  year: string;
  sunnahBadges: string[];
}

const KAABAH_LAT = 21.422487;
const KAABAH_LNG = 39.826206;

export function createKemenagParams() {
  const params = CalculationMethod.Singapore();
  params.fajrAngle = 20;
  params.ishaAngle = 18;
  params.madhab = Madhab.Shafi;
  // Ikhtiyat standar Kemenag RI (+2 menit, terbit -2 menit)
  params.adjustments = {
    fajr: 2,
    sunrise: -2,
    dhuhr: 2,
    asr: 2,
    maghrib: 2,
    isha: 2,
  };
  return params;
}

export function createPrayerParams(options?: PrayerCalcOptions) {
  const method = options?.method ?? "kemenag";
  const madhab = options?.madhab ?? "shafi";

  let params;
  switch (method) {
    case "muhammadiyah":
      params = CalculationMethod.Singapore();
      params.fajrAngle = 18;
      params.ishaAngle = 18;
      params.adjustments = {
        fajr: 2,
        sunrise: -2,
        dhuhr: 2,
        asr: 2,
        maghrib: 2,
        isha: 2,
      };
      break;
    case "mwl":
      params = CalculationMethod.MuslimWorldLeague();
      break;
    case "isna":
      params = CalculationMethod.NorthAmerica();
      break;
    case "umm_al_qura":
      params = CalculationMethod.UmmAlQura();
      break;
    case "egypt":
      params = CalculationMethod.Egyptian();
      break;
    case "kemenag":
    default:
      params = createKemenagParams();
      break;
  }

  params.madhab = madhab === "hanafi" ? Madhab.Hanafi : Madhab.Shafi;
  return params;
}

export function getDateInTimeZone(
  date: Date = new Date(),
  timeZone?: string
): Date {
  if (!timeZone) return date;
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
    }).formatToParts(date);
    const y = Number.parseInt(parts.find((p) => p.type === "year")?.value ?? "", 10);
    const m = Number.parseInt(parts.find((p) => p.type === "month")?.value ?? "", 10);
    const d = Number.parseInt(parts.find((p) => p.type === "day")?.value ?? "", 10);
    if (Number.isFinite(y) && Number.isFinite(m) && Number.isFinite(d)) {
      return new Date(y, m - 1, d, 12, 0, 0);
    }
  } catch {
    // Fallback to device date
  }
  return date;
}

export function calculateDailySchedule(
  lat: number,
  lng: number,
  date: Date = new Date(),
  timeZone?: string,
  options?: PrayerCalcOptions
): DailyPrayerSchedule {
  const safeLat = Number.isFinite(lat) ? lat : -6.1754;
  const safeLng = Number.isFinite(lng) ? lng : 106.8272;
  const targetDate = getDateInTimeZone(date, timeZone);
  const coordinates = new Coordinates(safeLat, safeLng);
  const params = createPrayerParams(options);
  const times = new PrayerTimes(coordinates, targetDate, params);

  const imsak = new Date(times.fajr.getTime() - 10 * 60 * 1000);
  const dhuha = new Date(times.sunrise.getTime() + 20 * 60 * 1000);

  return {
    date: targetDate,
    imsak,
    subuh: times.fajr,
    terbit: times.sunrise,
    dhuha,
    dzuhur: times.dhuhr,
    ashar: times.asr,
    maghrib: times.maghrib,
    isya: times.isha,
  };
}

export function scheduleToRows(schedule: DailyPrayerSchedule): PrayerRow[] {
  return [
    { key: "imsak", label: "Imsak", time: schedule.imsak, isFardhu: false },
    { key: "subuh", label: "Subuh", time: schedule.subuh, isFardhu: true },
    { key: "terbit", label: "Terbit", time: schedule.terbit, isFardhu: false },
    { key: "dhuha", label: "Dhuha", time: schedule.dhuha, isFardhu: false },
    { key: "dzuhur", label: "Dzuhur", time: schedule.dzuhur, isFardhu: true },
    { key: "ashar", label: "Ashar", time: schedule.ashar, isFardhu: true },
    { key: "maghrib", label: "Maghrib", time: schedule.maghrib, isFardhu: true },
    { key: "isya", label: "Isya", time: schedule.isya, isFardhu: true },
  ];
}

export function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

export function getNextPrayer(
  lat: number,
  lng: number,
  now: Date = new Date(),
  timeZone?: string,
  options?: PrayerCalcOptions
): NextPrayerInfo {
  const today = calculateDailySchedule(lat, lng, now, timeZone, options);
  const candidates: Array<{ key: PrayerKey; label: string; time: Date }> = [
    { key: "subuh", label: "Subuh", time: today.subuh },
    { key: "terbit", label: "Terbit", time: today.terbit },
    { key: "dzuhur", label: "Dzuhur", time: today.dzuhur },
    { key: "ashar", label: "Ashar", time: today.ashar },
    { key: "maghrib", label: "Maghrib", time: today.maghrib },
    { key: "isya", label: "Isya", time: today.isya },
  ];

  for (const item of candidates) {
    const diff = item.time.getTime() - now.getTime();
    if (diff > 0) {
      return {
        key: item.key,
        label: item.label,
        time: item.time,
        remainingMs: diff,
        formattedCountdown: formatCountdown(diff),
        isTomorrow: false,
      };
    }
  }

  const baseCityDate = getDateInTimeZone(now, timeZone);
  const tomorrowDate = new Date(
    baseCityDate.getFullYear(),
    baseCityDate.getMonth(),
    baseCityDate.getDate() + 1,
    12,
    0,
    0
  );
  const tomorrow = calculateDailySchedule(lat, lng, tomorrowDate, undefined, options);
  const diff = tomorrow.subuh.getTime() - now.getTime();

  return {
    key: "subuh",
    label: "Subuh",
    time: tomorrow.subuh,
    remainingMs: diff,
    formattedCountdown: formatCountdown(diff),
    isTomorrow: true,
  };
}

export function getMonthlyPrayerTimes(
  lat: number,
  lng: number,
  year: number,
  monthZeroBased: number,
  options?: PrayerCalcOptions
): DailyPrayerSchedule[] {
  const daysInMonth = new Date(year, monthZeroBased + 1, 0).getDate();
  const list: DailyPrayerSchedule[] = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, monthZeroBased, day, 12, 0, 0);
    list.push(calculateDailySchedule(lat, lng, date, undefined, options));
  }
  return list;
}

export function getTzLabel(tz?: string): string {
  if (!tz || tz === "Asia/Jakarta") return "WIB";
  if (tz === "Asia/Makassar") return "WITA";
  if (tz === "Asia/Jayapura") return "WIT";
  try {
    const parts = new Intl.DateTimeFormat("id-ID", {
      timeZone: tz,
      timeZoneName: "short",
    }).formatToParts(new Date());
    const name = parts.find((p) => p.type === "timeZoneName")?.value;
    if (name) return name;
  } catch {
    // Fallback
  }
  return tz;
}

export function formatPrayerTime(date: Date, timeZone?: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      hourCycle: "h23",
      ...(timeZone ? { timeZone } : {}),
    })
      .format(date)
      .replace(".", ":");
  } catch {
    const h = String(date.getHours()).padStart(2, "0");
    const m = String(date.getMinutes()).padStart(2, "0");
    return `${h}:${m}`;
  }
}

export function getQiblaInfo(lat: number, lng: number): QiblaInfo {
  const coordinates = new Coordinates(lat, lng);
  const bearing = Qibla(coordinates);

  const directions = [
    "Utara",
    "Timur Laut",
    "Timur",
    "Tenggara",
    "Selatan",
    "Barat Daya",
    "Barat",
    "Barat Laut",
  ];
  const normalizedBearing = ((bearing % 360) + 360) % 360;
  const idx = Math.round(normalizedBearing / 45) % 8;

  // Haversine distance to Ka'bah
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(KAABAH_LAT - lat);
  const dLng = toRad(KAABAH_LNG - lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat)) * Math.cos(toRad(KAABAH_LAT)) * Math.sin(dLng / 2) ** 2;
  const distanceKm = Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));

  return {
    bearing: Number(bearing.toFixed(1)),
    cardinal: directions[idx],
    distanceKm,
  };
}

const HIJRI_MONTHS_ID = [
  "Muharram",
  "Safar",
  "Rabiul Awal",
  "Rabiul Akhir",
  "Jumadil Awal",
  "Jumadil Akhir",
  "Rajab",
  "Sya'ban",
  "Ramadhan",
  "Syawal",
  "Dzulkaidah",
  "Dzulhijjah",
] as const;

export function getHijriDate(
  date: Date = new Date(),
  hijriOffsetDays = 0
): HijriInfo {
  const clampedOffset = Math.max(-2, Math.min(2, Math.trunc(hijriOffsetDays)));
  const shiftedDate =
    clampedOffset === 0
      ? date
      : new Date(date.getTime() + clampedOffset * 86_400_000);

  let day = 1;
  let monthNum = 0;
  let monthName = "";
  let year = "";
  let formatted = "";

  const locales = [
    "en-u-ca-islamic-umalqura-nu-latn",
    "en-u-ca-islamic-civil-nu-latn",
  ];

  for (const locale of locales) {
    try {
      const formatter = new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "numeric",
        year: "numeric",
      });
      const parts = formatter.formatToParts(shiftedDate);
      const dPart = parts.find((p) => p.type === "day")?.value ?? "";
      const mPart = parts.find((p) => p.type === "month")?.value ?? "";
      const yPart = parts.find((p) => p.type === "year")?.value ?? "";
      const parsedDay = Number.parseInt(dPart.replace(/\D/g, ""), 10);
      const parsedMonth = Number.parseInt(mPart.replace(/\D/g, ""), 10);
      const parsedYear = yPart.replace(/\D/g, "");
      if (parsedMonth >= 1 && parsedMonth <= 12 && parsedYear) {
        day = parsedDay >= 1 && parsedDay <= 30 ? parsedDay : 1;
        monthNum = parsedMonth;
        monthName = HIJRI_MONTHS_ID[parsedMonth - 1];
        year = parsedYear;
        formatted = `${day} ${monthName} ${year} H`;
        break;
      }
    } catch {
      // Try next calendar locale
    }
  }

  if (!formatted) {
    formatted = shiftedDate.toLocaleDateString("id-ID");
  }

  const sunnahBadges: string[] = [];
  const weekday = date.getDay();
  if (weekday === 1) sunnahBadges.push("Puasa Sunnah Senin");
  if (weekday === 4) sunnahBadges.push("Puasa Sunnah Kamis");
  if (day >= 13 && day <= 15) sunnahBadges.push("Ayyamul Bidh");
  if (
    monthNum === 9 ||
    monthName.toLowerCase().includes("ramadan") ||
    monthName.toLowerCase().includes("ramadhan")
  ) {
    sunnahBadges.push("Bulan Ramadhan");
  }

  return {
    formatted,
    day,
    monthName,
    year,
    sunnahBadges,
  };
}

export function formatGregorianDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

import Dexie, { type Table } from "dexie";
import type { DoaItem } from "@/types/doa";
import type { SurahDetail, SurahSummary, SurahTafsir } from "@/types/quran";

export interface CachedSurahDetail {
  nomor: number;
  data: SurahDetail;
  cachedAt: number;
}

export interface CachedTafsirDetail {
  nomor: number;
  data: SurahTafsir;
  cachedAt: number;
}

export type BookmarkFolder = "Favorit" | "Hafalan" | "Doa Qur'an" | "Tadabbur";

export interface BookmarkRecord {
  id: string; // e.g. "2:255"
  surahNomor: number;
  surahNama: string;
  ayahNomor: number;
  teksArab: string;
  teksIndonesia: string;
  folder: BookmarkFolder;
  note: string;
  createdAt: number;
}

export interface LastReadRecord {
  id: "current";
  surahNomor: number;
  surahNama: string;
  ayahNomor: number;
  updatedAt: number;
}

export interface DhikrProgressRecord {
  id: string; // e.g. "2026-12-09:pagi-1"
  date: string;
  itemId: string;
  count: number;
  completed: boolean;
}

export interface TasbihLogRecord {
  id: string; // YYYY-MM-DD
  totalCount: number;
  updatedAt: number;
}

export interface KhatamConfigRecord {
  id: "default";
  targetDays: number;
  startDate: string; // YYYY-MM-DD
  completedJuz: number[];
  updatedAt: number;
}

export interface IbadahLogRecord {
  id: string; // YYYY-MM-DD
  subuh: boolean;
  dzuhur: boolean;
  ashar: boolean;
  maghrib: boolean;
  isya: boolean;
  dhuha: boolean;
  tahajud: boolean;
  tilawah: boolean;
  dzikirPagi: boolean;
  dzikirPetang: boolean;
  updatedAt: number;
}

export interface ReadingStreakRecord {
  id: string; // YYYY-MM-DD
  ayahsMarked: number;
  updatedAt: number;
}

export interface FavoriteDoaRecord {
  id: number;
  nama: string;
  grup: string;
  createdAt: number;
}

export interface IqroProgressRecord {
  id: string; // e.g. "iqro-1-1"
  volume: number;
  completed: boolean;
  updatedAt: number;
}

class AudiraQshDB extends Dexie {
  surahList!: Table<SurahSummary, number>;
  surahDetails!: Table<CachedSurahDetail, number>;
  tafsirDetails!: Table<CachedTafsirDetail, number>;
  bookmarks!: Table<BookmarkRecord, string>;
  lastRead!: Table<LastReadRecord, string>;
  dhikrProgress!: Table<DhikrProgressRecord, string>;
  tasbihLogs!: Table<TasbihLogRecord, string>;
  khatamConfig!: Table<KhatamConfigRecord, string>;
  ibadahLogs!: Table<IbadahLogRecord, string>;
  readingStreak!: Table<ReadingStreakRecord, string>;
  doaCatalog!: Table<DoaItem, number>;
  favoriteDoas!: Table<FavoriteDoaRecord, number>;
  iqroProgress!: Table<IqroProgressRecord, string>;

  constructor() {
    super("AudiraQshDB");
    this.version(1).stores({
      surahList: "nomor, namaLatin",
      surahDetails: "nomor, cachedAt",
      tafsirDetails: "nomor, cachedAt",
      bookmarks: "id, surahNomor, folder, createdAt",
      lastRead: "id, updatedAt",
      dhikrProgress: "id, date, itemId",
      tasbihLogs: "id, updatedAt",
    });

    this.version(2).stores({
      surahList: "nomor, namaLatin",
      surahDetails: "nomor, cachedAt",
      tafsirDetails: "nomor, cachedAt",
      bookmarks: "id, surahNomor, folder, createdAt",
      lastRead: "id, updatedAt",
      dhikrProgress: "id, date, itemId",
      tasbihLogs: "id, updatedAt",
      khatamConfig: "id, updatedAt",
      ibadahLogs: "id, updatedAt",
      readingStreak: "id, updatedAt",
    });

    this.version(3).stores({
      surahList: "nomor, namaLatin",
      surahDetails: "nomor, cachedAt",
      tafsirDetails: "nomor, cachedAt",
      bookmarks: "id, surahNomor, folder, createdAt",
      lastRead: "id, updatedAt",
      dhikrProgress: "id, date, itemId",
      tasbihLogs: "id, updatedAt",
      khatamConfig: "id, updatedAt",
      ibadahLogs: "id, updatedAt",
      readingStreak: "id, updatedAt",
      doaCatalog: "id, grup, nama",
      favoriteDoas: "id, grup, createdAt",
    });

    this.version(4).stores({
      surahList: "nomor, namaLatin",
      surahDetails: "nomor, cachedAt",
      tafsirDetails: "nomor, cachedAt",
      bookmarks: "id, surahNomor, folder, createdAt",
      lastRead: "id, updatedAt",
      dhikrProgress: "id, date, itemId",
      tasbihLogs: "id, updatedAt",
      khatamConfig: "id, updatedAt",
      ibadahLogs: "id, updatedAt",
      readingStreak: "id, updatedAt",
      doaCatalog: "id, grup, nama",
      favoriteDoas: "id, grup, createdAt",
      iqroProgress: "id, volume, completed, updatedAt",
    });
  }
}

export const db = new AudiraQshDB();

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export async function recordReadingActivity(): Promise<void> {
  const today = getTodayKey();
  try {
    await db.transaction("rw", db.readingStreak, async () => {
      const existing = await db.readingStreak.get(today);
      await db.readingStreak.put({
        id: today,
        ayahsMarked: (existing?.ayahsMarked ?? 0) + 1,
        updatedAt: Date.now(),
      });
    });
  } catch {
    // Ignore DB errors
  }
}

export interface UserBackupPayload {
  app: "AUDIRA-QSH";
  version: 2 | 3 | 4;
  exportedAt: string;
  data: {
    bookmarks: BookmarkRecord[];
    lastRead: LastReadRecord[];
    dhikrProgress: DhikrProgressRecord[];
    tasbihLogs: TasbihLogRecord[];
    khatamConfig: KhatamConfigRecord[];
    ibadahLogs: IbadahLogRecord[];
    readingStreak: ReadingStreakRecord[];
    favoriteDoas?: FavoriteDoaRecord[];
    iqroProgress?: IqroProgressRecord[];
    settingsRaw: string | null;
    locationRaw: string | null;
  };
}

function safeReadLocalStorage(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export async function exportUserBackupJson(): Promise<string> {
  const [
    bookmarks,
    lastRead,
    dhikrProgress,
    tasbihLogs,
    khatamConfig,
    ibadahLogs,
    readingStreak,
    favoriteDoas,
    iqroProgress,
  ] = await Promise.all([
    db.bookmarks.toArray(),
    db.lastRead.toArray(),
    db.dhikrProgress.toArray(),
    db.tasbihLogs.toArray(),
    db.khatamConfig.toArray(),
    db.ibadahLogs.toArray(),
    db.readingStreak.toArray(),
    db.favoriteDoas.toArray(),
    db.iqroProgress.toArray(),
  ]);

  const payload: UserBackupPayload = {
    app: "AUDIRA-QSH",
    version: 4,
    exportedAt: new Date().toISOString(),
    data: {
      bookmarks,
      lastRead,
      dhikrProgress,
      tasbihLogs,
      khatamConfig,
      ibadahLogs,
      readingStreak,
      favoriteDoas,
      iqroProgress,
      settingsRaw: safeReadLocalStorage("audira-qsh-settings"),
      locationRaw: safeReadLocalStorage("audira-qsh-location"),
    },
  };

  return JSON.stringify(payload, null, 2);
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return Boolean(v && typeof v === "object" && !Array.isArray(v));
}

function asString(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}

function asFiniteNumber(v: unknown, fallback = 0): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

const VALID_BOOKMARK_FOLDERS: readonly BookmarkFolder[] = [
  "Favorit",
  "Hafalan",
  "Doa Qur'an",
  "Tadabbur",
];

function asBookmarkFolder(v: unknown): BookmarkFolder {
  return typeof v === "string" &&
    (VALID_BOOKMARK_FOLDERS as readonly string[]).includes(v)
    ? (v as BookmarkFolder)
    : "Favorit";
}

export async function clearAllUserLocalData(): Promise<void> {
  try {
    await db.transaction(
      "rw",
      [
        db.bookmarks,
        db.lastRead,
        db.dhikrProgress,
        db.tasbihLogs,
        db.khatamConfig,
        db.ibadahLogs,
        db.readingStreak,
        db.favoriteDoas,
        db.iqroProgress,
      ],
      async () => {
        await Promise.all([
          db.bookmarks.clear(),
          db.lastRead.clear(),
          db.dhikrProgress.clear(),
          db.tasbihLogs.clear(),
          db.khatamConfig.clear(),
          db.ibadahLogs.clear(),
          db.readingStreak.clear(),
          db.favoriteDoas.clear(),
          db.iqroProgress.clear(),
        ]);
      }
    );
  } catch {
    // Ignore DB clear failures
  }
}

export async function importUserBackupJson(
  rawJson: string,
  options?: { mode?: "merge" | "replace" }
): Promise<{
  bookmarksRestored: number;
}> {
  let parsed: Partial<UserBackupPayload>;
  try {
    parsed = JSON.parse(rawJson) as Partial<UserBackupPayload>;
  } catch {
    throw new Error("File JSON tidak valid atau rusak.");
  }

  if (parsed?.app !== "AUDIRA-QSH" || !isPlainObject(parsed.data)) {
    throw new Error("Format file backup AUDIRA QSH tidak valid.");
  }

  const d = parsed.data as Record<string, unknown>;

  const bookmarks: BookmarkRecord[] = Array.isArray(d.bookmarks)
    ? d.bookmarks
        .filter((item): item is Record<string, unknown> => isPlainObject(item) && typeof item.id === "string" && item.id.length > 0)
        .map((item) => ({
          id: asString(item.id),
          surahNomor: Math.max(1, Math.min(114, Math.trunc(asFiniteNumber(item.surahNomor, 1)))),
          surahNama: asString(item.surahNama, "Surah"),
          ayahNomor: Math.max(1, Math.trunc(asFiniteNumber(item.ayahNomor, 1))),
          teksArab: asString(item.teksArab),
          teksIndonesia: asString(item.teksIndonesia),
          note: asString(item.note),
          folder: asBookmarkFolder(item.folder),
          createdAt: asFiniteNumber(item.createdAt, Date.now()),
        }))
    : [];

  const lastRead: LastReadRecord[] = Array.isArray(d.lastRead)
    ? d.lastRead
        .filter((item): item is Record<string, unknown> => isPlainObject(item) && item.id === "current")
        .map((item) => ({
          id: "current" as const,
          surahNomor: Math.max(1, Math.min(114, Math.trunc(asFiniteNumber(item.surahNomor, 1)))),
          surahNama: asString(item.surahNama, "Al-Fatihah"),
          ayahNomor: Math.max(1, Math.trunc(asFiniteNumber(item.ayahNomor, 1))),
          updatedAt: asFiniteNumber(item.updatedAt, Date.now()),
        }))
    : [];

  const dhikrProgress: DhikrProgressRecord[] = Array.isArray(d.dhikrProgress)
    ? d.dhikrProgress
        .filter((item): item is Record<string, unknown> => isPlainObject(item) && typeof item.id === "string" && item.id.length > 0)
        .map((item) => ({
          id: asString(item.id),
          date: asString(item.date, getTodayKey()),
          itemId: asString(item.itemId),
          count: Math.max(0, Math.trunc(asFiniteNumber(item.count, 0))),
          completed: Boolean(item.completed),
        }))
    : [];

  const tasbihLogs: TasbihLogRecord[] = Array.isArray(d.tasbihLogs)
    ? d.tasbihLogs
        .filter((item): item is Record<string, unknown> => isPlainObject(item) && typeof item.id === "string" && item.id.length > 0)
        .map((item) => ({
          id: asString(item.id),
          totalCount: Math.max(0, Math.trunc(asFiniteNumber(item.totalCount, 0))),
          updatedAt: asFiniteNumber(item.updatedAt, Date.now()),
        }))
    : [];

  const khatamConfig: KhatamConfigRecord[] = Array.isArray(d.khatamConfig)
    ? d.khatamConfig
        .filter((item): item is Record<string, unknown> => isPlainObject(item) && item.id === "default")
        .map((item) => ({
          id: "default" as const,
          targetDays: Math.max(1, Math.min(3650, Math.trunc(asFiniteNumber(item.targetDays, 30)))),
          startDate: asString(item.startDate, getTodayKey()),
          completedJuz: Array.isArray(item.completedJuz)
            ? item.completedJuz.filter(
                (j): j is number =>
                  typeof j === "number" && Number.isInteger(j) && j >= 1 && j <= 30
              )
            : [],
          updatedAt: asFiniteNumber(item.updatedAt, Date.now()),
        }))
    : [];

  const ibadahLogs: IbadahLogRecord[] = Array.isArray(d.ibadahLogs)
    ? d.ibadahLogs
        .filter((item): item is Record<string, unknown> => isPlainObject(item) && typeof item.id === "string" && item.id.length > 0)
        .map((item) => ({
          id: asString(item.id),
          subuh: Boolean(item.subuh),
          dzuhur: Boolean(item.dzuhur),
          ashar: Boolean(item.ashar),
          maghrib: Boolean(item.maghrib),
          isya: Boolean(item.isya),
          dhuha: Boolean(item.dhuha),
          tahajud: Boolean(item.tahajud),
          tilawah: Boolean(item.tilawah),
          dzikirPagi: Boolean(item.dzikirPagi),
          dzikirPetang: Boolean(item.dzikirPetang),
          updatedAt: asFiniteNumber(item.updatedAt, Date.now()),
        }))
    : [];

  const readingStreak: ReadingStreakRecord[] = Array.isArray(d.readingStreak)
    ? d.readingStreak
        .filter((item): item is Record<string, unknown> => isPlainObject(item) && typeof item.id === "string" && item.id.length > 0)
        .map((item) => ({
          id: asString(item.id),
          ayahsMarked: Math.max(0, Math.trunc(asFiniteNumber(item.ayahsMarked, 0))),
          updatedAt: asFiniteNumber(item.updatedAt, Date.now()),
        }))
    : [];

  const favoriteDoas: FavoriteDoaRecord[] = Array.isArray(d.favoriteDoas)
    ? d.favoriteDoas
        .filter((item): item is Record<string, unknown> => isPlainObject(item) && typeof item.id === "number" && Number.isFinite(item.id))
        .map((item) => ({
          id: Math.trunc(item.id as number),
          nama: asString(item.nama, "Doa"),
          grup: asString(item.grup, "Umum"),
          createdAt: asFiniteNumber(item.createdAt, Date.now()),
        }))
    : [];

  const iqroProgress: IqroProgressRecord[] = Array.isArray(d.iqroProgress)
    ? d.iqroProgress
        .filter((item): item is Record<string, unknown> => isPlainObject(item) && typeof item.id === "string" && item.id.length > 0)
        .map((item) => ({
          id: asString(item.id),
          volume: Math.max(1, Math.min(6, Math.trunc(asFiniteNumber(item.volume, 1)))),
          completed: Boolean(item.completed),
          updatedAt: asFiniteNumber(item.updatedAt, Date.now()),
        }))
    : [];

  await db.transaction(
    "rw",
    [
      db.bookmarks,
      db.lastRead,
      db.dhikrProgress,
      db.tasbihLogs,
      db.khatamConfig,
      db.ibadahLogs,
      db.readingStreak,
      db.favoriteDoas,
      db.iqroProgress,
    ],
    async () => {
      if (options?.mode === "replace") {
        await Promise.all([
          db.bookmarks.clear(),
          db.lastRead.clear(),
          db.dhikrProgress.clear(),
          db.tasbihLogs.clear(),
          db.khatamConfig.clear(),
          db.ibadahLogs.clear(),
          db.readingStreak.clear(),
          db.favoriteDoas.clear(),
          db.iqroProgress.clear(),
        ]);
      }
      if (bookmarks.length > 0) await db.bookmarks.bulkPut(bookmarks);
      if (lastRead.length > 0) await db.lastRead.bulkPut(lastRead);
      if (dhikrProgress.length > 0) await db.dhikrProgress.bulkPut(dhikrProgress);
      if (tasbihLogs.length > 0) await db.tasbihLogs.bulkPut(tasbihLogs);
      if (khatamConfig.length > 0) await db.khatamConfig.bulkPut(khatamConfig);
      if (ibadahLogs.length > 0) await db.ibadahLogs.bulkPut(ibadahLogs);
      if (readingStreak.length > 0) await db.readingStreak.bulkPut(readingStreak);
      if (favoriteDoas.length > 0) await db.favoriteDoas.bulkPut(favoriteDoas);
      if (iqroProgress.length > 0) await db.iqroProgress.bulkPut(iqroProgress);
    }
  );

  if (typeof window !== "undefined") {
    if (typeof d.settingsRaw === "string") {
      try {
        const parsedSettings = JSON.parse(d.settingsRaw) as { state?: unknown };
        if (parsedSettings && isPlainObject(parsedSettings.state)) {
          const st = parsedSettings.state;
          const validTheme =
            st.theme === "parchment" || st.theme === "sepia" || st.theme === "dark";
          if (!st.theme || validTheme) {
            localStorage.setItem("audira-qsh-settings", d.settingsRaw);
          }
        }
      } catch {
        // Ignore malformed settings payload
      }
    }
    if (typeof d.locationRaw === "string") {
      try {
        const parsedLoc = JSON.parse(d.locationRaw) as { state?: unknown };
        if (parsedLoc && isPlainObject(parsedLoc.state)) {
          const st = parsedLoc.state;
          const lat = st.lat;
          const lng = st.lng;
          if (
            typeof lat === "number" &&
            Number.isFinite(lat) &&
            lat >= -90 &&
            lat <= 90 &&
            typeof lng === "number" &&
            Number.isFinite(lng) &&
            lng >= -180 &&
            lng <= 180
          ) {
            localStorage.setItem("audira-qsh-location", d.locationRaw);
          }
        }
      } catch {
        // Ignore malformed location payload
      }
    }
  }

  return {
    bookmarksRestored: bookmarks.length,
  };
}

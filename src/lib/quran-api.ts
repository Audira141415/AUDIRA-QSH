import { db } from "@/lib/db";
import { isStaticMobileBuild } from "@/lib/native-bridge";
import type {
  EQuranResponse,
  SurahDetail,
  SurahSummary,
  SurahTafsir,
} from "@/types/quran";

export interface VerseSearchMatch {
  surahNomor: number;
  surahNama: string;
  ayahNomor: number;
  teksIndonesia: string;
}

interface AlQuranCloudSearchResponse {
  code: number;
  status: string;
  data?: {
    count: number;
    matches: Array<{
      number: number;
      text: string;
      numberInSurah: number;
      surah: {
        number: number;
        name: string;
        englishName: string;
      };
    }>;
  };
}

async function fetchWithTimeout(
  url: string,
  timeoutMs = 12_000,
  externalSignal?: AbortSignal
): Promise<Response> {
  const controller = new AbortController();
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }
}

async function fetchDualEndpoint(
  localPath: string,
  upstreamUrl: string,
  externalSignal?: AbortSignal
): Promise<Response> {
  if (isStaticMobileBuild()) {
    return fetchWithTimeout(upstreamUrl, 12_000, externalSignal);
  }
  try {
    const res = await fetchWithTimeout(localPath, 12_000, externalSignal);
    if (res.ok || res.status !== 404) {
      return res;
    }
  } catch (err) {
    if (externalSignal?.aborted) throw err;
    // Fallback to direct CORS-enabled upstream if local proxy is unavailable
  }
  return fetchWithTimeout(upstreamUrl, 12_000, externalSignal);
}

export async function getSurahList(): Promise<SurahSummary[]> {
  try {
    const cached = await db.surahList.orderBy("nomor").toArray();
    if (cached.length === 114) {
      return cached;
    }
  } catch {
    // Ignore IndexedDB unavailability and fall back to network
  }

  const res = await fetchDualEndpoint(
    "/api/quran/surah",
    "https://equran.id/api/v2/surat"
  );
  if (!res.ok) {
    throw new Error("Tidak dapat memuat daftar surah. Periksa koneksi internet Anda.");
  }

  const payload = (await res.json()) as EQuranResponse<SurahSummary[]>;
  if (!payload?.data?.length) {
    throw new Error("Data surah kosong dari server.");
  }

  try {
    await db.surahList.bulkPut(payload.data);
  } catch {
    // Ignore cache write errors
  }

  return payload.data;
}

export async function getSurahDetail(
  nomor: number,
  signal?: AbortSignal
): Promise<SurahDetail> {
  try {
    const cached = await db.surahDetails.get(nomor);
    if (cached?.data?.ayat?.length) {
      return cached.data;
    }
  } catch {
    // Fallback to network
  }

  const res = await fetchDualEndpoint(
    `/api/quran/surah/${nomor}`,
    `https://equran.id/api/v2/surat/${nomor}`,
    signal
  );
  if (!res.ok) {
    throw new Error(`Tidak dapat memuat Surah ${nomor}.`);
  }

  const payload = (await res.json()) as EQuranResponse<SurahDetail>;
  if (!payload?.data?.ayat?.length) {
    throw new Error(`Data Surah ${nomor} tidak valid.`);
  }

  try {
    await db.surahDetails.put({
      nomor,
      data: payload.data,
      cachedAt: Date.now(),
    });
  } catch {
    // Ignore cache write errors
  }

  return payload.data;
}

export async function getSurahTafsir(
  nomor: number,
  signal?: AbortSignal
): Promise<SurahTafsir> {
  try {
    const cached = await db.tafsirDetails.get(nomor);
    if (cached?.data?.tafsir?.length) {
      return cached.data;
    }
  } catch {
    // Fallback to network
  }

  const res = await fetchDualEndpoint(
    `/api/quran/tafsir/${nomor}`,
    `https://equran.id/api/v2/tafsir/${nomor}`,
    signal
  );
  if (!res.ok) {
    throw new Error(`Tidak dapat memuat Tafsir Surah ${nomor}.`);
  }

  const payload = (await res.json()) as EQuranResponse<SurahTafsir>;
  if (!payload?.data?.tafsir?.length) {
    throw new Error(`Data Tafsir Surah ${nomor} tidak tersedia.`);
  }

  try {
    await db.tafsirDetails.put({
      nomor,
      data: payload.data,
      cachedAt: Date.now(),
    });
  } catch {
    // Ignore cache write errors
  }

  return payload.data;
}

export function stripArabicDiacritics(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه");
}

export async function searchLocalCachedVerses(
  query: string
): Promise<VerseSearchMatch[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const lower = trimmed.toLowerCase();
  const normalizedArabicQuery = stripArabicDiacritics(trimmed);
  const isArabicQuery = /[\u0600-\u06FF]/.test(trimmed);

  try {
    const cachedSurahs = await db.surahDetails.toArray();
    const matches: VerseSearchMatch[] = [];
    for (const item of cachedSurahs) {
      for (const a of item.data.ayat) {
        const hit = isArabicQuery
          ? stripArabicDiacritics(a.teksArab).includes(normalizedArabicQuery)
          : a.teksIndonesia.toLowerCase().includes(lower) ||
            a.teksLatin.toLowerCase().includes(lower);
        if (hit) {
          matches.push({
            surahNomor: item.nomor,
            surahNama: item.data.namaLatin,
            ayahNomor: a.nomorAyat,
            teksIndonesia: a.teksIndonesia,
          });
          if (matches.length >= 40) return matches;
        }
      }
    }
    return matches;
  } catch {
    return [];
  }
}

export async function searchQuranVerses(
  query: string
): Promise<VerseSearchMatch[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  if (!isStaticMobileBuild()) {
    try {
      const localRes = await fetchWithTimeout(
        `/api/quran/search?q=${encodeURIComponent(trimmed)}`
      );
      if (localRes.ok) {
        const data = (await localRes.json()) as {
          matches?: VerseSearchMatch[];
        };
        return data.matches ?? [];
      }
      if (localRes.status !== 404) {
        throw new Error("Server search unavailable");
      }
    } catch {
      // Fall through to direct CORS upstream on network/404 failure
    }
  }

  const upstreamUrl = `https://api.alquran.cloud/v1/search/${encodeURIComponent(
    trimmed
  )}/all/id.indonesian`;
  const res = await fetchWithTimeout(upstreamUrl);
  if (res.status === 404) {
    return [];
  }
  if (!res.ok) {
    throw new Error("Pencarian ayat gagal dimuat.");
  }

  const payload = (await res.json()) as AlQuranCloudSearchResponse;
  const rawMatches = payload.data?.matches ?? [];
  return rawMatches.slice(0, 40).map((m) => ({
    surahNomor: m.surah.number,
    surahNama: m.surah.englishName,
    ayahNomor: m.numberInSurah,
    teksIndonesia: m.text,
  }));
}

export async function getOfflineCachedCount(): Promise<{
  surahs: number;
  tafsirs: number;
}> {
  try {
    const [surahs, tafsirs] = await Promise.all([
      db.surahDetails.count(),
      db.tafsirDetails.count(),
    ]);
    return { surahs, tafsirs };
  } catch {
    return { surahs: 0, tafsirs: 0 };
  }
}

export async function cacheSurahRange(
  numbers: number[],
  onProgress?: (done: number, total: number) => void
): Promise<number> {
  let completed = 0;
  for (const nomor of numbers) {
    await getSurahDetail(nomor);
    completed += 1;
    onProgress?.(completed, numbers.length);
  }
  return completed;
}

export async function clearOfflineQuranCache(): Promise<void> {
  try {
    await Promise.all([
      db.surahDetails.clear(),
      db.tafsirDetails.clear(),
      db.surahList.clear(),
    ]);
  } catch {
    // Ignore DB clear failures
  }
}

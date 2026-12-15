export type QariId = "01" | "02" | "03" | "04" | "05" | "06";

export interface QariInfo {
  id: QariId;
  name: string;
  shortName: string;
}

export const QARI_LIST: QariInfo[] = [
  { id: "05", name: "Misyari Rasyid Al-Afasi", shortName: "Al-Afasi" },
  { id: "03", name: "Abdurrahman As-Sudais", shortName: "As-Sudais" },
  { id: "01", name: "Abdullah Al-Juhany", shortName: "Al-Juhany" },
  { id: "02", name: "Abdul Muhsin Al-Qasim", shortName: "Al-Qasim" },
  { id: "04", name: "Ibrahim Al-Dossari", shortName: "Al-Dossari" },
  { id: "06", name: "Yasser Al-Dosari", shortName: "Y. Al-Dosari" },
];

export const QARI_CDN_FOLDER: Record<QariId, string> = {
  "01": "Abdullah-Al-Juhany",
  "02": "Abdul-Muhsin-Al-Qasim",
  "03": "Abdurrahman-as-Sudais",
  "04": "Ibrahim-Al-Dossari",
  "05": "Misyari-Rasyid-Al-Afasi",
  "06": "Yasser-Al-Dosari",
};

export function getQariAyahAudioUrl(
  qariId: QariId,
  surahNomor: number,
  ayahNomor: number
): string {
  const folder = QARI_CDN_FOLDER[qariId] || QARI_CDN_FOLDER["05"];
  const s = String(surahNomor).padStart(3, "0");
  const a = String(ayahNomor).padStart(3, "0");
  return `https://cdn.equran.id/audio-partial/${folder}/${s}${a}.mp3`;
}

export function getQariFullAudioUrl(qariId: QariId, surahNomor: number): string {
  const folder = QARI_CDN_FOLDER[qariId] || QARI_CDN_FOLDER["05"];
  const s = String(surahNomor).padStart(3, "0");
  return `https://cdn.equran.id/audio-full/${folder}/${s}.mp3`;
}

export interface SurahSummary {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  tempatTurun: string;
  arti: string;
  deskripsi: string;
  audioFull: Record<QariId, string>;
}

export interface Ayah {
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
  audio: Record<QariId, string>;
}

export interface SurahDetail extends SurahSummary {
  ayat: Ayah[];
}

export interface TafsirItem {
  ayat: number;
  teks: string;
}

export interface SurahTafsir {
  nomor: number;
  nama: string;
  namaLatin: string;
  tafsir: TafsirItem[];
}

export interface EQuranResponse<T> {
  code: number;
  message: string;
  data: T;
}

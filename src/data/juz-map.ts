export interface JuzInfo {
  juz: number;
  startSurah: number;
  startAyah: number;
  endSurah: number;
  endAyah: number;
  label: string;
}

export const JUZ_MAP: JuzInfo[] = [
  { juz: 1, startSurah: 1, startAyah: 1, endSurah: 2, endAyah: 141, label: "Al-Fatihah 1 – Al-Baqarah 141" },
  { juz: 2, startSurah: 2, startAyah: 142, endSurah: 2, endAyah: 252, label: "Al-Baqarah 142 – 252" },
  { juz: 3, startSurah: 2, startAyah: 253, endSurah: 3, endAyah: 92, label: "Al-Baqarah 253 – Ali 'Imran 92" },
  { juz: 4, startSurah: 3, startAyah: 93, endSurah: 4, endAyah: 23, label: "Ali 'Imran 93 – An-Nisa' 23" },
  { juz: 5, startSurah: 4, startAyah: 24, endSurah: 4, endAyah: 147, label: "An-Nisa' 24 – 147" },
  { juz: 6, startSurah: 4, startAyah: 148, endSurah: 5, endAyah: 81, label: "An-Nisa' 148 – Al-Ma'idah 81" },
  { juz: 7, startSurah: 5, startAyah: 82, endSurah: 6, endAyah: 110, label: "Al-Ma'idah 82 – Al-An'am 110" },
  { juz: 8, startSurah: 6, startAyah: 111, endSurah: 7, endAyah: 87, label: "Al-An'am 111 – Al-A'raf 87" },
  { juz: 9, startSurah: 7, startAyah: 88, endSurah: 8, endAyah: 40, label: "Al-A'raf 88 – Al-Anfal 40" },
  { juz: 10, startSurah: 8, startAyah: 41, endSurah: 9, endAyah: 92, label: "Al-Anfal 41 – At-Taubah 92" },
  { juz: 11, startSurah: 9, startAyah: 93, endSurah: 11, endAyah: 5, label: "At-Taubah 93 – Hud 5" },
  { juz: 12, startSurah: 11, startAyah: 6, endSurah: 12, endAyah: 52, label: "Hud 6 – Yusuf 52" },
  { juz: 13, startSurah: 12, startAyah: 53, endSurah: 14, endAyah: 52, label: "Yusuf 53 – Ibrahim 52" },
  { juz: 14, startSurah: 15, startAyah: 1, endSurah: 16, endAyah: 128, label: "Al-Hijr 1 – An-Nahl 128" },
  { juz: 15, startSurah: 17, startAyah: 1, endSurah: 18, endAyah: 74, label: "Al-Isra' 1 – Al-Kahf 74" },
  { juz: 16, startSurah: 18, startAyah: 75, endSurah: 20, endAyah: 135, label: "Al-Kahf 75 – Taha 135" },
  { juz: 17, startSurah: 21, startAyah: 1, endSurah: 22, endAyah: 78, label: "Al-Anbiya' 1 – Al-Hajj 78" },
  { juz: 18, startSurah: 23, startAyah: 1, endSurah: 25, endAyah: 20, label: "Al-Mu'minun 1 – Al-Furqan 20" },
  { juz: 19, startSurah: 25, startAyah: 21, endSurah: 27, endAyah: 55, label: "Al-Furqan 21 – An-Naml 55" },
  { juz: 20, startSurah: 27, startAyah: 56, endSurah: 29, endAyah: 45, label: "An-Naml 56 – Al-'Ankabut 45" },
  { juz: 21, startSurah: 29, startAyah: 46, endSurah: 33, endAyah: 30, label: "Al-'Ankabut 46 – Al-Ahzab 30" },
  { juz: 22, startSurah: 33, startAyah: 31, endSurah: 36, endAyah: 27, label: "Al-Ahzab 31 – Yasin 27" },
  { juz: 23, startSurah: 36, startAyah: 28, endSurah: 39, endAyah: 31, label: "Yasin 28 – Az-Zumar 31" },
  { juz: 24, startSurah: 39, startAyah: 32, endSurah: 41, endAyah: 46, label: "Az-Zumar 32 – Fussilat 46" },
  { juz: 25, startSurah: 41, startAyah: 47, endSurah: 45, endAyah: 37, label: "Fussilat 47 – Al-Jasiyah 37" },
  { juz: 26, startSurah: 46, startAyah: 1, endSurah: 51, endAyah: 30, label: "Al-Ahqaf 1 – Az-Zariyat 30" },
  { juz: 27, startSurah: 51, startAyah: 31, endSurah: 57, endAyah: 29, label: "Az-Zariyat 31 – Al-Hadid 29" },
  { juz: 28, startSurah: 58, startAyah: 1, endSurah: 66, endAyah: 12, label: "Al-Mujadalah 1 – At-Tahrim 12" },
  { juz: 29, startSurah: 67, startAyah: 1, endSurah: 77, endAyah: 50, label: "Al-Mulk 1 – Al-Mursalat 50" },
  { juz: 30, startSurah: 78, startAyah: 1, endSurah: 114, endAyah: 6, label: "An-Naba' 1 – An-Nas 6" },
];

/**
 * Mengembalikan nomor Juz (1–30) tempat surah dan ayat berada.
 */
export function getJuzForAyah(surahNomor: number, ayahNomor: number): number {
  const pos = surahNomor * 1000 + ayahNomor;
  for (const item of JUZ_MAP) {
    const start = item.startSurah * 1000 + item.startAyah;
    const end = item.endSurah * 1000 + item.endAyah;
    if (pos >= start && pos <= end) {
      return item.juz;
    }
  }
  return 1;
}

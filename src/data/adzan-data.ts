export type AdzanMuadzinId = "makkah" | "madinah" | "qatami";

export type FardhuPrayerKey = "subuh" | "dzuhur" | "ashar" | "maghrib" | "isya";

export interface AdzanMuadzinOption {
  id: AdzanMuadzinId;
  name: string;
  origin: string;
  description: string;
  audioUrl: string;
}

export const ADZAN_MUADZIN_LIST: AdzanMuadzinOption[] = [
  {
    id: "makkah",
    name: "Masjidil Haram, Makkah",
    origin: "Makkah Al-Mukarramah",
    description: "Kumandang adzan khas Haramain dengan cengkok Hijaz yang berwibawa.",
    audioUrl: "/audio/adzan/makkah.mp3",
  },
  {
    id: "madinah",
    name: "Masjid Nabawi, Madinah",
    origin: "Madinah Al-Munawwarah",
    description: "Lantunan syahdu penuh ketenangan dari Masjid Nabawi.",
    audioUrl: "/audio/adzan/madinah.mp3",
  },
  {
    id: "qatami",
    name: "Syaikh Nasser Al-Qatami",
    origin: "Riyadh, Arab Saudi",
    description: "Suara merdu dan tegas, ringkas serta jernih sebagai pengingat sholat.",
    audioUrl: "/audio/adzan/qatami.mp3",
  },
];

export const FAJR_ADZAN_TRACK = {
  id: "subuh-mishary",
  name: "Adzan Subuh — Syaikh Mishary Alafasy",
  origin: "Khusus Subuh (Tatswib)",
  description: "Adzan Subuh dengan lafaz Ash-shalātu khairum minan-naum.",
  audioUrl: "/audio/adzan/subuh-mishary.mp3",
} as const;

export const DOA_ADZAN_AUDIO_URL = "/audio/adzan/doa-adzan.mp3";

export interface AdzanLineItem {
  id: number;
  arabic: string;
  latin: string;
  translation: string;
  repeat: string;
  subuhOnly?: boolean;
  response: {
    arabic: string;
    latin: string;
    translation: string;
  };
}

export const ADZAN_LINES: AdzanLineItem[] = [
  {
    id: 1,
    arabic: "اَللّٰهُ أَكْبَرُ، اَللّٰهُ أَكْبَرُ",
    latin: "Allāhu akbar, Allāhu akbar",
    translation: "Allah Maha Besar, Allah Maha Besar.",
    repeat: "2× (total 4 kali takbir)",
    response: {
      arabic: "اَللّٰهُ أَكْبَرُ، اَللّٰهُ أَكْبَرُ",
      latin: "Allāhu akbar, Allāhu akbar",
      translation: "Ucapkan sama seperti lafaz muadzin.",
    },
  },
  {
    id: 2,
    arabic: "أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ",
    latin: "Asyhadu allā ilāha illallāh",
    translation: "Aku bersaksi bahwa tiada Tuhan selain Allah.",
    repeat: "2×",
    response: {
      arabic: "أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ",
      latin: "Asyhadu allā ilāha illallāh",
      translation: "Ucapkan sama seperti lafaz muadzin.",
    },
  },
  {
    id: 3,
    arabic: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُوْلُ اللّٰهِ",
    latin: "Asyhadu anna Muḥammadar-rasūlullāh",
    translation: "Aku bersaksi bahwa Nabi Muhammad adalah utusan Allah.",
    repeat: "2×",
    response: {
      arabic: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُوْلُ اللّٰهِ",
      latin: "Asyhadu anna Muḥammadar-rasūlullāh",
      translation: "Ucapkan sama seperti lafaz muadzin.",
    },
  },
  {
    id: 4,
    arabic: "حَيَّ عَلَى الصَّلَاةِ",
    latin: "Ḥayya 'alaṣ-ṣalāh",
    translation: "Marilah mendirikan sholat.",
    repeat: "2×",
    response: {
      arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ",
      latin: "Lā ḥaula wa lā quwwata illā billāh",
      translation: "Tiada daya dan upaya melainkan dengan pertolongan Allah.",
    },
  },
  {
    id: 5,
    arabic: "حَيَّ عَلَى الْفَلَاحِ",
    latin: "Ḥayya 'alal-falāḥ",
    translation: "Marilah menuju kemenangan.",
    repeat: "2×",
    response: {
      arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ",
      latin: "Lā ḥaula wa lā quwwata illā billāh",
      translation: "Tiada daya dan upaya melainkan dengan pertolongan Allah.",
    },
  },
  {
    id: 6,
    arabic: "اَلصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ",
    latin: "Aṣ-ṣalātu khairum minan-naum",
    translation: "Sholat itu lebih baik daripada tidur.",
    repeat: "2× (Khusus Subuh)",
    subuhOnly: true,
    response: {
      arabic: "صَدَقْتَ وَبَرِرْتَ وَأَنَا عَلٰى ذٰلِكَ مِنَ الشَّاهِدِيْنَ",
      latin: "Ṣadaqta wa barirta wa anā 'alā żālika minasy-syāhidīn",
      translation: "Benar dan bagus ucapanmu, dan aku termasuk yang bersaksi atas hal itu (atau membaca Aṣ-ṣalātu khairum minan-naum).",
    },
  },
  {
    id: 7,
    arabic: "اَللّٰهُ أَكْبَرُ، اَللّٰهُ أَكْبَرُ",
    latin: "Allāhu akbar, Allāhu akbar",
    translation: "Allah Maha Besar, Allah Maha Besar.",
    repeat: "1×",
    response: {
      arabic: "اَللّٰهُ أَكْبَرُ، اَللّٰهُ أَكْبَرُ",
      latin: "Allāhu akbar, Allāhu akbar",
      translation: "Ucapkan sama seperti lafaz muadzin.",
    },
  },
  {
    id: 8,
    arabic: "لَا إِلٰهَ إِلَّا اللّٰهُ",
    latin: "Lā ilāha illallāh",
    translation: "Tiada Tuhan yang berhak disembah selain Allah.",
    repeat: "1×",
    response: {
      arabic: "لَا إِلٰهَ إِلَّا اللّٰهُ",
      latin: "Lā ilāha illallāh",
      translation: "Ucapkan sama seperti lafaz muadzin, lalu bershalawat kepada Nabi SAW dan baca Doa Setelah Adzan.",
    },
  },
];

export const DOA_SETELAH_ADZAN = {
  title: "Doa Setelah Mendengar Adzan",
  arabic:
    "اَللّٰهُمَّ رَبَّ هٰذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيْلَةَ وَالْفَضِيْلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُوْدًا الَّذِيْ وَعَدْتَهُ",
  latin:
    "Allāhumma rabba hāżihid-da'watit-tāmmati waṣ-ṣalātil-qā'imah, āti Muḥammadanil-wasīlata wal-faḍīlah, wab'aṡhu maqāmam-maḥmūdanillażī wa'adtah.",
  translation:
    "Ya Allah, Tuhan pemilik seruan yang sempurna ini dan sholat yang akan ditegakkan, karuniakanlah kepada Nabi Muhammad al-wasilah (kedudukan mulia di surga) dan keutamaan, serta bangkitkanlah beliau pada kedudukan terpuji yang telah Engkau janjikan kepadanya.",
  source: "HR. Bukhari no. 614",
  audioUrl: DOA_ADZAN_AUDIO_URL,
};

export function getAdzanAudioTrack(
  muadzin: AdzanMuadzinId,
  isSubuh: boolean,
  useFajrAdzan: boolean
): { name: string; origin: string; audioUrl: string; isFajr: boolean } {
  if (isSubuh && useFajrAdzan) {
    return {
      name: FAJR_ADZAN_TRACK.name,
      origin: FAJR_ADZAN_TRACK.origin,
      audioUrl: FAJR_ADZAN_TRACK.audioUrl,
      isFajr: true,
    };
  }
  const found =
    ADZAN_MUADZIN_LIST.find((m) => m.id === muadzin) ?? ADZAN_MUADZIN_LIST[0];
  return {
    name: found.name,
    origin: found.origin,
    audioUrl: found.audioUrl,
    isFajr: isSubuh,
  };
}

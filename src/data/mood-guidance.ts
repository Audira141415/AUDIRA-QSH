export interface MoodGuidanceItem {
  id: "gelisah" | "syukur" | "sakit" | "kekuatan" | "rezeki" | "tidur";
  label: string;
  tagline: string;
  ayah: {
    surah: number;
    ayat: number;
    surahName: string;
    arab: string;
    arti: string;
  };
  doa: {
    title: string;
    arab: string;
    latin: string;
    arti: string;
    source: string;
  };
}

export const MOOD_GUIDANCES: MoodGuidanceItem[] = [
  {
    id: "gelisah",
    label: "Gelisah & Cemas",
    tagline: "Menenangkan hati saat pikiran penuh kekhawatiran",
    ayah: {
      surah: 13,
      ayat: 28,
      surahName: "Ar-Ra'd",
      arab: "اَلَا بِذِكْرِ اللّٰهِ تَطْمَىِٕنُّ الْقُلُوْبُ",
      arti: "Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram.",
    },
    doa: {
      title: "Doa Penenang Hati Saat Gelisah",
      arab: "اَللّٰهُمَّ إِنِّي أَعُوْذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَأَعُوْذُ بِكَ مِنَ الْعَجْزِ وَالْكَسَلِ",
      latin:
        "Allāhumma innī a'ūżu bika minal-hammi wal-ḥazan, wa a'ūżu bika minal-'ajzi wal-kasal.",
      arti: "Ya Allah, aku berlindung kepada-Mu dari rasa gelisah dan kesedihan, serta dari kelemahan dan kemalasan.",
      source: "HR. Bukhari",
    },
  },
  {
    id: "syukur",
    label: "Bersyukur",
    tagline: "Merawat nikmat agar bertambah dan membawa berkah",
    ayah: {
      surah: 14,
      ayat: 7,
      surahName: "Ibrahim",
      arab: "لَىِٕنْ شَكَرْتُمْ لَاَزِيْدَنَّكُمْ",
      arti: "Jika kamu bersyukur, pasti Kami akan menambah (nikmat) kepadamu.",
    },
    doa: {
      title: "Doa Agar Pandai Bersyukur",
      arab: "رَبِّ أَوْزِعْنِيْ أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِيْ أَنْعَمْتَ عَلَيَّ وَعَلٰى وَالِدَيَّ",
      latin:
        "Rabbi auzi'nī an asykura ni'matakallatī an'amta 'alayya wa 'alā wālidayya.",
      arti: "Ya Tuhanku, anugerahkanlah aku ilham untuk tetap mensyukuri nikmat-Mu yang telah Engkau anugerahkan kepadaku dan kepada kedua orang tuaku.",
      source: "QS. An-Naml: 19",
    },
  },
  {
    id: "sakit",
    label: "Sedang Sakit",
    tagline: "Memohon kesembuhan penuh tanpa meninggalkan bekas",
    ayah: {
      surah: 26,
      ayat: 80,
      surahName: "Asy-Syu'ara'",
      arab: "وَاِذَا مَرِضْتُ فَهُوَ يَشْفِيْنِۙ",
      arti: "Dan apabila aku sakit, Dialah yang menyembuhkan aku.",
    },
    doa: {
      title: "Doa Memohon Kesembuhan",
      arab: "أَذْهِبِ الْبَأْسَ رَبَّ النَّاسِ، اشْفِ وَأَنْتَ الشَّافِيْ، لَا شِفَاءَ إِلَّا شِفَاؤُكَ شِفَاءً لَا يُغَادِرُ سَقَمًا",
      latin:
        "Ażhibil-ba'sa rabban-nās, isyfi wa antasy-syāfī, lā syifā'a illā syifā'uka syifā'an lā yughādiru saqamā.",
      arti: "Hilangkanlah penyakit ini, wahai Tuhan manusia. Sembuhkanlah, karena Engkaulah Yang Maha Menyembuhkan. Tidak ada kesembuhan melainkan kesembuhan dari-Mu yang tidak meninggalkan penyakit.",
      source: "HR. Bukhari & Muslim",
    },
  },
  {
    id: "kekuatan",
    label: "Butuh Kekuatan",
    tagline: "Menguatkan tekad saat ujian terasa berat",
    ayah: {
      surah: 2,
      ayat: 286,
      surahName: "Al-Baqarah",
      arab: "لَا يُكَلِّفُ اللّٰهُ نَفْسًا اِلَّا وُسْعَهَا",
      arti: "Allah tidak membebani seseorang, kecuali menurut kesanggupannya.",
    },
    doa: {
      title: "Doa Keteguhan & Kemudahan Urusan",
      arab: "حَسْبُنَا اللّٰهُ وَنِعْمَ الْوَكِيْلُ، نِعْمَ الْمَوْلٰى وَنِعْمَ النَّصِيْرُ",
      latin:
        "Ḥasbunallāhu wa ni'mal-wakīl, ni'mal-maulā wa ni'man-naṣīr.",
      arti: "Cukuplah Allah menjadi penolong kami, dan Dia sebaik-baik pelindung dan sebaik-baik penolong.",
      source: "QS. Ali 'Imran: 173",
    },
  },
  {
    id: "rezeki",
    label: "Ikhtiar & Rezeki",
    tagline: "Menjemput rezeki halal yang berkah dan mencukupi",
    ayah: {
      surah: 65,
      ayat: 3,
      surahName: "At-Talaq",
      arab: "وَمَنْ يَّتَوَكَّلْ عَلَى اللّٰهِ فَهُوَ حَسْبُهٗ",
      arti: "Siapa yang bertawakal kepada Allah, niscaya Allah akan mencukupkan (keperluan)-nya.",
    },
    doa: {
      title: "Doa Mohon Ilmu, Rezeki & Amal Diterima",
      arab: "اَللّٰهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
      latin:
        "Allāhumma innī as'aluka 'ilman nāfi'an, wa rizqan ṭayyiban, wa 'amalan mutaqabbalā.",
      arti: "Ya Allah, sesungguhnya aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik (halal), serta amal yang diterima.",
      source: "HR. Ibnu Majah",
    },
  },
  {
    id: "tidur",
    label: "Menjelang Tidur",
    tagline: "Menutup hari dengan tawakal dan penjagaan Allah",
    ayah: {
      surah: 2,
      ayat: 255,
      surahName: "Al-Baqarah",
      arab: "لَا تَأْخُذُهٗ سِنَةٌ وَّلَا نَوْمٌ",
      arti: "Allah tidak mengantuk dan tidak juga tidur.",
    },
    doa: {
      title: "Doa Sebelum Tidur",
      arab: "بِاسْمِكَ اللّٰهُمَّ أَمُوْتُ وَأَحْيَا",
      latin: "Bismikallāhumma amūtu wa aḥyā.",
      arti: "Dengan nama-Mu ya Allah aku mati (tidur) dan dengan nama-Mu pula aku hidup (bangun).",
      source: "HR. Bukhari",
    },
  },
];

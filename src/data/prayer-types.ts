export type PrayerGuideCategory =
  | "wajib"
  | "jumat"
  | "sunnah-harian"
  | "sunnah-khusus"
  | "khusus-jenazah";

export interface PrayerTypeGuide {
  id: string;
  category: PrayerGuideCategory;
  title: string;
  rakaat: string;
  law: "Fardhu Ain" | "Fardhu Kifayah" | "Sunnah Muakkad" | "Sunnah" | "Rukhsah";
  timing: string;
  summary: string;
  niat: {
    arabic: string;
    speechArabic?: string;
    latin: string;
    translation: string;
  };
  steps: string[];
  extraPrayer?: {
    title: string;
    arabic: string;
    latin: string;
    translation: string;
  };
}

export const PRAYER_GUIDE_CATEGORIES: Array<{
  id: "all" | PrayerGuideCategory;
  label: string;
}> = [
  { id: "all", label: "Semua (24)" },
  { id: "wajib", label: "Wajib 5 Waktu" },
  { id: "jumat", label: "Jumat & Jamaah" },
  { id: "sunnah-harian", label: "Sunnah Harian" },
  { id: "sunnah-khusus", label: "Sunnah Khusus" },
  { id: "khusus-jenazah", label: "Musafir, Jenazah & Udzur" },
];

export const PRAYER_TYPES: PrayerTypeGuide[] = [
  // 1. WAJIB 5 WAKTU
  {
    id: "subuh",
    category: "wajib",
    title: "Sholat Subuh",
    rakaat: "2 Rakaat",
    law: "Fardhu Ain",
    timing: "Sejak terbit fajar shadiq hingga menjelang terbit matahari.",
    summary:
      "Sholat wajib pertama di awal hari. Disunnahkan membaca surat dengan suara jahar (nyaring) bagi imam atau saat sholat sendiri.",
    niat: {
      arabic: "أُصَلِّيْ فَرْضَ الصُّبْحِ رَكْعَتَيْنِ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلّٰهِ تَعَالَى",
      latin:
        "Uṣallī farḍaṣ-ṣubḥi rak'ataini mustaqbilal-qiblati adā'an lillāhi ta'ālā.",
      translation:
        "Saya berniat sholat fardhu Subuh dua rakaat menghadap kiblat karena Allah Ta'ala.",
    },
    steps: [
      "Rakaat 1: Takbiratul Ihram, Doa Iftitah, Al-Fatihah, dan Surah agak panjang (seperti Al-Muzzammil / Al-Alaq), lalu Ruku', I'tidal, 2x Sujud.",
      "Rakaat 2: Al-Fatihah dan Surah, Ruku', I'tidal.",
      "Saat I'tidal rakaat ke-2 (sebelum sujud): sebagian ulama (Mazhab Syafi'i) mensunnahkan Doa Qunut Subuh sambil mengangkat kedua tangan.",
      "Lanjutkan 2x Sujud, Tasyahud Akhir (posisi tawarruk), dan Salam.",
    ],
    extraPrayer: {
      title: "Doa Qunut Subuh (Mazhab Syafi'i)",
      arabic:
        "اَللّٰهُمَّ اهْدِنِيْ فِيْمَنْ هَدَيْتَ، وَعَافِنِيْ فِيْمَنْ عَافَيْتَ، وَتَوَلَّنِيْ فِيْمَنْ تَوَلَّيْتَ، وَبَارِكْ لِيْ فِيْمَا أَعْطَيْتَ، وَقِنِيْ شَرَّ مَا قَضَيْتَ",
      latin:
        "Allāhummahdinī fīman hadait, wa 'āfinī fīman 'āfait, wa tawallanī fīman tawallait, wa bārik lī fīmā a'ṭait, wa qinī syarra mā qaḍait...",
      translation:
        "Ya Allah, berilah aku petunjuk bersama orang yang Engkau beri petunjuk, berilah kesehatan bersama orang yang Engkau beri kesehatan, lindungilah aku bersama orang yang Engkau lindungi, berkahilah apa yang Engkau berikan, dan jauhkan aku dari keburukan ketetapan-Mu.",
    },
  },
  {
    id: "dzuhur",
    category: "wajib",
    title: "Sholat Dzuhur",
    rakaat: "4 Rakaat",
    law: "Fardhu Ain",
    timing: "Sejak matahari tergelincir ke barat hingga bayangan benda sama panjang.",
    summary:
      "Sholat wajib di tengah hari dengan bacaan sirr (pelan/dalam hati), disertai Tasyahud Awal pada rakaat kedua.",
    niat: {
      arabic:
        "أُصَلِّيْ فَرْضَ الظُّهْرِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلّٰهِ تَعَالَى",
      latin:
        "Uṣallī farḍaẓ-ẓuhri arba'a raka'ātin mustaqbilal-qiblati adā'an lillāhi ta'ālā.",
      translation:
        "Saya berniat sholat fardhu Dzuhur empat rakaat menghadap kiblat karena Allah Ta'ala.",
    },
    steps: [
      "Rakaat 1 & 2: Membaca Al-Fatihah dan surah pendek secara sirr (pelan).",
      "Setelah sujud kedua di rakaat ke-2, duduk iftirasy untuk membaca Tasyahud Awal.",
      "Rakaat 3 & 4: Bangkit bertakbir (mengangkat tangan), hanya membaca Surah Al-Fatihah saja (tanpa surah pendek).",
      "Pada rakaat ke-4 duduk tawarruk, membaca Tasyahud Akhir, Shalawat, dan Salam.",
    ],
  },
  {
    id: "ashar",
    category: "wajib",
    title: "Sholat Ashar",
    rakaat: "4 Rakaat",
    law: "Fardhu Ain",
    timing: "Sejak bayangan benda lebih panjang dari bendanya hingga matahari terbenam.",
    summary:
      "Sholat wajib sore hari (Sholat Wustha). Tata cara dan bacaannya sama dengan Sholat Dzuhur secara sirr (pelan).",
    niat: {
      arabic:
        "أُصَلِّيْ فَرْضَ الْعَصْرِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلّٰهِ تَعَالَى",
      latin:
        "Uṣallī farḍal-'aṣri arba'a raka'ātin mustaqbilal-qiblati adā'an lillāhi ta'ālā.",
      translation:
        "Saya berniat sholat fardhu Ashar empat rakaat menghadap kiblat karena Allah Ta'ala.",
    },
    steps: [
      "Rakaat 1 & 2: Al-Fatihah dan surah pendek dengan suara pelan (sirr), lalu duduk Tasyahud Awal.",
      "Rakaat 3 & 4: Membaca Al-Fatihah saja (pelan), lalu Tasyahud Akhir pada rakaat ke-4 dan Salam.",
      "Disegerakan sebelum matahari menguning di ufuk barat.",
    ],
  },
  {
    id: "maghrib",
    category: "wajib",
    title: "Sholat Maghrib",
    rakaat: "3 Rakaat",
    law: "Fardhu Ain",
    timing: "Sejak matahari terbenam hingga hilangnya mega merah di langit barat.",
    summary:
      "Sholat wajib di awal malam sebanyak 3 rakaat; dua rakaat pertama dibaca jahar (nyaring) dan rakaat ketiga sirr (pelan).",
    niat: {
      arabic:
        "أُصَلِّيْ فَرْضَ الْمَغْرِبِ ثَلَاثَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلّٰهِ تَعَالَى",
      latin:
        "Uṣallī farḍal-maghribi śalāśa raka'ātin mustaqbilal-qiblati adā'an lillāhi ta'ālā.",
      translation:
        "Saya berniat sholat fardhu Maghrib tiga rakaat menghadap kiblat karena Allah Ta'ala.",
    },
    steps: [
      "Rakaat 1 & 2: Membaca Al-Fatihah dan surah pendek dengan suara nyaring (jahar), diakhiri duduk Tasyahud Awal.",
      "Rakaat 3: Bangkit bertakbir, membaca Al-Fatihah saja dengan suara pelan (sirr).",
      "Setelah sujud kedua di rakaat ke-3, duduk tawarruk untuk Tasyahud Akhir dan Salam.",
    ],
  },
  {
    id: "isya",
    category: "wajib",
    title: "Sholat Isya",
    rakaat: "4 Rakaat",
    law: "Fardhu Ain",
    timing: "Sejak hilangnya mega merah hingga terbit fajar shadiq (diutamakan sebelum tengah malam).",
    summary:
      "Sholat wajib malam hari 4 rakaat; dua rakaat pertama jahar (nyaring) dan dua rakaat terakhir sirr (pelan).",
    niat: {
      arabic:
        "أُصَلِّيْ فَرْضَ الْعِشَاءِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلّٰهِ تَعَالَى",
      latin:
        "Uṣallī farḍal-'isyā'i arba'a raka'ātin mustaqbilal-qiblati adā'an lillāhi ta'ālā.",
      translation:
        "Saya berniat sholat fardhu Isya empat rakaat menghadap kiblat karena Allah Ta'ala.",
    },
    steps: [
      "Rakaat 1 & 2: Al-Fatihah dan surah pendek dibaca jahar (nyaring), lalu duduk Tasyahud Awal.",
      "Rakaat 3 & 4: Al-Fatihah saja dibaca sirr (pelan), lalu duduk Tasyahud Akhir pada rakaat ke-4 dan Salam.",
      "Dianjurkan menutup malam dengan Sholat Witir sebelum tidur atau setelah Tahajud.",
    ],
  },

  // 2. JUMAT & BERJAMAAH
  {
    id: "jumat",
    category: "jumat",
    title: "Sholat Jumat",
    rakaat: "2 Rakaat (+ 2 Khutbah)",
    law: "Fardhu Ain",
    timing: "Setiap hari Jumat pada waktu Dzuhur secara berjamaah (wajib bagi laki-laki mukim yang baligh).",
    summary:
      "Pengganti Sholat Dzuhur di hari Jumat yang didahului oleh dua khutbah Jumat. Disunnahkan mandi Jumat, memakai pakaian terbaik, memakai wewangian, dan membaca Surah Al-Kahfi.",
    niat: {
      arabic:
        "أُصَلِّيْ فَرْضَ الْجُمُعَةِ رَكْعَتَيْنِ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً مَأْمُوْمًا لِلّٰهِ تَعَالَى",
      latin:
        "Uṣallī farḍal-jumu'ati rak'ataini mustaqbilal-qiblati adā'an ma'mūman lillāhi ta'ālā.",
      translation:
        "Saya berniat sholat fardhu Jumat dua rakaat menghadap kiblat sebagai makmum karena Allah Ta'ala.",
    },
    steps: [
      "Sebelum masuk masjid: mandi sunnah Jumat, berhias/berpakaian bersih, berangkat lebih awal, dan tidak melangkahi pundak jamaah.",
      "Saat masuk masjid: kerjakan Sholat Tahiyatul Masjid 2 rakaat ringan (sekalipun khatib sudah berkhutbah).",
      "Dengarkan 2 Khutbah Jumat dengan tenang tanpa berbicara atau bermain ponsel.",
      "Setelah iqamah, kerjakan Sholat Jumat 2 rakaat berjamaah dipimpin imam dengan bacaan jahar (nyaring), biasanya Surah Al-A'la & Al-Ghasyiyah atau Al-Jumu'ah & Al-Munafiqun.",
      "Jika tertinggal dan hanya mendapat 1 rakaat bersama imam, tambahkan 1 rakaat lagi. Jika tertinggal seluruh rakaat (baru masuk saat tasyahud akhir), niat tetap Jumat lalu sempurnakan menjadi 4 rakaat Dzuhur.",
    ],
  },
  {
    id: "berjamaah",
    category: "jumat",
    title: "Panduan Sholat Berjamaah & Makmum Masbuq",
    rakaat: "Mengikuti Imam",
    law: "Sunnah Muakkad",
    timing: "Setiap sholat fardhu 5 waktu di masjid/mushalla atau bersama keluarga.",
    summary:
      "Keutamaan berjamaah 27 derajat lebih tinggi dibanding sholat sendirian. Makmum wajib mengikuti gerakan imam dan tidak mendahuluinya.",
    niat: {
      arabic: "مَأْمُوْمًا / إِمَامًا لِلّٰهِ تَعَالَى",
      speechArabic: "مَأْمُوْمًا أَوْ إِمَامًا لِلّٰهِ تَعَالَى",
      latin: "Tambahkan 'ma'mūman' (makmum) atau 'imāman' (imam) dalam niat di hati.",
      translation: "Sebagai makmum / sebagai imam karena Allah Ta'ala.",
    },
    steps: [
      "Luruskan dan rapatkan shaf sebelum Takbiratul Ihram.",
      "Makmum tidak boleh mendahului gerakan imam, dan tidak boleh bersamaan persis pada Takbiratul Ihram.",
      "Jika Imam membaca nyaring (Subuh, Maghrib, Isya, Jumat): makmum mendengarkan dengan khidmat, lalu membaca Al-Fatihah saat jeda imam atau bersama imam.",
      "Tata Cara Makmum Masbuq (terlambat): langsung Takbiratul Ihram dalam keadaan berdiri, lalu segera ikuti posisi imam saat itu (meski imam sedang sujud/duduk).",
      "Hitungan rakaat masbuq: jika sempat ruku' bersama imam dengan thuma'ninah, rakaat itu terhitung 1 rakaat penuh. Jika masuk saat imam sudah i'tidal/sujud, rakaat itu belum terhitung.",
      "Saat imam salam ke kanan & kiri, makmum masbuq bangkit berdiri tanpa salam untuk menyempurnakan sisa rakaat yang tertinggal.",
    ],
  },

  // 3. SUNNAH HARIAN
  {
    id: "rawatib",
    category: "sunnah-harian",
    title: "Sholat Sunnah Rawatib (Qabliyah & Ba'diyah)",
    rakaat: "2 atau 4 Rakaat (Total 12 Rakaat Muakkad)",
    law: "Sunnah Muakkad",
    timing: "Sebelum (Qabliyah) dan sesudah (Ba'diyah) sholat fardhu.",
    summary:
      "12 rakaat Rawatib Muakkad yang dijanjikan rumah di surga: 2 rakaat sebelum Subuh, 4 rakaat sebelum Dzuhur, 2 rakaat sesudah Dzuhur, 2 rakaat sesudah Maghrib, dan 2 rakaat sesudah Isya.",
    niat: {
      arabic:
        "أُصَلِّيْ سُنَّةَ الظُّهْرِ رَكْعَتَيْنِ قَبْلِيَّةً / بَعْدِيَّةً لِلّٰهِ تَعَالَى",
      speechArabic:
        "أُصَلِّيْ سُنَّةَ الظُّهْرِ رَكْعَتَيْنِ قَبْلِيَّةً أَوْ بَعْدِيَّةً لِلّٰهِ تَعَالَى",
      latin:
        "Uṣallī sunnataẓ-ẓuhri rak'ataini qabliyyatan / ba'diyyatan lillāhi ta'ālā.",
      translation:
        "Saya berniat sholat sunnah sebelum/sesudah Dzuhur dua rakaat karena Allah Ta'ala.",
    },
    steps: [
      "2 rakaat sebelum Subuh (Qabliyah Subuh): paling utama, dikerjakan ringan dengan membaca Al-Kafirun dan Al-Ikhlas.",
      "2 atau 4 rakaat sebelum Dzuhur (2 rakaat salam, 2 rakaat salam) dan 2 rakaat sesudah Dzuhur.",
      "2 rakaat sesudah Maghrib dan 2 rakaat sesudah Isya.",
      "Rawatib Ghairu Muakkad (tambahan): 2 rakaat lagi sesudah Dzuhur, 4 rakaat sebelum Ashar, 2 rakaat sebelum Maghrib, dan 2 rakaat sebelum Isya.",
    ],
  },
  {
    id: "dhuha",
    category: "sunnah-harian",
    title: "Sholat Dhuha",
    rakaat: "2 – 12 Rakaat (Salam tiap 2 rakaat)",
    law: "Sunnah Muakkad",
    timing: "Matahari naik sepenggalah (±15–20 menit setelah terbit) hingga menjelang Dzuhur.",
    summary:
      "Sedekah bagi seluruh persendian tubuh dan pembuka pintu keberkahan rezeki. Paling utama dikerjakan saat matahari mulai terasa terik (±09.00–10.30).",
    niat: {
      arabic: "أُصَلِّيْ سُنَّةَ الضُّحَى رَكْعَتَيْنِ لِلّٰهِ تَعَالَى",
      latin: "Uṣallī sunnataḍ-ḍuḥā rak'ataini lillāhi ta'ālā.",
      translation: "Saya berniat sholat sunnah Dhuha dua rakaat karena Allah Ta'ala.",
    },
    steps: [
      "Dikerjakan 2 rakaat per salam (minimal 2 rakaat, umumnya 4 atau 8 rakaat).",
      "Rakaat 1 setelah Al-Fatihah dianjurkan membaca Surah Asy-Syams atau Al-Kafirun.",
      "Rakaat 2 setelah Al-Fatihah dianjurkan membaca Surah Ad-Dhuha atau Al-Ikhlas.",
      "Setelah salam, beristighfar dan membaca Doa Sholat Dhuha.",
    ],
    extraPrayer: {
      title: "Doa Setelah Sholat Dhuha",
      arabic:
        "اَللّٰهُمَّ إِنَّ الضُّحَاءَ ضُحَاؤُكَ، وَالْبَهَاءَ بَهَاؤُكَ، وَالْجَمَالَ جَمَالُكَ، وَالْقُوَّةَ قُوَّتُكَ، وَالْقُدْرَةَ قُدْرَتُكَ، وَالْعِصْمَةَ عِصْمَتُكَ، اَللّٰهُمَّ إِنْ كَانَ رِزْقِيْ فِي السَّمَاءِ فَأَنْزِلْهُ، وَإِنْ كَانَ فِي الْأَرْضِ فَأَخْرِجْهُ، وَإِنْ كَانَ مُعْسِرًا فَيَسِّرْهُ",
      latin:
        "Allāhumma innaḍ-ḍuḥā'a ḍuḥā'uk, wal-bahā'a bahā'uk, wal-jamāla jamāluk, wal-quwwata quwwatuk, wal-qudrata qudratuk, wal-'iṣmata 'iṣmatuk. Allāhumma in kāna rizqī fis-samā'i fa anzilhu, wa in kāna fil-arḍi fa akhrijhu, wa in kāna mu'siran fa yassirhu...",
      translation:
        "Ya Allah, sungguh waktu Dhuha adalah milik-Mu, keagungan, keindahan, kekuatan, kekuasaan, dan penjagaan adalah milik-Mu. Jika rezekiku di langit turunkanlah, jika di bumi keluarkanlah, jika sulit mudahkanlah.",
    },
  },
  {
    id: "tahajud",
    category: "sunnah-harian",
    title: "Sholat Tahajud (Qiyamul Lail)",
    rakaat: "2 – 8+ Rakaat (Salam tiap 2 rakaat) + Witir",
    law: "Sunnah Muakkad",
    timing: "Setelah sholat Isya (dianjurkan setelah tidur sejenak) hingga menjelang Subuh; paling utama di sepertiga malam terakhir.",
    summary:
      "Sholat sunnah paling mulia setelah sholat fardhu. Waktu sepertiga malam terakhir adalah saat doa-doa paling mustajab.",
    niat: {
      arabic: "أُصَلِّيْ سُنَّةَ التَّهَجُّدِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى",
      latin: "Uṣallī sunnatat-tahajjudi rak'ataini lillāhi ta'ālā.",
      translation: "Saya berniat sholat sunnah Tahajud dua rakaat karena Allah Ta'ala.",
    },
    steps: [
      "Bangun dari tidur, bersiwak/sikat gigi, dan berwudhu dengan sempurna.",
      "Mulai dengan 2 rakaat ringan (khafifatain) sebagai pembuka.",
      "Kerjakan sholat 2 rakaat demi 2 rakaat sesuai kemampuan dengan bacaan yang khusyuk.",
      "Tutup rangkaian sholat malam dengan Sholat Witir (1 atau 3 rakaat) jika belum mengerjakannya setelah Isya.",
      "Perbanyak istighfar di waktu sahur dan panjatkan doa terbaik.",
    ],
    extraPrayer: {
      title: "Doa Nabi saat Bangun Tahajud (HR. Bukhari & Muslim)",
      arabic:
        "اَللّٰهُمَّ لَكَ الْحَمْدُ أَنْتَ نُوْرُ السَّمٰوَاتِ وَالْأَرْضِ وَمَنْ فِيْهِنَّ، وَلَكَ الْحَمْدُ أَنْتَ قَيِّمُ السَّمٰوَاتِ وَالْأَرْضِ وَمَنْ فِيْهِنَّ",
      latin:
        "Allāhumma lakal-ḥamdu anta nūrus-samāwāti wal-arḍi wa man fīhinn, wa lakal-ḥamdu anta qayyimus-samāwāti wal-arḍi wa man fīhinn...",
      translation:
        "Ya Allah, bagi-Mu segala puji, Engkaulah cahaya langit dan bumi beserta seluruh isinya, dan bagi-Mu segala puji, Engkaulah Pemelihara langit dan bumi beserta seluruh isinya.",
    },
  },
  {
    id: "witir",
    category: "sunnah-harian",
    title: "Sholat Witir",
    rakaat: "1, 3, 5, 7, 9, atau 11 Rakaat (Ganjil)",
    law: "Sunnah Muakkad",
    timing: "Setelah sholat Isya hingga terbit fajar Subuh (penutup seluruh sholat malam).",
    summary:
      "Sholat sunnah penutup malam yang sangat ditekankan oleh Rasulullah SAW (beliau tidak pernah meninggalkannya baik saat mukim maupun safar).",
    niat: {
      arabic: "أُصَلِّيْ سُنَّةَ الْوِتْرِ رَكْعَةً / ثَلَاثَ رَكَعَاتٍ لِلّٰهِ تَعَالَى",
      speechArabic: "أُصَلِّيْ سُنَّةَ الْوِتْرِ رَكْعَةً أَوْ ثَلَاثَ رَكَعَاتٍ لِلّٰهِ تَعَالَى",
      latin: "Uṣallī sunnatal-witri rak'atan / śalāśa raka'ātin lillāhi ta'ālā.",
      translation: "Saya berniat sholat sunnah Witir satu/tiga rakaat karena Allah Ta'ala.",
    },
    steps: [
      "Cara paling ringan: kerjakan 1 rakaat atau 3 rakaat.",
      "Untuk 3 rakaat boleh 2 rakaat salam lalu 1 rakaat salam (dianjurkan), atau 3 rakaat sekaligus dengan 1 tasyahud akhir (agar tidak menyerupai Maghrib).",
      "Pada 3 rakaat disunnahkan membaca: rakaat 1 Surah Al-A'la, rakaat 2 Al-Kafirun, rakaat 3 Al-Ikhlas (plus Al-Falaq & An-Nas).",
      "Pada rakaat terakhir setelah i'tidal atau sebelum ruku' boleh membaca Doa Qunut Witir.",
      "Setelah salam membaca 'Subḥānal-malikil-quddūs' (3x).",
    ],
  },
  {
    id: "tahiyatul-masjid",
    category: "sunnah-harian",
    title: "Sholat Tahiyatul Masjid",
    rakaat: "2 Rakaat",
    law: "Sunnah",
    timing: "Setiap kali masuk ke dalam masjid sebelum duduk.",
    summary:
      "Bentuk penghormatan kepada rumah Allah (masjid) sebanyak 2 rakaat ringan sebelum duduk.",
    niat: {
      arabic: "أُصَلِّيْ سُنَّةَ تَحِيَّةِ الْمَسْجِدِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى",
      latin: "Uṣallī sunnata taḥiyyatil-masjidi rak'ataini lillāhi ta'ālā.",
      translation: "Saya berniat sholat sunnah Tahiyatul Masjid dua rakaat karena Allah Ta'ala.",
    },
    steps: [
      "Masuk masjid dengan kaki kanan sambil membaca doa masuk masjid.",
      "Sebelum duduk, kerjakan sholat 2 rakaat seperti tata cara sholat pada umumnya.",
      "Jika langsung mengerjakan sholat qabliyah atau fardhu berjamaah saat masuk masjid, maka keutamaan Tahiyatul Masjid sudah tercakup di dalamnya.",
    ],
  },
  {
    id: "syukrul-wudhu",
    category: "sunnah-harian",
    title: "Sholat Sunnah Wudhu",
    rakaat: "2 Rakaat",
    law: "Sunnah",
    timing: "Sesaat setelah selesai berwudhu (di luar waktu terlarang kecuali memiliki sebab).",
    summary:
      "Amalan istimewa sahabat Bilal bin Rabah RA yang selalu menjaga 2 rakaat ringan setiap selesai berwudhu.",
    niat: {
      arabic: "أُصَلِّيْ سُنَّةَ الْوُضُوْءِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى",
      latin: "Uṣallī sunnatal-wuḍū'i rak'ataini lillāhi ta'ālā.",
      translation: "Saya berniat sholat sunnah Wudhu dua rakaat karena Allah Ta'ala.",
    },
    steps: [
      "Berwudhu dengan sempurna dan membaca doa setelah wudhu.",
      "Langsung kerjakan sholat 2 rakaat secara khusyuk sebelum wudhu batal.",
    ],
  },
  {
    id: "taubat",
    category: "sunnah-harian",
    title: "Sholat Taubat",
    rakaat: "2 Rakaat",
    law: "Sunnah",
    timing: "Kapan saja saat ingin bertaubat dan memohon ampun kepada Allah atas dosa.",
    summary:
      "Sholat 2 rakaat yang disyariatkan ketika seorang hamba tergelincir dalam dosa lalu berwudhu dan memohon ampunan dengan sungguh-sungguh.",
    niat: {
      arabic: "أُصَلِّيْ سُنَّةَ التَّوْبَةِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى",
      latin: "Uṣallī sunnatat-taubati rak'ataini lillāhi ta'ālā.",
      translation: "Saya berniat sholat sunnah Taubat dua rakaat karena Allah Ta'ala.",
    },
    steps: [
      "Berwudhu dengan sebaik-baiknya.",
      "Kerjakan sholat 2 rakaat dengan penuh penyesalan dan kekhusyukan.",
      "Setelah salam, perbanyak istighfar (seperti Sayyidul Istighfar), menyesali dosa, dan bertekad kuat tidak mengulanginya.",
    ],
  },

  // 4. SUNNAH KHUSUS
  {
    id: "istikharah",
    category: "sunnah-khusus",
    title: "Sholat Istikharah",
    rakaat: "2 Rakaat",
    law: "Sunnah",
    timing: "Kapan saja (diutamakan malam hari) ketika dihadapkan pada pilihan mubah yang penting.",
    summary:
      "Memohon petunjuk dan pilihan terbaik kepada Allah dalam urusan besar (pekerjaan, jodoh, usaha, perjalanan).",
    niat: {
      arabic: "أُصَلِّيْ سُنَّةَ الْاِسْتِخَارَةِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى",
      latin: "Uṣallī sunnatal-istikhārati rak'ataini lillāhi ta'ālā.",
      translation: "Saya berniat sholat sunnah Istikharah dua rakaat karena Allah Ta'ala.",
    },
    steps: [
      "Kerjakan 2 rakaat sholat sunnah (rakaat 1 dianjurkan Al-Kafirun, rakaat 2 Al-Ikhlas).",
      "Setelah salam, memuji Allah, bershalawat kepada Nabi, lalu membaca Doa Istikharah sambil menyebutkan hajat/pilihan yang dihadapi.",
      "Setelah berdoa, tempuh langkah yang paling mantap dengan tawakal dan lapang dada atas takdir Allah.",
    ],
    extraPrayer: {
      title: "Doa Sholat Istikharah (HR. Bukhari)",
      arabic:
        "اَللّٰهُمَّ إِنِّيْ أَسْتَخِيْرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيْمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوْبِ",
      latin:
        "Allāhumma innī astakhīruka bi'ilmik, wa astaqdiruka biqudratik, wa as'aluka min faḍlikal-'aẓīm, fa innaka taqdiru wa lā aqdir, wa ta'lamu wa lā a'lam, wa anta 'allāmul-ghuyūb...",
      translation:
        "Ya Allah, aku memohon pilihan terbaik kepada-Mu dengan ilmu-Mu, memohon kemampuan dengan kekuasaan-Mu, dan memohon karunia-Mu yang agung. Sesungguhnya Engkau Mahakuasa sedang aku tidak kuasa, Engkau Maha Mengetahui sedang aku tidak tahu.",
    },
  },
  {
    id: "hajat",
    category: "sunnah-khusus",
    title: "Sholat Hajat",
    rakaat: "2 Rakaat",
    law: "Sunnah",
    timing: "Kapan saja saat memiliki kebutuhan mendesak kepada Allah (diutamakan malam hari).",
    summary:
      "Sholat 2 rakaat untuk mengadukan hajat dunia maupun akhirat kepada Allah Yang Maha Mengabulkan Doa.",
    niat: {
      arabic: "أُصَلِّيْ سُنَّةَ الْحَاجَةِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى",
      latin: "Uṣallī sunnatal-ḥājati rak'ataini lillāhi ta'ālā.",
      translation: "Saya berniat sholat sunnah Hajat dua rakaat karena Allah Ta'ala.",
    },
    steps: [
      "Berwudhu dengan sempurna dan sholat 2 rakaat dengan khusyuk.",
      "Setelah salam, memuji Allah, membaca shalawat Nabi, lalu berdoa dengan penuh harap memohon hajat yang diinginkan.",
    ],
  },
  {
    id: "tarawih",
    category: "sunnah-khusus",
    title: "Sholat Tarawih",
    rakaat: "8 atau 20 Rakaat (Salam tiap 2 rakaat) + Witir 3 Rakaat",
    law: "Sunnah Muakkad",
    timing: "Setiap malam bulan suci Ramadhan setelah sholat Isya hingga menjelang Subuh.",
    summary:
      "Sholat malam khas Ramadhan (Qiyam Ramadhan) yang dilakukan berjamaah di masjid atau sendiri di rumah, menjadi sebab pengampunan dosa yang telah lalu.",
    niat: {
      arabic: "أُصَلِّيْ سُنَّةَ التَّرَاوِيْحِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى",
      latin: "Uṣallī sunnatat-tarāwīḥi rak'ataini lillāhi ta'ālā.",
      translation: "Saya berniat sholat sunnah Tarawih dua rakaat karena Allah Ta'ala.",
    },
    steps: [
      "Dilaksanakan 2 rakaat per salam dengan tenang dan thuma'ninah (baik formasi 8 rakaat + 3 Witir, maupun 20 rakaat + 3 Witir).",
      "Bacaan imam dibaca secara jahar (nyaring).",
      "Ditutup dengan Sholat Witir 3 rakaat (boleh 2+1 atau 3 sekaligus).",
    ],
  },
  {
    id: "ied",
    category: "sunnah-khusus",
    title: "Sholat Idul Fitri & Idul Adha",
    rakaat: "2 Rakaat (+ Khutbah Ied)",
    law: "Sunnah Muakkad",
    timing: "Pagi hari tanggal 1 Syawal (Idul Fitri) dan 10 Dzulhijjah (Idul Adha) setelah matahari naik sepenggalah.",
    summary:
      "Sholat hari raya tanpa adzan dan iqamah, memiliki 7 takbir tambahan pada rakaat pertama dan 5 takbir tambahan pada rakaat kedua.",
    niat: {
      arabic:
        "أُصَلِّيْ سُنَّةً لِعِيْدِ الْفِطْرِ / الْأَضْحَى رَكْعَتَيْنِ لِلّٰهِ تَعَالَى",
      speechArabic:
        "أُصَلِّيْ سُنَّةً لِعِيْدِ الْفِطْرِ أَوِ الْأَضْحَى رَكْعَتَيْنِ لِلّٰهِ تَعَالَى",
      latin:
        "Uṣallī sunnatan li'īdil-fiṭri / li'īdil-aḍḥā rak'ataini lillāhi ta'ālā.",
      translation:
        "Saya berniat sholat sunnah Idul Fitri / Idul Adha dua rakaat karena Allah Ta'ala.",
    },
    steps: [
      "Idul Fitri: disunnahkan makan kurma/makanan ringan sebelum berangkat. Idul Adha: disunnahkan menunda makan hingga selesai sholat.",
      "Tidak ada adzan, tidak ada iqamah, dan tidak ada sholat sunnah sebelum/sesudahnya di lapangan.",
      "Rakaat 1: Takbiratul Ihram + Doa Iftitah, lalu 7 kali takbir tambahan sambil mengangkat tangan. Di antara tiap takbir membaca tasbih.",
      "Lanjut baca Al-Fatihah, surah (dianjurkan Al-A'la / Qaf), ruku', i'tidal, dan 2x sujud.",
      "Rakaat 2: Bangkit dari sujud (takbir intiqal), lalu 5 kali takbir tambahan sambil membaca tasbih di sela takbir. Lanjut Al-Fatihah, surah (Al-Ghasyiyah / Al-Qamar), dan sempurnakan hingga salam.",
      "Dengarkan khutbah Ied setelah sholat selesai.",
    ],
    extraPrayer: {
      title: "Bacaan Tasbih di Antara Takbir Ied",
      arabic:
        "سُبْحَانَ اللّٰهِ وَالْحَمْدُ لِلّٰهِ وَلَا إِلٰهَ إِلَّا اللّٰهُ وَاللّٰهُ أَكْبَرُ",
      latin:
        "Subḥānallāhi wal-ḥamdulillāhi wa lā ilāha illallāhu wallāhu akbar.",
      translation:
        "Mahasuci Allah, segala puji bagi Allah, tiada tuhan selain Allah, dan Allah Mahabesar.",
    },
  },
  {
    id: "gerhana",
    category: "sunnah-khusus",
    title: "Sholat Gerhana (Kusuf Matahari & Khusuf Bulan)",
    rakaat: "2 Rakaat (Masing-masing 2x Ruku')",
    law: "Sunnah Muakkad",
    timing: "Selama fenomena gerhana matahari atau gerhana bulan berlangsung hingga selesai.",
    summary:
      "Sholat unik yang memiliki 2 kali berdiri (Al-Fatihah + surah) dan 2 kali ruku' dalam setiap satu rakaat, dilanjutkan khutbah singkat pengingat kebesaran Allah.",
    niat: {
      arabic:
        "أُصَلِّيْ سُنَّةً لِكُسُوْفِ الشَّمْسِ / لِخُسُوْفِ الْقَمَرِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى",
      speechArabic:
        "أُصَلِّيْ سُنَّةً لِكُسُوْفِ الشَّمْسِ أَوْ لِخُسُوْفِ الْقَمَرِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى",
      latin:
        "Uṣallī sunnatan likusūfisy-syamsi / likhusūfil-qamari rak'ataini lillāhi ta'ālā.",
      translation:
        "Saya berniat sholat sunnah Gerhana Matahari / Gerhana Bulan dua rakaat karena Allah Ta'ala.",
    },
    steps: [
      "Diserukan panggilan 'Ash-Shalatu Jami'ah' tanpa adzan dan iqamah.",
      "Rakaat 1: Takbiratul Ihram, Al-Fatihah & surah panjang, Ruku' pertama (lama), I'tidal.",
      "Setelah I'tidal TIDAK langsung sujud: melainkan membaca Al-Fatihah dan surah lagi (lebih pendek), lalu Ruku' kedua, I'tidal, baru kemudian Sujud 2x.",
      "Rakaat 2: Lakukan pola yang sama (2x berdiri membaca Al-Fatihah & surah, 2x ruku', 2x sujud), lalu Tasyahud Akhir dan Salam.",
      "Disunnahkan memperbanyak istighfar, doa, takbir, dan sedekah.",
    ],
  },
  {
    id: "istisqa",
    category: "sunnah-khusus",
    title: "Sholat Istisqa (Memohon Hujan)",
    rakaat: "2 Rakaat (+ Khutbah & Istighfar)",
    law: "Sunnah Muakkad",
    timing: "Saat terjadi kemarau panjang / kekeringan (dikerjakan di lapangan terbuka).",
    summary:
      "Sholat 2 rakaat berjamaah di tanah lapang dengan kerendahan hati untuk memohon turunnya hujan berkah dari Allah.",
    niat: {
      arabic: "أُصَلِّيْ سُنَّةَ الْاِسْتِسْقَاءِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى",
      latin: "Uṣallī sunnatal-istisqā'i rak'ataini lillāhi ta'ālā.",
      translation: "Saya berniat sholat sunnah Istisqa dua rakaat karena Allah Ta'ala.",
    },
    steps: [
      "Jamaah keluar ke lapangan dengan pakaian sederhana, penuh tawadhu, dan banyak beristighfar.",
      "Tata cara sholat 2 rakaatnya menyerupai Sholat Ied (7 takbir pada rakaat pertama dan 5 takbir pada rakaat kedua) dengan bacaan jahar.",
      "Setelah sholat, imam berkhutbah memperbanyak istighfar, membalikkan selendang/sorban sebagai isyarat harapan berubahnya keadaan, lalu berdoa menghadap kiblat.",
    ],
  },
  {
    id: "tasbih",
    category: "sunnah-khusus",
    title: "Sholat Tasbih",
    rakaat: "4 Rakaat (Total 300 Bacaan Tasbih)",
    law: "Sunnah",
    timing: "Kapan saja (siang 1x salam atau malam 2x salam) di luar waktu terlarang.",
    summary:
      "Sholat 4 rakaat yang di dalamnya membaca kalimat tasbih sebanyak 75 kali pada setiap rakaat (total 300 tasbih).",
    niat: {
      arabic: "أُصَلِّيْ سُنَّةَ التَّسْبِيْحِ أَرْبَعَ رَكَعَاتٍ / رَكْعَتَيْنِ لِلّٰهِ تَعَالَى",
      speechArabic: "أُصَلِّيْ سُنَّةَ التَّسْبِيْحِ أَرْبَعَ رَكَعَاتٍ أَوْ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى",
      latin: "Uṣallī sunnatat-tasbīḥi arba'a raka'ātin / rak'ataini lillāhi ta'ālā.",
      translation: "Saya berniat sholat sunnah Tasbih karena Allah Ta'ala.",
    },
    steps: [
      "Bacaan tasbihnya: 'Subḥānallāhi wal-ḥamdulillāhi wa lā ilāha illallāhu wallāhu akbar'.",
      "Dalam setiap rakaat dibaca 75 kali dengan rincian: 15x setelah membaca Al-Fatihah & surah (sebelum ruku'), 10x saat ruku', 10x saat i'tidal, 10x saat sujud pertama, 10x saat duduk di antara dua sujud, 10x saat sujud kedua, dan 10x saat duduk istirahat sebelum berdiri (atau sebelum tasyahud).",
      "Total 75 x 4 rakaat = 300 tasbih.",
    ],
  },

  // 5. MUSAFIR, JENAZAH & UDZUR
  {
    id: "jamak-qashar",
    category: "khusus-jenazah",
    title: "Sholat Jamak & Qashar (Musafir)",
    rakaat: "Qashar: 4 Rakaat menjadi 2 Rakaat",
    law: "Rukhsah",
    timing: "Saat sedang dalam perjalanan jauh (safar) minimal ±80–85 km dan bukan perjalanan maksiat.",
    summary:
      "Keringanan bagi musafir: Jamak (menggabungkan Dzuhur-Ashar atau Maghrib-Isya di satu waktu) dan Qashar (meringkas sholat 4 rakaat menjadi 2 rakaat). Subuh tidak boleh dijamak/diqashar, dan Maghrib tidak boleh diqashar.",
    niat: {
      arabic:
        "أُصَلِّيْ فَرْضَ الظُّهْرِ رَكْعَتَيْنِ قَصْرًا مَجْمُوْعًا إِلَيْهِ الْعَصْرُ لِلّٰهِ تَعَالَى",
      latin:
        "Uṣallī farḍaẓ-ẓuhri rak'ataini qaṣran majmū'an ilaihil-'aṣru lillāhi ta'ālā (contoh Jamak Taqdim Qashar Dzuhur-Ashar).",
      translation:
        "Saya berniat sholat fardhu Dzuhur dua rakaat secara qashar dan dijamak dengan Ashar karena Allah Ta'ala.",
    },
    steps: [
      "Jamak Taqdim: menggabungkan sholat di waktu pertama (Dzuhur+Ashar di waktu Dzuhur; Maghrib+Isya di waktu Maghrib). Niat jamak dilakukan pada sholat pertama dan dikerjakan berurutan (muwalah).",
      "Jamak Takhir: menggabungkan sholat di waktu kedua (Dzuhur+Ashar di waktu Ashar; Maghrib+Isya di waktu Isya). Niat menunda dilakukan sebelum waktu sholat pertama habis.",
      "Qashar: sholat Dzuhur, Ashar, dan Isya yang aslinya 4 rakaat diringkas menjadi 2 rakaat.",
      "Jika Jamak Qashar: Dzuhur 2 rakaat (salam), langsung berdiri Ashar 2 rakaat (salam). Untuk Maghrib-Isya: Maghrib tetap 3 rakaat (salam), langsung berdiri Isya 2 rakaat (salam).",
    ],
  },
  {
    id: "jenazah",
    category: "khusus-jenazah",
    title: "Sholat Jenazah (& Sholat Ghaib)",
    rakaat: "4 Takbir (Tanpa Ruku' & Sujud)",
    law: "Fardhu Kifayah",
    timing: "Setelah jenazah dimandikan dan dikafani sebelum dimakamkan (atau Sholat Ghaib jika jenazah berada di tempat jauh).",
    summary:
      "Sholat mendoakan sesama Muslim yang wafat dengan posisi berdiri penuh sepanjang 4 takbir tanpa ruku', sujud, maupun duduk tasyahud.",
    niat: {
      arabic:
        "أُصَلِّيْ عَلَى هٰذَا الْمَيِّتِ / هٰذِهِ الْمَيِّتَةِ أَرْبَعَ تَكْبِيْرَاتٍ فَرْضَ الْكِفَايَةِ لِلّٰهِ تَعَالَى",
      speechArabic:
        "أُصَلِّيْ عَلَى هٰذَا الْمَيِّتِ أَوْ هٰذِهِ الْمَيِّتَةِ أَرْبَعَ تَكْبِيْرَاتٍ فَرْضَ الْكِفَايَةِ لِلّٰهِ تَعَالَى",
      latin:
        "Uṣallī 'alā hāżal-mayyiti (laki-laki) / hāżihil-mayyitati (perempuan) arba'a takbīrātin farḍal-kifāyati lillāhi ta'ālā.",
      translation:
        "Saya berniat mensholatkan jenazah ini empat takbir fardhu kifayah karena Allah Ta'ala.",
    },
    steps: [
      "Posisi imam: sejajar dengan kepala jenazah laki-laki, atau sejajar dengan pinggang/tengah jenazah perempuan.",
      "Takbir ke-1: Membaca Surah Al-Fatihah (pelan).",
      "Takbir ke-2: Membaca Shalawat Nabi ('Allāhumma ṣalli 'alā Muḥammad wa 'alā āli Muḥammad...').",
      "Takbir ke-3: Membaca doa khusus jenazah (ganti akhiran '-hu' untuk laki-laki menjadi '-hā' untuk perempuan).",
      "Takbir ke-4: Membaca doa penutup ('Allāhumma lā taḥrimnā ajrahū wa lā taftinnā ba'dahū waghfir lanā wa lahū'), lalu Salam ke kanan dan ke kiri.",
    ],
    extraPrayer: {
      title: "Doa Takbir ke-3 Sholat Jenazah",
      arabic:
        "اَللّٰهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ وَعَافِهِ وَاعْفُ عَنْهُ، وَأَكْرِمْ نُزُلَهُ وَوَسِّعْ مَدْخَلَهُ",
      latin:
        "Allāhummaghfir lahū warḥamhu wa 'āfihī wa'fu 'anhu, wa akrim nuzulahū wa wassi' madkhalah... (untuk jenazah perempuan ganti 'lahū/hu' menjadi 'lahā/hā').",
      translation:
        "Ya Allah, ampunilah dia, rahmatilah dia, sejahterakanlah dan maafkanlah dia, muliakanlah tempat kembalinya dan lapangkanlah kuburnya.",
    },
  },
  {
    id: "orang-sakit",
    category: "khusus-jenazah",
    title: "Tata Cara Sholat Orang Sakit (Udzur)",
    rakaat: "Sesuai Sholat Fardhu",
    law: "Rukhsah",
    timing: "Selama berakal, kewajiban sholat tidak gugur dan dikerjakan sesuai kemampuan fisik.",
    summary:
      "Islam memberi kemudahan penuh bagi orang sakit: jika tidak mampu berdiri maka duduk; jika tidak mampu duduk maka berbaring miring; jika tidak mampu bergerak cukup dengan isyarat.",
    niat: {
      arabic: "نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالَى",
      latin: "Niat di dalam hati sesuai sholat fardhu yang dikerjakan.",
      translation: "Saya berniat sholat karena Allah Ta'ala.",
    },
    steps: [
      "Posisi Duduk (jika tidak sanggup berdiri): duduk bersila atau iftirasy menghadap kiblat. Untuk ruku' cukup menundukkan badan/kepala sedikit, dan untuk sujud menunduk lebih rendah (atau sujud normal jika mampu).",
      "Posisi Berbaring Miring (jika tidak sanggup duduk): berbaring di atas sisi kanan menghadap kiblat. Gerakan ruku' dan sujud dilakukan dengan isyarat anggukan kepala atau kedipan mata.",
      "Posisi Terlentang: jika tidak sanggup miring, kaki diarahkan ke kiblat dengan bantal menyangga kepala agar wajah menghadap kiblat.",
      "Bersuci saat sakit: jika tidak boleh kena air, boleh bertayamum. Jika tidak sanggup wudhu/tayamum sendiri, boleh dibantu orang lain atau tetap sholat menghormati waktu.",
    ],
  },
];

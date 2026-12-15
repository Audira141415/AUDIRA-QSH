export interface PrayerStepItem {
  step: number;
  title: string;
  status: "Rukun" | "Sunnah";
  posture: string;
  arabic: string;
  latin: string;
  translation: string;
  tip?: string;
  quranLink?: string;
}

export const PRAYER_STEPS: PrayerStepItem[] = [
  {
    step: 1,
    title: "Berdiri Tegak & Niat di Dalam Hati",
    status: "Rukun",
    posture:
      "Berdiri tegak menghadap kiblat bagi yang mampu, pandangan diarahkan ke tempat sujud dengan hati yang tenang (khusyuk).",
    arabic: "نَوَيْتُ أَنْ أُصَلِّيَ لِلّٰهِ تَعَالَى",
    latin: "Nawaitu an uṣalliya lillāhi ta'ālā (niat sesuai sholat yang dikerjakan di dalam hati).",
    translation: "Saya berniat sholat karena Allah Ta'ala.",
    tip: "Tempat niat adalah di dalam hati bersamaan dengan Takbiratul Ihram.",
  },
  {
    step: 2,
    title: "Takbiratul Ihram",
    status: "Rukun",
    posture:
      "Mengangkat kedua tangan sejajar bahu atau telinga (telapak tangan menghadap kiblat), lalu bersedekap di atas dada/pusar dengan tangan kanan di atas tangan kiri.",
    arabic: "اَللّٰهُ أَكْبَرُ",
    latin: "Allāhu akbar.",
    translation: "Allah Mahabesar.",
  },
  {
    step: 3,
    title: "Membaca Doa Iftitah",
    status: "Sunnah",
    posture: "Tetap berdiri tegak dan bersedekap setelah Takbiratul Ihram pada rakaat pertama.",
    arabic:
      "اَللّٰهُ أَكْبَرُ كَبِيْرًا وَالْحَمْدُ لِلّٰهِ كَثِيْرًا وَسُبْحَانَ اللّٰهِ بُكْرَةً وَأَصِيْلًا",
    latin:
      "Allāhu akbaru kabīrā, wal-ḥamdu lillāhi kaśīrā, wa subḥānallāhi bukrataw wa aṣīlā (atau membaca doa iftitah: Allāhumma bā'id bainī wa baina khaṭāyāya...).",
    translation:
      "Allah Mahabesar dengan sebesar-besarnya, segala puji bagi Allah dengan pujian yang banyak, dan Mahasuci Allah di waktu pagi dan petang.",
  },
  {
    step: 4,
    title: "Membaca Surah Al-Fatihah & Surah Pendek",
    status: "Rukun",
    posture:
      "Berdiri tegak membaca Al-Fatihah secara lengkap di setiap rakaat (wajib/rukun), dilanjutkan membaca ayat atau surah Al-Qur'an (sunnah pada rakaat ke-1 dan ke-2).",
    arabic:
      "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ ۝ اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ ۝ الرَّحْمٰنِ الرَّحِيْمِ ۝ مٰلِكِ يَوْمِ الدِّيْنِ ۝ اِيَّاكَ نَعْبُدُ وَاِيَّاكَ نَسْتَعِيْنُ ۝ اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ ۝ صِرَاطَ الَّذِيْنَ اَنْعَمْتَ عَلَيْهِمْ ەۙ غَيْرِ الْمَغْضُوْبِ عَلَيْهِمْ وَلَا الضَّاۤلِّيْنَ",
    latin:
      "Bismillāhir-raḥmānir-raḥīm. Al-ḥamdu lillāhi rabbil-'ālamīn. Ar-raḥmānir-raḥīm. Māliki yaumid-dīn. Iyyāka na'budu wa iyyāka nasta'īn. Ihdinaṣ-ṣirāṭal-mustaqīm. Ṣirāṭal-lażīna an'amta 'alaihim ghairil-magḍūbi 'alaihim wa laḍ-ḍāllīn (Āmīn).",
    translation:
      "Dengan nama Allah Yang Maha Pengasih, Maha Penyayang. Segala puji bagi Allah, Tuhan seluruh alam, Yang Maha Pengasih, Maha Penyayang, Pemilik hari pembalasan. Hanya kepada Engkaulah kami menyembah dan hanya kepada Engkaulah kami mohon pertolongan. Tunjukilah kami jalan yang lurus, (yaitu) jalan orang-orang yang telah Engkau beri nikmat kepadanya; bukan (jalan) mereka yang dimurkai, dan bukan (pula jalan) mereka yang sesat.",
    quranLink: "/quran/1",
    tip: "Ketuk tombol di bawah untuk membuka Surah Al-Fatihah beserta tafsir per ayat.",
  },
  {
    step: 5,
    title: "Ruku' dengan Thuma'ninah",
    status: "Rukun",
    posture:
      "Bertakbir sambil mengangkat tangan, lalu membungkukkan badan sehingga punggung dan kepala lurus rata (90°), kedua telapak tangan memegang lutut dengan jari agak direnggangkan.",
    arabic: "سُبْحَانَ رَبِّيَ الْعَظِيْمِ وَبِحَمْدِهِ",
    latin: "Subḥāna rabbiyal-'aẓīmi wa biḥamdih (dibaca 3x).",
    translation: "Mahasuci Tuhanku Yang Mahaagung dan segala puji bagi-Nya.",
  },
  {
    step: 6,
    title: "I'tidal (Bangkit dari Ruku')",
    status: "Rukun",
    posture:
      "Bangkit berdiri tegak kembali sambil mengangkat kedua tangan sejajar bahu atau telinga hingga tenang (thuma'ninah).",
    arabic:
      "سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ ۝ رَبَّنَا وَلَكَ الْحَمْدُ",
    latin:
      "Sami'allāhu liman ḥamidah. Rabbanā wa lakal-ḥamd (hamdan kaśīran ṭayyiban mubārakan fīh).",
    translation:
      "Allah Maha Mendengar orang yang memuji-Nya. Ya Tuhan kami, hanya bagi-Mu segala puji.",
  },
  {
    step: 7,
    title: "Sujud Pertama dengan Thuma'ninah",
    status: "Rukun",
    posture:
      "Bertakbir tanpa mengangkat tangan, turun bersujud dengan meletakkan 7 anggota sujud di lantai: dahi bersama hidung, dua telapak tangan, dua lutut, dan ujung jari kedua kaki menghadap kiblat.",
    arabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ",
    latin: "Subḥāna rabbiyal-a'lā wa biḥamdih (dibaca 3x).",
    translation: "Mahasuci Tuhanku Yang Mahatinggi dan segala puji bagi-Nya.",
  },
  {
    step: 8,
    title: "Duduk di Antara Dua Sujud (Iftirasy)",
    status: "Rukun",
    posture:
      "Bangkit bertakbir lalu duduk iftirasy (duduk di atas telapak kaki kiri, telapak kaki kanan ditegakkan dengan ujung jari menghadap kiblat), kedua tangan di atas paha.",
    arabic:
      "رَبِّ اغْفِرْ لِيْ وَارْحَمْنِيْ وَاجْبُرْنِيْ وَارْفَعْنِيْ وَارْزُقْنِيْ وَاهْدِنِيْ وَعَافِنِيْ وَاعْفُ عَنِّيْ",
    latin:
      "Rabbighfir lī, warḥamnī, wajburnī, warfa'nī, warzuqnī, wahdinī, wa 'āfinī, wa'fu 'annī.",
    translation:
      "Ya Tuhanku, ampunilah aku, rahmatilah aku, cukupkanlah kekuranganku, angkatlah derajatku, berilah aku rezeki, berilah aku petunjuk, sehatkanlah aku, dan maafkanlah aku.",
  },
  {
    step: 9,
    title: "Sujud Kedua",
    status: "Rukun",
    posture:
      "Bertakbir lalu melakukan sujud kedua dengan posisi dan bacaan yang sama seperti sujud pertama, kemudian bangkit berdiri untuk rakaat berikutnya (atau duduk tasyahud pada rakaat ke-2/akhir).",
    arabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ",
    latin: "Subḥāna rabbiyal-a'lā wa biḥamdih (dibaca 3x).",
    translation: "Mahasuci Tuhanku Yang Mahatinggi dan segala puji bagi-Nya.",
  },
  {
    step: 10,
    title: "Tasyahud Awal (Rakaat ke-2 Sholat 3/4 Rakaat)",
    status: "Sunnah",
    posture:
      "Duduk iftirasy setelah sujud kedua di rakaat ke-2. Tangan kiri di atas lutut kiri, tangan kanan mengepal sambil menunjuk dengan jari telunjuk saat membaca syahadat.",
    arabic:
      "اَلتَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلّٰهِ، اَلسَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ، اَلسَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللّٰهِ الصَّالِحِيْنَ، أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُوْلُ اللّٰهِ",
    latin:
      "At-taḥiyyātul-mubārakātuṣ-ṣalawātuṭ-ṭayyibātu lillāh, as-salāmu 'alaika ayyuhan-nabiyyu wa raḥmatullāhi wa barakātuh, as-salāmu 'alainā wa 'alā 'ibādillāhiṣ-ṣāliḥīn, asyhadu an lā ilāha illallāh wa asyhadu anna Muḥammadar rasūlullāh.",
    translation:
      "Segala kehormatan, keberkahan, rahmat, dan kebaikan adalah milik Allah. Keselamatan atasmu wahai Nabi beserta rahmat dan berkah Allah. Keselamatan atas kami dan hamba-hamba Allah yang shalih. Aku bersaksi tiada tuhan selain Allah dan Muhammad utusan Allah.",
  },
  {
    step: 11,
    title: "Tasyahud Akhir & Shalawat Ibrahimiyah",
    status: "Rukun",
    posture:
      "Duduk tawarruk pada rakaat terakhir (kaki kiri dimasukkan di bawah kaki kanan yang ditegakkan, pantat menempel lantai), membaca Tasyahud lalu Shalawat Nabi.",
    arabic:
      "اَللّٰهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيْمَ وَعَلَى آلِ إِبْرَاهِيْمَ إِنَّكَ حَمِيْدٌ مَجِيْدٌ",
    latin:
      "Allāhumma ṣalli 'alā Muḥammad wa 'alā āli Muḥammad kamā ṣallaita 'alā Ibrāhīm wa 'alā āli Ibrāhīm innaka ḥamīdum majīd (dilanjutkan Wa bārik 'alā Muḥammad...).",
    translation:
      "Ya Allah, limpahkanlah rahmat atas Nabi Muhammad dan keluarganya sebagaimana Engkau melimpahkan rahmat atas Nabi Ibrahim dan keluarganya. Sesungguhnya Engkau Maha Terpuji lagi Maha Mulia.",
  },
  {
    step: 12,
    title: "Doa Perlindungan Sebelum Salam",
    status: "Sunnah",
    posture: "Tetap dalam posisi duduk tasyahud akhir sebelum menoleh untuk salam.",
    arabic:
      "اَللّٰهُمَّ إِنِّيْ أَعُوْذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ، وَمِنْ عَذَابِ الْقَبْرِ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ، وَمِنْ شَرِّ فِتْنَةِ الْمَسِيْحِ الدَّجَّالِ",
    latin:
      "Allāhumma innī a'ūżu bika min 'ażābi jahannam, wa min 'ażābil-qabr, wa min fitnatil-maḥyā wal-mamāt, wa min syarri fitnatil-masīḥid-dajjāl.",
    translation:
      "Ya Allah, aku berlindung kepada-Mu dari azab neraka Jahannam, azab kubur, fitnah kehidupan dan kematian, serta keburukan fitnah Al-Masih Dajjal.",
  },
  {
    step: 13,
    title: "Salam ke Kanan dan ke Kiri",
    status: "Rukun",
    posture:
      "Menoleh ke kanan hingga pipi kanan terlihat dari belakang sambil mengucap salam (rukun), lalu menoleh ke kiri sambil mengucap salam (sunnah).",
    arabic: "اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ",
    latin: "As-salāmu 'alaikum wa raḥmatullāh (wa barakātuh).",
    translation: "Semoga keselamatan dan rahmat Allah tercurah atas kalian.",
  },
];

export const WUDHU_STEPS = [
  "Membaca Bismillah dan berniat wudhu di dalam hati karena Allah Ta'ala.",
  "Mencuci kedua telapak tangan hingga pergelangan (3x).",
  "Berkumur-kumur dan menghirup air ke hidung (istinsyaq) lalu mengeluarkannya (3x).",
  "Membasuh seluruh wajah dari tempat tumbuh rambut dahi hingga dagu, dan telinga kanan ke telinga kiri (3x) — Rukun.",
  "Membasuh kedua tangan dari ujung jari hingga siku, mendahulukan yang kanan (3x) — Rukun.",
  "Mengusap sebagian atau seluruh kepala dengan air (1x) — Rukun, dilanjutkan mengusap kedua telinga.",
  "Membasuh kedua kaki hingga mata kaki beserta sela-sela jari, mendahulukan yang kanan (3x) — Rukun.",
  "Tertib (berurutan tanpa melompati rukun wudhu) — Rukun.",
  "Membaca doa setelah wudhu sambil menghadap kiblat.",
];

export const WUDHU_AFTER_PRAYER = {
  arabic:
    "أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُوْلُهُ، اَللّٰهُمَّ اجْعَلْنِيْ مِنَ التَّوَّابِيْنَ وَاجْعَلْنِيْ مِنَ الْمُتَطَهِّرِيْنَ",
  latin:
    "Asyhadu an lā ilāha illallāhu waḥdahū lā syarīka lah, wa asyhadu anna Muḥammadan 'abduhū wa rasūluh. Allāhummaj'alnī minat-tawwābīna waj'alnī minal-mutaṭahhirīn.",
  translation:
    "Aku bersaksi tiada tuhan selain Allah semata tiada sekutu bagi-Nya, dan Muhammad adalah hamba serta utusan-Nya. Ya Allah, jadikanlah aku termasuk orang-orang yang bertaubat dan orang-orang yang menyucikan diri.",
};

export const TAYAMUM_STEPS = [
  "Berniat tayamum karena Allah (pengganti wudhu saat tidak ada air atau sakit yang tidak boleh terkena air).",
  "Membaca Bismillah lalu menepukkan kedua telapak tangan ke debu yang suci satu kali.",
  "Meniup tipis debu di telapak tangan, lalu mengusapkan ke seluruh wajah satu kali.",
  "Mengusap kedua punggung tangan kanan dan kiri hingga pergelangan tangan dengan debu yang suci.",
];

export const SYARAT_SAH_SHOLAT = [
  "Suci dari hadats kecil (berwudhu) dan hadats besar (mandi wajib).",
  "Suci badan, pakaian, dan tempat sholat dari najis.",
  "Menutup aurat (laki-laki: antara pusar hingga lutut; perempuan: seluruh tubuh kecuali wajah dan telapak tangan).",
  "Telah masuk waktu sholat yang dituju.",
  "Menghadap arah Kiblat.",
  "Mengetahui tata cara pelaksanaan dan membedakan rukun serta sunnahnya.",
];

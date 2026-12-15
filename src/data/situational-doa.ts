export type SituationalCategoryId =
  | "perjalanan"
  | "rumah-masjid"
  | "cuaca"
  | "makan"
  | "kerja-belajar"
  | "tidur"
  | "kesehatan"
  | "keluarga";

export interface SituationalDoaItem {
  id: string;
  categoryId: SituationalCategoryId;
  title: string;
  kapanDibaca: string;
  arabic: string;
  latin: string;
  translation: string;
  source: string;
  featured?: boolean;
}

export interface SituationalDoaCategory {
  id: SituationalCategoryId;
  title: string;
  shortTitle: string;
  subtitle: string;
  accent: "accent" | "gold";
  items: SituationalDoaItem[];
}

export const SITUATIONAL_DOA_CATEGORIES: SituationalDoaCategory[] = [
  {
    id: "perjalanan",
    title: "Perjalanan & Safar",
    shortTitle: "Perjalanan",
    subtitle: "Doa naik kendaraan, safar jauh, masuk kota baru, dan pulang ke rumah",
    accent: "accent",
    items: [
      {
        id: "safar-naik-kendaraan",
        categoryId: "perjalanan",
        title: "Doa Naik Kendaraan (Darat / Udara)",
        kapanDibaca:
          "Dibaca saat duduk di kendaraan (motor, mobil, kereta, atau pesawat), diawali Bismillah 3x lalu Alhamdulillah.",
        arabic:
          "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هٰذَا وَمَا كُنَّا لَهُ مُقْرِنِيْنَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُوْنَ",
        latin:
          "Subḥānallażī sakhkhara lanā hāżā wa mā kunnā lahū muqrinīn, wa innā ilā rabbinā lamunqalibūn.",
        translation:
          "Mahasuci Allah yang telah menundukkan semua ini bagi kami padahal kami sebelumnya tidak mampu menguasainya, dan sesungguhnya kami akan kembali kepada Tuhan kami.",
        source: "QS. Az-Zukhruf: 13–14 · HR. Abu Dawud & Tirmidzi",
        featured: true,
      },
      {
        id: "safar-lengkap",
        categoryId: "perjalanan",
        title: "Doa Safar Lengkap (Bepergian Jauh)",
        kapanDibaca:
          "Dibaca saat memulai perjalanan jauh (safar) setelah bertakbir 3 kali di atas kendaraan.",
        arabic:
          "اَللّٰهُ أَكْبَرُ، اَللّٰهُ أَكْبَرُ، اَللّٰهُ أَكْبَرُ، سُبْحَانَ الَّذِي سَخَّرَ لَنَا هٰذَا وَمَا كُنَّا لَهُ مُقْرِنِيْنَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُوْنَ، اَللّٰهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هٰذَا الْبِرَّ وَالتَّقْوَى، وَمِنَ الْعَمَلِ مَا تَرْضَى، اَللّٰهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هٰذَا وَاطْوِ عَنَّا بُعْدَهُ، اَللّٰهُمَّ أَنْتَ الصَّاحِبُ فِي السَّفَرِ وَالْخَلِيْفَةُ فِي الْأَهْلِ، اَللّٰهُمَّ إِنِّي أَعُوْذُ بِكَ مِنْ وَعْثَاءِ السَّفَرِ وَكَآبَةِ الْمَنْظَرِ وَسُوْءِ الْمُنْقَلَبِ فِي الْمَالِ وَالْأَهْلِ",
        latin:
          "Allāhu akbar (3x). Subḥānallażī sakhkhara lanā hāżā wa mā kunnā lahū muqrinīn, wa innā ilā rabbinā lamunqalibūn. Allāhumma innā nas'aluka fī safarinā hāżal-birra wat-taqwā, wa minal-'amali mā tarḍā. Allāhumma hawwin 'alainā safaranā hāżā waṭwi 'annā bu'dah. Allāhumma antaṣ-ṣāḥibu fis-safari wal-khalīfatu fil-ahl. Allāhumma innī a'ūżu bika min wa'śā'is-safar wa ka'ābatil-manẓar wa sū'il-munqalabi fil-māli wal-ahl.",
        translation:
          "Allah Mahabesar (3x). Mahasuci Dzat yang menundukkan kendaraan ini untuk kami... Ya Allah, kami memohon kebaikan dan ketakwaan dalam perjalanan ini, serta amal yang Engkau ridhai. Mudahkanlah perjalanan kami dan dekatkanlah jaraknya. Engkaulah pendamping dalam safar dan penjaga keluarga yang ditinggal. Aku berlindung kepada-Mu dari beratnya safar, pemandangan yang menyedihkan, dan keburukan saat kembali pada harta dan keluarga.",
        source: "HR. Muslim no. 1342",
        featured: true,
      },
      {
        id: "safar-kapal-laut",
        categoryId: "perjalanan",
        title: "Doa Naik Kapal / Perjalanan Laut",
        kapanDibaca:
          "Dibaca saat menaiki kapal laut, feri, atau perahu penyeberangan (Doa Nabi Nuh AS).",
        arabic:
          "بِسْمِ اللّٰهِ مَجْرٖهَا وَمُرْسٰىهَاۗ إِنَّ رَبِّيْ لَغَفُوْرٌ رَّحِيْمٌ",
        latin: "Bismillāhi majrēhā wa mursāhā, inna rabbī laghafūrur raḥīm.",
        translation:
          "Dengan nama Allah di waktu berlayar dan berlabuhnya. Sesungguhnya Tuhanku benar-benar Maha Pengampun lagi Maha Penyayang.",
        source: "QS. Hud: 41",
      },
      {
        id: "safar-masuk-kota",
        categoryId: "perjalanan",
        title: "Doa Memasuki Kota atau Daerah Baru",
        kapanDibaca:
          "Dibaca ketika memasuki kota tujuan, kampung halaman, atau wilayah baru.",
        arabic:
          "اَللّٰهُمَّ رَبَّ السَّمٰوَاتِ السَّبْعِ وَمَا أَظْلَلْنَ، وَرَبَّ الْأَرَضِيْنَ السَّبْعِ وَمَا أَقْلَلْنَ، وَرَبَّ الشَّيَاطِيْنِ وَمَا أَضْلَلْنَ، وَرَبَّ الرِّيَاحِ وَمَا ذَرَيْنَ، فَإِنَّا نَسْأَلُكَ خَيْرَ هٰذِهِ الْقَرْيَةِ وَخَيْرَ أَهْلِهَا وَخَيْرَ مَا فِيْهَا، وَنَعُوْذُ بِكَ مِنْ شَرِّهَا وَشَرِّ أَهْلِهَا وَشَرِّ مَا فِيْهَا",
        latin:
          "Allāhumma rabbas-samāwātis-sab'i wa mā aẓlalna, wa rabbal-araḍīnas-sab'i wa mā aqlalna, wa rabbasy-syayāṭīni wa mā aḍlalna, wa rabbar-riyāḥi wa mā żaraina, fa innā nas'aluka khaira hāżihil-qaryati wa khaira ahlihā wa khaira mā fīhā, wa na'ūżu bika min syarrihā wa syarri ahlihā wa syarri mā fīhā.",
        translation:
          "Ya Allah, Tuhan tujuh langit dan apa yang dinaunginya, Tuhan tujuh bumi dan apa yang dikandungnya... Sesungguhnya kami memohon kepada-Mu kebaikan negeri ini, kebaikan penduduknya, dan kebaikan yang ada di dalamnya; dan kami berlindung kepada-Mu dari keburukannya, keburukan penduduknya, dan keburukan yang ada di dalamnya.",
        source: "HR. An-Nasa'i & Ibnu Hibban",
      },
      {
        id: "safar-pulang",
        categoryId: "perjalanan",
        title: "Doa Pulang dari Bepergian",
        kapanDibaca:
          "Dibaca saat dalam perjalanan pulang atau setibanya kembali di rumah dengan selamat.",
        arabic:
          "آيِبُوْنَ تَائِبُوْنَ عَابِدُوْنَ لِرَبِّنَا حَامِدُوْنَ",
        latin: "Āyibūna tā'ibūna 'ābidūna lirabbinā ḥāmidūn.",
        translation:
          "Kami kembali dengan bertaubat, beribadah, dan memuji kepada Tuhan kami.",
        source: "HR. Muslim",
      },
    ],
  },
  {
    id: "rumah-masjid",
    title: "Rumah & Masjid",
    shortTitle: "Rumah & Masjid",
    subtitle: "Penjagaan saat keluar-masuk rumah dan memohon rahmat di masjid",
    accent: "gold",
    items: [
      {
        id: "keluar-rumah",
        categoryId: "rumah-masjid",
        title: "Doa Keluar Rumah",
        kapanDibaca:
          "Dibaca setiap melangkah keluar rumah agar diberi petunjuk, kecukupan, dan perlindungan.",
        arabic:
          "بِسْمِ اللّٰهِ تَوَكَّلْتُ عَلَى اللّٰهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ",
        latin:
          "Bismillāhi tawakkaltu 'alallāh, wa lā ḥaula wa lā quwwata illā billāh.",
        translation:
          "Dengan nama Allah, aku bertawakal kepada Allah. Tiada daya dan upaya melainkan dengan pertolongan Allah.",
        source: "HR. Abu Dawud & Tirmidzi",
        featured: true,
      },
      {
        id: "masuk-rumah",
        categoryId: "rumah-masjid",
        title: "Doa Masuk Rumah",
        kapanDibaca:
          "Dibaca sebelum masuk ke dalam rumah, kemudian mengucapkan salam kepada penghuni rumah.",
        arabic:
          "بِسْمِ اللّٰهِ وَلَجْنَا، وَبِسْمِ اللّٰهِ خَرَجْنَا، وَعَلَى رَبِّنَا تَوَكَّلْنَا",
        latin:
          "Bismillāhi walajnā, wa bismillāhi kharajnā, wa 'alā rabbinā tawakkalnā.",
        translation:
          "Dengan nama Allah kami masuk, dengan nama Allah kami keluar, dan kepada Tuhan kami, kami bertawakal.",
        source: "HR. Abu Dawud",
        featured: true,
      },
      {
        id: "masuk-masjid",
        categoryId: "rumah-masjid",
        title: "Doa Masuk Masjid",
        kapanDibaca: "Dibaca sambil mendahulukan kaki kanan saat memasuki masjid.",
        arabic: "اَللّٰهُمَّ افْتَحْ لِيْ أَبْوَابَ رَحْمَتِكَ",
        latin: "Allāhummaf-taḥ lī abwāba raḥmatik.",
        translation: "Ya Allah, bukakanlah untukku pintu-pintu rahmat-Mu.",
        source: "HR. Muslim",
      },
      {
        id: "keluar-masjid",
        categoryId: "rumah-masjid",
        title: "Doa Keluar Masjid",
        kapanDibaca: "Dibaca sambil mendahulukan kaki kiri saat keluar dari masjid.",
        arabic: "اَللّٰهُمَّ إِنِّيْ أَسْأَلُكَ مِنْ فَضْلِكَ",
        latin: "Allāhumma innī as'aluka min faḍlik.",
        translation: "Ya Allah, sesungguhnya aku memohon karunia dari-Mu.",
        source: "HR. Muslim",
      },
    ],
  },
  {
    id: "cuaca",
    title: "Hujan & Cuaca",
    shortTitle: "Hujan & Cuaca",
    subtitle: "Doa turun hujan penuh berkah, hujan lebat, reda, dan saat petir",
    accent: "accent",
    items: [
      {
        id: "turun-hujan",
        categoryId: "cuaca",
        title: "Doa Ketika Turun Hujan",
        kapanDibaca:
          "Dibaca saat hujan mulai turun (termasuk waktu mustajab untuk berdoa).",
        arabic: "اَللّٰهُمَّ صَيِّبًا نَافِعًا",
        latin: "Allāhumma ṣayyiban nāfi'ā.",
        translation: "Ya Allah, turunkanlah hujan yang membawa manfaat.",
        source: "HR. Bukhari",
        featured: true,
      },
      {
        id: "hujan-lebat",
        categoryId: "cuaca",
        title: "Doa Saat Hujan Lebat / Takut Bahaya",
        kapanDibaca:
          "Dibaca ketika hujan turun sangat deras, angin kencang, atau dikhawatirkan menimbulkan banjir.",
        arabic:
          "اَللّٰهُمَّ حَوَالَيْنَا وَلَا عَلَيْنَا، اَللّٰهُمَّ عَلَى الْآكَامِ وَالظِّرَابِ وَبُطُوْنِ الْأَوْدِيَةِ وَمَنَابِتِ الشَّجَرِ",
        latin:
          "Allāhumma ḥawālainā wa lā 'alainā. Allāhumma 'alal-ākāmi waẓ-ẓirābi wa buṭūnil-audiyati wa manābitisy-syajar.",
        translation:
          "Ya Allah, turunkanlah hujan di sekitar kami dan jangan menjadi musibah bagi kami. Ya Allah, turunkanlah di dataran tinggi, bukit-bukit, lembah-lembah, dan tempat tumbuhnya pepohonan.",
        source: "HR. Bukhari & Muslim",
        featured: true,
      },
      {
        id: "hujan-reda",
        categoryId: "cuaca",
        title: "Doa Setelah Hujan Reda",
        kapanDibaca: "Dibaca setelah hujan berhenti sebagai bentuk syukur atas nikmat Allah.",
        arabic: "مُطِرْنَا بِفَضْلِ اللّٰهِ وَرَحْمَتِهِ",
        latin: "Muṭirnā bifaḍlillāhi wa raḥmatih.",
        translation: "Kami diberi hujan karena karunia dan rahmat Allah.",
        source: "HR. Bukhari & Muslim",
      },
      {
        id: "mendengar-petir",
        categoryId: "cuaca",
        title: "Doa Ketika Mendengar Petir / Halilintar",
        kapanDibaca: "Dibaca ketika terdengar suara guruh atau petir menggelegar.",
        arabic:
          "سُبْحَانَ الَّذِيْ يُسَبِّحُ الرَّعْدُ بِحَمْدِهِ وَالْمَلَائِكَةُ مِنْ خِيْفَتِهِ",
        latin:
          "Subḥānallażī yusabbiḥur-ra'du biḥamdihī wal-malā'ikatu min khīfatih.",
        translation:
          "Mahasuci Dzat yang petir bertasbih dengan memuji-Nya, dan para malaikat pun bertasbih karena takut kepada-Nya.",
        source: "HR. Malik dalam Al-Muwaththa'",
      },
    ],
  },
  {
    id: "makan",
    title: "Makan & Minum",
    shortTitle: "Makan",
    subtitle: "Keberkahan sebelum, sesudah makan, jika lupa, dan doa bagi tuan rumah",
    accent: "gold",
    items: [
      {
        id: "sebelum-makan",
        categoryId: "makan",
        title: "Doa Sebelum Makan",
        kapanDibaca:
          "Dibaca dengan tangan kanan sebelum menyantap makanan atau minuman.",
        arabic:
          "بِسْمِ اللّٰهِ، اَللّٰهُمَّ بَارِكْ لَنَا فِيْمَا رَزَقْتَنَا وَقِنَا عَذَابَ النَّارِ",
        latin:
          "Bismillāh. Allāhumma bārik lanā fīmā razaqtanā wa qinā 'ażāban-nār.",
        translation:
          "Dengan nama Allah. Ya Allah, berkahilah kami pada rezeki yang telah Engkau anugerahkan kepada kami dan lindungilah kami dari siksa neraka.",
        source: "HR. Bukhari, Muslim & Ibnu Sunni",
        featured: true,
      },
      {
        id: "sesudah-makan",
        categoryId: "makan",
        title: "Doa Sesudah Makan",
        kapanDibaca: "Dibaca setelah selesai makan atau minum sebagai bentuk syukur.",
        arabic:
          "اَلْحَمْدُ لِلّٰهِ الَّذِيْ أَطْعَمَنِيْ هٰذَا وَرَزَقَنِيْهِ مِنْ غَيْرِ حَوْلٍ مِنِّيْ وَلَا قُوَّةٍ",
        latin:
          "Alḥamdulillāhillażī aṭ'amanī hāżā wa razaqanīhi min ghairi ḥaulin minnī wa lā quwwah.",
        translation:
          "Segala puji bagi Allah yang telah memberiku makan ini dan mengaruniakannya kepadaku tanpa daya dan kekuatan dariku.",
        source: "HR. Abu Dawud & Tirmidzi",
        featured: true,
      },
      {
        id: "lupa-bismillah",
        categoryId: "makan",
        title: "Doa Jika Lupa Membaca Bismillah",
        kapanDibaca:
          "Dibaca ketika baru teringat belum membaca Bismillah di tengah-tengah makan.",
        arabic: "بِسْمِ اللّٰهِ فِيْ أَوَّلِهِ وَآخِرِهِ",
        latin: "Bismillāhi fī awwalihī wa ākhirih.",
        translation: "Dengan nama Allah pada awal dan akhirnya.",
        source: "HR. Abu Dawud & Tirmidzi",
      },
      {
        id: "doa-tuan-rumah",
        categoryId: "makan",
        title: "Doa untuk Pemberi Makan / Tuan Rumah",
        kapanDibaca:
          "Dibaca untuk mendoakan tuan rumah atau orang yang mentraktir/menjamu makanan.",
        arabic:
          "اَللّٰهُمَّ بَارِكْ لَهُمْ فِيْمَا رَزَقْتَهُمْ، وَاغْفِرْ لَهُمْ وَارْحَمْهُمْ",
        latin:
          "Allāhumma bārik lahum fīmā razaqtahum, waghfir lahum warḥamhum.",
        translation:
          "Ya Allah, berkahilah mereka pada rezeki yang Engkau berikan kepada mereka, ampunilah mereka, dan rahmatilah mereka.",
        source: "HR. Muslim",
      },
    ],
  },
  {
    id: "kerja-belajar",
    title: "Kerja, Ujian & Rezeki",
    shortTitle: "Kerja & Ujian",
    subtitle: "Kelapangan hati saat ujian, kerja, berdagang, dan menghadapi kesulitan",
    accent: "accent",
    items: [
      {
        id: "doa-ujian-musa",
        categoryId: "kerja-belajar",
        title: "Doa Dimudahkan Urusan & Ujian",
        kapanDibaca:
          "Dibaca sebelum presentasi, wawancara, ujian, atau tugas penting agar diberi kelapangan dan kelancaran lisan.",
        arabic:
          "رَبِّ اشْرَحْ لِيْ صَدْرِيْ، وَيَسِّرْ لِيْ أَمْرِيْ، وَاحْلُلْ عُقْدَةً مِنْ لِسَانِيْ، يَفْقَهُوْا قَوْلِيْ",
        latin:
          "Rabbisyraḥ lī ṣadrī, wa yassir lī amrī, waḥlul 'uqdatam mil lisānī, yafqahū qaulī.",
        translation:
          "Ya Tuhanku, lapangkanlah dadaku, mudahkanlah untukku urusanku, dan lepaskanlah kekakuan dari lidahku agar mereka mengerti perkataanku.",
        source: "QS. Taha: 25–28",
        featured: true,
      },
      {
        id: "ilmu-rezeki-halal",
        categoryId: "kerja-belajar",
        title: "Doa Ilmu Bermanfaat & Rezeki Halal",
        kapanDibaca:
          "Dibaca setiap pagi atau sebelum memulai aktivitas kerja dan belajar.",
        arabic:
          "اَللّٰهُمَّ إِنِّيْ أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
        latin:
          "Allāhumma innī as'aluka 'ilman nāfi'an, wa rizqan ṭayyiban, wa 'amalan mutaqabbalā.",
        translation:
          "Ya Allah, sesungguhnya aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang halal lagi baik, dan amal yang diterima.",
        source: "HR. Ibnu Majah",
        featured: true,
      },
      {
        id: "urusan-sulit",
        categoryId: "kerja-belajar",
        title: "Doa Saat Menghadapi Urusan Sulit",
        kapanDibaca:
          "Dibaca ketika menghadapi pekerjaan rumit, masalah mendesak, atau jalan buntu.",
        arabic:
          "اَللّٰهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا",
        latin:
          "Allāhumma lā sahla illā mā ja'altahū sahlā, wa anta taj'alul-ḥazna iżā syi'ta sahlā.",
        translation:
          "Ya Allah, tiada kemudahan kecuali yang Engkau jadikan mudah, dan Engkau menjadikan kesulitan itu mudah apabila Engkau menghendakinya.",
        source: "HR. Ibnu Hibban",
      },
      {
        id: "masuk-pasar",
        categoryId: "kerja-belajar",
        title: "Doa Masuk Pasar / Tempat Usaha",
        kapanDibaca:
          "Dibaca saat memasuki pasar, pusat perbelanjaan, atau tempat berniaga.",
        arabic:
          "لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، يُحْيِيْ وَيُمِيْتُ وَهُوَ حَيٌّ لَا يَمُوْتُ، بِيَدِهِ الْخَيْرُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيْرٌ",
        latin:
          "Lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamd, yuḥyī wa yumītu wa huwa ḥayyun lā yamūt, biyadihil-khair, wa huwa 'alā kulli syai'in qadīr.",
        translation:
          "Tiada tuhan selain Allah semata tiada sekutu bagi-Nya. Milik-Nya kerajaan dan segala pujian. Dia menghidupkan dan mematikan, dan Dia Mahahidup tidak pernah mati. Di tangan-Nya segala kebaikan dan Dia Mahakuasa atas segala sesuatu.",
        source: "HR. Tirmidzi",
      },
    ],
  },
  {
    id: "tidur",
    title: "Tidur & Bangun",
    shortTitle: "Tidur",
    subtitle: "Doa menjelang tidur, saat terjaga malam hari, dan syukur bangun pagi",
    accent: "gold",
    items: [
      {
        id: "sebelum-tidur",
        categoryId: "tidur",
        title: "Doa Sebelum Tidur",
        kapanDibaca:
          "Dibaca dalam keadaan berwudhu sambil berbaring miring ke kanan sebelum memejamkan mata.",
        arabic: "بِاسْمِكَ اللّٰهُمَّ أَمُوْتُ وَأَحْيَا",
        latin: "Bismikallāhumma amūtu wa aḥyā.",
        translation: "Dengan nama-Mu ya Allah, aku mati dan aku hidup.",
        source: "HR. Bukhari",
        featured: true,
      },
      {
        id: "bangun-tidur",
        categoryId: "tidur",
        title: "Doa Bangun Tidur",
        kapanDibaca: "Dibaca segera saat membuka mata di pagi hari.",
        arabic:
          "اَلْحَمْدُ لِلّٰهِ الَّذِيْ أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُوْرُ",
        latin:
          "Alḥamdulillāhillażī aḥyānā ba'da mā amātanā wa ilaihin-nusyūr.",
        translation:
          "Segala puji bagi Allah yang telah menghidupkan kami setelah mematikan kami, dan kepada-Nya kami kembali.",
        source: "HR. Bukhari",
        featured: true,
      },
      {
        id: "terbangun-malam",
        categoryId: "tidur",
        title: "Doa Saat Gelisah atau Terjaga Malam",
        kapanDibaca:
          "Dibaca ketika sulit tidur, kaget, atau merasa cemas saat terbangun di malam hari.",
        arabic:
          "أَعُوْذُ بِكَلِمَاتِ اللّٰهِ التَّامَّاتِ مِنْ غَضَبِهِ وَعِقَابِهِ وَشَرِّ عِبَادِهِ وَمِنْ هَمَزَاتِ الشَّيَاطِيْنِ وَأَنْ يَحْضُرُوْنِ",
        latin:
          "A'ūżu bikalimātillāhit-tāmmāti min ghaḍabihī wa 'iqābihī wa syarri 'ibādih, wa min hamazātisy-syayāṭīni wa ay yaḥḍurūn.",
        translation:
          "Aku berlindung dengan kalimat Allah yang sempurna dari murka dan siksa-Nya, dari kejahatan hamba-hamba-Nya, serta dari bisikan setan dan kedatangan mereka kepadaku.",
        source: "HR. Abu Dawud & Tirmidzi",
      },
    ],
  },
  {
    id: "kesehatan",
    title: "Sakit & Perlindungan",
    shortTitle: "Kesehatan",
    subtitle: "Doa menjenguk orang sakit, kesembuhan, nyeri tubuh, dan perlindungan diri",
    accent: "accent",
    items: [
      {
        id: "jenguk-sakit",
        categoryId: "kesehatan",
        title: "Doa Menjenguk Orang Sakit",
        kapanDibaca:
          "Dibaca untuk menenangkan dan mendoakan saudara/teman yang sedang sakit.",
        arabic: "لَا بَأْسَ طَهُوْرٌ إِنْ شَاءَ اللّٰهُ",
        latin: "Lā ba'sa ṭahūrun in syā'allāh.",
        translation:
          "Tidak mengapa, semoga sakit ini menjadi pembersih dosa, insya Allah.",
        source: "HR. Bukhari",
        featured: true,
      },
      {
        id: "ruqyah-sembuh",
        categoryId: "kesehatan",
        title: "Doa Kesembuhan (Ruqyah Diri & Keluarga)",
        kapanDibaca:
          "Dibaca sambil mengusap anggota tubuh yang sakit dengan tangan kanan.",
        arabic:
          "اَللّٰهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَأْسَ، اِشْفِ أَنْتَ الشَّافِيْ، لَا شِفَاءَ إِلَّا شِفَاؤُكَ شِفَاءً لَا يُغَادِرُ سَقَمًا",
        latin:
          "Allāhumma rabban-nāsi ażhibil-ba's, isyfi antasy-syāfī, lā syifā'a illā syifā'uka syifā'an lā yughādiru saqamā.",
        translation:
          "Ya Allah, Tuhan seluruh manusia, hilangkanlah penyakit ini dan sembuhkanlah. Engkaulah Maha Penyembuh, tiada kesembuhan selain kesembuhan dari-Mu, kesembuhan yang tidak meninggalkan rasa sakit lagi.",
        source: "HR. Bukhari & Muslim",
        featured: true,
      },
      {
        id: "nyeri-tubuh",
        categoryId: "kesehatan",
        title: "Doa Saat Merasakan Nyeri di Tubuh",
        kapanDibaca:
          "Letakkan tangan di bagian tubuh yang sakit, baca Bismillah 3x, lalu baca doa ini 7x.",
        arabic:
          "أَعُوْذُ بِاللّٰهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ",
        latin: "A'ūżu billāhi wa qudratihī min syarri mā ajidu wa uḥāżir.",
        translation:
          "Aku berlindung kepada Allah dan kekuasaan-Nya dari keburukan sesuatu yang aku rasakan dan aku khawatirkan.",
        source: "HR. Muslim",
      },
      {
        id: "perlindungan-pagi-petang",
        categoryId: "kesehatan",
        title: "Doa Perlindungan dari Segala Bahaya",
        kapanDibaca:
          "Dibaca setiap pagi dan petang atau sebelum memasuki tempat baru (sebanyak 3x).",
        arabic:
          "بِسْمِ اللّٰهِ الَّذِيْ لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيْعُ الْعَلِيْمُ",
        latin:
          "Bismillāhillażī lā yaḍurru ma'asmihī syai'un fil-arḍi wa lā fis-samā'i wa huwas-samī'ul-'alīm.",
        translation:
          "Dengan nama Allah yang bersama nama-Nya tidak ada sesuatu pun di bumi dan di langit yang dapat membahayakan, dan Dia Maha Mendengar lagi Maha Mengetahui.",
        source: "HR. Abu Dawud & Tirmidzi",
      },
    ],
  },
  {
    id: "keluarga",
    title: "Orang Tua & Keluarga",
    shortTitle: "Keluarga",
    subtitle: "Bakti untuk orang tua, ketenteraman rumah tangga, dan doa sapu jagat",
    accent: "gold",
    items: [
      {
        id: "kedua-orang-tua",
        categoryId: "keluarga",
        title: "Doa untuk Kedua Orang Tua",
        kapanDibaca:
          "Dibaca setiap selesai sholat dan saat mengingat jasa kedua orang tua.",
        arabic:
          "رَبِّ اغْفِرْ لِيْ وَلِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِيْ صَغِيْرًا",
        latin:
          "Rabbighfir lī wa liwālidayya warḥamhumā kamā rabbayānī ṣaghīrā.",
        translation:
          "Ya Tuhanku, ampunilah aku dan kedua orang tuaku, serta kasihilah mereka berdua sebagaimana mereka mendidikku sewaktu kecil.",
        source: "QS. Al-Isra: 24",
        featured: true,
      },
      {
        id: "keluarga-sakinah",
        categoryId: "keluarga",
        title: "Doa Keluarga Sakinah & Keturunan Shalih",
        kapanDibaca:
          "Dibaca memohon pasangan dan anak keturunan yang menyejukkan hati.",
        arabic:
          "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِيْنَ إِمَامًا",
        latin:
          "Rabbanā hab lanā min azwājinā wa żurriyyātinā qurrata a'yuniw waj'alnā lil-muttaqīna imāmā.",
        translation:
          "Ya Tuhan kami, anugerahkanlah kepada kami pasangan kami dan keturunan kami sebagai penyenang hati kami, dan jadikanlah kami pemimpin bagi orang-orang yang bertakwa.",
        source: "QS. Al-Furqan: 74",
        featured: true,
      },
      {
        id: "sapu-jagat",
        categoryId: "keluarga",
        title: "Doa Kebaikan Dunia & Akhirat",
        kapanDibaca: "Doa yang paling sering dipanjatkan Nabi ﷺ dalam berbagai situasi.",
        arabic:
          "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
        latin:
          "Rabbanā ātinā fid-dunyā ḥasanatan wa fil-ākhirati ḥasanatan wa qinā 'ażāban-nār.",
        translation:
          "Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, dan lindungilah kami dari siksa neraka.",
        source: "QS. Al-Baqarah: 201",
      },
    ],
  },
];

export interface SituationalDoaFlatItem extends SituationalDoaItem {
  categoryTitle: string;
}

export const ALL_SITUATIONAL_DOAS: SituationalDoaFlatItem[] =
  SITUATIONAL_DOA_CATEGORIES.flatMap((cat) =>
    cat.items.map((item) => ({
      ...item,
      categoryTitle: cat.title,
    }))
  );

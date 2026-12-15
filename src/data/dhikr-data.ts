export type DhikrCategory = "pagi" | "petang" | "sholat" | "doa";

export interface DhikrItem {
  id: string;
  category: DhikrCategory;
  title: string;
  arabic: string;
  latin: string;
  translation: string;
  targetCount: number;
  source: string;
  benefit?: string;
  surahNomor?: number;
}

const AYAT_KURSI_BASE = {
  title: "Ayat Kursi",
  arabic:
    "اَللّٰهُ لَآ اِلٰهَ اِلَّا هُوَۚ اَلْحَيُّ الْقَيُّوْمُ ەۚ لَا تَأْخُذُهٗ سِنَةٌ وَّلَا نَوْمٌۗ لَهٗ مَا فِى السَّمٰوٰتِ وَمَا فِى الْاَرْضِۗ مَنْ ذَا الَّذِيْ يَشْفَعُ عِنْدَهٗٓ اِلَّا بِاِذْنِهٖۗ يَعْلَمُ مَا بَيْنَ اَيْدِيْهِمْ وَمَا خَلْفَهُمْۚ وَلَا يُحِيْطُوْنَ بِشَيْءٍ مِّنْ عِلْمِهٖٓ اِلَّا بِمَا شَاۤءَۚ وَسِعَ كُرْسِيُّهُ السَّمٰوٰتِ وَالْاَرْضَۚ وَلَا يَـُٔوْدُهٗ حِفْظُهُمَاۚ وَهُوَ الْعَلِيُّ الْعَظِيْمُ",
  latin:
    "Allāhu lā ilāha illā huw(a), al-ḥayyul-qayyūm(u), lā ta'khużuhū sinatuw wa lā naum(un), lahū mā fis-samāwāti wa mā fil-arḍ(i), man żal-lażī yasyfa'u 'indahū illā bi'iżnih(ī), ya'lamu mā baina aidīhim wa mā khalfahum, wa lā yuḥīṭūna bisyai'im min 'ilmihī illā bimā syā'(a), wasi'a kursiyyuhus-samāwāti wal-arḍ(a), wa lā ya'ūduhū ḥifẓuhumā, wa huwal-'aliyyul-'aẓīm(u).",
  translation:
    "Allah, tidak ada tuhan selain Dia, Yang Mahahidup lagi terus-menerus mengurus (makhluk-Nya). Dia tidak dilanda oleh kantuk dan tidak (pula) oleh tidur. Milik-Nyalah apa yang ada di langit dan apa yang ada di bumi. Tidak ada yang dapat memberi syafaat di sisi-Nya tanpa izin-Nya. Dia mengetahui apa yang ada di hadapan mereka dan apa yang ada di belakang mereka. Mereka tidak mengetahui sesuatu apa pun dari ilmu-Nya, melainkan apa yang Dia kehendaki. Kursi-Nya meliputi langit dan bumi. Dia tidak merasa berat memelihara keduanya. Dialah yang Mahatinggi lagi Mahaagung.",
  targetCount: 1,
  source: "QS. Al-Baqarah: 255 (HR. An-Nasa'i & Al-Hakim)",
};

const SAYYIDUL_ISTIGHFAR_BASE = {
  title: "Sayyidul Istighfar",
  arabic:
    "اَللّٰهُمَّ أَنْتَ رَبِّيْ لَا إِلٰهَ إِلَّا أَنْتَ، خَلَقْتَنِيْ وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوْذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوْءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوْءُ بِذَنْبِيْ فَاغْفِرْ لِيْ فَإِنَّهُ لَا يَغْفِرُ الذُّنُوْبَ إِلَّا أَنْتَ",
  latin:
    "Allāhumma anta rabbī lā ilāha illā anta, khalaqtanī wa ana 'abduka, wa ana 'alā 'ahdika wa wa'dika mastaṭa'tu, a'ūżu bika min syarri mā ṣana'tu, abū'u laka bini'matika 'alayya, wa abū'u biżanbī fagfir lī fa innahū lā yagfiruż-żunūba illā anta.",
  translation:
    "Ya Allah, Engkau adalah Tuhanku, tidak ada tuhan selain Engkau. Engkau menciptakanku dan aku adalah hamba-Mu. Aku berada di atas perjanjian-Mu dan janji-Mu semampuku. Aku berlindung kepada-Mu dari keburukan yang kuperbuat. Aku mengakui nikmat-Mu kepadaku dan mengakui dosaku, maka ampunilah aku, sesungguhnya tiada yang mengampuni dosa selain Engkau.",
  targetCount: 1,
  source: "HR. Bukhari",
  benefit: "Penghulu istighfar dengan keutamaan surga bagi yang meyakininya.",
};

const AL_IKHLAS_REF = {
  title: "Surah Al-Ikhlas",
  arabic:
    "قُلْ هُوَ اللّٰهُ اَحَدٌۚ ۝ اَللّٰهُ الصَّمَدُۚ ۝ لَمْ يَلِدْ وَلَمْ يُوْلَدْۙ ۝ وَلَمْ يَكُنْ لَّهٗ كُفُوًا اَحَدٌ",
  latin:
    "Qul huwallāhu aḥad(un). Allāhuṣ-ṣamad(u). Lam yalid wa lam yūlad. Wa lam yakul lahū kufuwan aḥad(un).",
  translation:
    '1. Katakanlah (Nabi Muhammad), "Dialah Allah, Yang Maha Esa. 2. Allah tempat meminta segala sesuatu. 3. Dia tidak beranak dan tidak pula diperanakkan, 4. dan tidak ada sesuatu yang setara dengan Dia."',
  targetCount: 3,
  source: "QS. Al-Ikhlas: 1–4 (HR. Abu Dawud & Tirmidzi)",
  benefit: "Cukup sebagai pelindung dari segala sesuatu (bersama Al-Falaq & An-Nas).",
  surahNomor: 112,
};

const AL_FALAQ_REF = {
  title: "Surah Al-Falaq",
  arabic:
    "قُلْ اَعُوْذُ بِرَبِّ الْفَلَقِۙ ۝ مِنْ شَرِّ مَا خَلَقَۙ ۝ وَمِنْ شَرِّ غَاسِقٍ اِذَا وَقَبَۙ ۝ وَمِنْ شَرِّ النَّفّٰثٰتِ فِى الْعُقَدِۙ ۝ وَمِنْ شَرِّ حَاسِدٍ اِذَا حَسَدَ",
  latin:
    "Qul a'ūżu birabbil-falaq(i). Min syarri mā khalaq(a). Wa min syarri gāsiqin iżā waqab(a). Wa min syarrin-naffāśāti fil-'uqad(i). Wa min syarri ḥāsidin iżā ḥasad(a).",
  translation:
    '1. Katakanlah, "Aku berlindung kepada Tuhan yang menguasai subuh (fajar), 2. dari kejahatan (makhluk yang) Dia ciptakan, 3. dan dari kejahatan malam apabila telah gelap gulita, 4. dan dari kejahatan (perempuan-perempuan) penyihir yang meniup pada buhul-buhul (talinya), 5. dan dari kejahatan orang yang dengki apabila dia dengki."',
  targetCount: 3,
  source: "QS. Al-Falaq: 1–5 (HR. Abu Dawud & Tirmidzi)",
  surahNomor: 113,
};

const AN_NAS_REF = {
  title: "Surah An-Nas",
  arabic:
    "قُلْ اَعُوْذُ بِرَبِّ النَّاسِۙ ۝ مَلِكِ النَّاسِۙ ۝ اِلٰهِ النَّاسِۙ ۝ مِنْ شَرِّ الْوَسْوَاسِ ەۙ الْخَنَّاسِۖ ۝ الَّذِيْ يُوَسْوِسُ فِيْ صُدُوْرِ النَّاسِۙ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ",
  latin:
    "Qul a'ūżu birabbin-nās(i). Malikin-nās(i). Ilāhin-nās(i). Min syarril-waswāsil-khannās(i). Allażī yuwaswisu fī ṣudūrin-nās(i). Minal-jinnati wan-nās(i).",
  translation:
    '1. Katakanlah, "Aku berlindung kepada Tuhan manusia, 2. Raja manusia, 3. Sembahan manusia, 4. dari kejahatan (bisikan) setan yang bersembunyi, 5. yang membisikkan (kejahatan) ke dalam dada manusia, 6. dari (golongan) jin dan manusia."',
  targetCount: 3,
  source: "QS. An-Nas: 1–6 (HR. Abu Dawud & Tirmidzi)",
  surahNomor: 114,
};

export const DHIKR_ITEMS: DhikrItem[] = [
  // Dzikir Pagi
  {
    id: "pagi-1",
    category: "pagi",
    ...AYAT_KURSI_BASE,
    benefit: "Dilindungi dari gangguan hingga petang hari.",
  },
  { id: "pagi-2a", category: "pagi", ...AL_IKHLAS_REF },
  { id: "pagi-2b", category: "pagi", ...AL_FALAQ_REF },
  { id: "pagi-2c", category: "pagi", ...AN_NAS_REF },
  {
    id: "pagi-3",
    category: "pagi",
    title: "Dzikir Memasuki Pagi",
    arabic:
      "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلّٰهِ، وَالْحَمْدُ لِلّٰهِ، لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيْرٌ",
    latin:
      "Aṣbaḥnā wa aṣbaḥal-mulku lillāh, wal-ḥamdu lillāh, lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa 'alā kulli syai'in qadīr.",
    translation:
      "Kami telah memasuki waktu pagi dan kerajaan hanya milik Allah, segala puji bagi Allah. Tidak ada tuhan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan bagi-Nya pujian. Dialah Yang Mahakuasa atas segala sesuatu.",
    targetCount: 1,
    source: "HR. Muslim",
  },
  {
    id: "pagi-4",
    category: "pagi",
    ...SAYYIDUL_ISTIGHFAR_BASE,
  },
  {
    id: "pagi-5",
    category: "pagi",
    title: "Doa Perlindungan Lengkap",
    arabic:
      "بِسْمِ اللّٰهِ الَّذِيْ لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيْعُ الْعَلِيْمُ",
    latin:
      "Bismillāhil-lażī lā yaḍurru ma'asmihī syai'un fil-arḍi wa lā fis-samā'i wa huwas-samī'ul-'alīm.",
    translation:
      "Dengan nama Allah yang bila disebut, segala sesuatu di bumi dan di langit tidak akan berbahaya, dan Dialah Yang Maha Mendengar lagi Maha Mengetahui.",
    targetCount: 3,
    source: "HR. Abu Dawud & Tirmidzi",
  },
  {
    id: "pagi-6",
    category: "pagi",
    title: "Ridha kepada Allah, Islam & Nabi",
    arabic:
      "رَضِيْتُ بِاللّٰهِ رَبًّا، وَبِالْإِسْلَامِ دِيْنًا، وَبِمُحَمَّدٍ صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
    latin:
      "Raḍītu billāhi rabbā, wa bil-islāmi dīnā, wa bi-muḥammadin ṣallallāhu 'alaihi wa sallama nabiyyā.",
    translation:
      "Aku ridha Allah sebagai Tuhanku, Islam sebagai agamaku, dan Muhammad shallallahu 'alaihi wa sallam sebagai Nabiku.",
    targetCount: 3,
    source: "HR. Ahmad & Abu Dawud",
  },
  {
    id: "pagi-7",
    category: "pagi",
    title: "Doa Ilmu, Rezeki & Amal",
    arabic:
      "اَللّٰهُمَّ إِنِّيْ أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
    latin:
      "Allāhumma innī as'aluka 'ilman nāfi'ā, wa rizqan ṭayyibā, wa 'amalan mutaqabbalā.",
    translation:
      "Ya Allah, sesungguhnya aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang halal lagi baik, dan amalan yang diterima.",
    targetCount: 1,
    source: "HR. Ibnu Majah",
  },
  {
    id: "pagi-8",
    category: "pagi",
    title: "Tasbih & Tahmid 100x",
    arabic: "سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ",
    latin: "Subḥānallāhi wa biḥamdih.",
    translation: "Mahasuci Allah dan segala puji bagi-Nya.",
    targetCount: 100,
    source: "HR. Muslim",
    benefit: "Diampuni dosa-dosanya meski sebanyak buih di lautan.",
  },

  // Dzikir Petang
  {
    id: "petang-1",
    category: "petang",
    ...AYAT_KURSI_BASE,
    benefit: "Dilindungi dari gangguan hingga pagi hari.",
  },
  { id: "petang-1a", category: "petang", ...AL_IKHLAS_REF },
  { id: "petang-1b", category: "petang", ...AL_FALAQ_REF },
  { id: "petang-1c", category: "petang", ...AN_NAS_REF },
  {
    id: "petang-2",
    category: "petang",
    title: "Dzikir Memasuki Petang",
    arabic:
      "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلّٰهِ، وَالْحَمْدُ لِلّٰهِ، لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيْرٌ",
    latin:
      "Amsainā wa amsal-mulku lillāh, wal-ḥamdu lillāh, lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa 'alā kulli syai'in qadīr.",
    translation:
      "Kami telah memasuki waktu petang dan kerajaan hanya milik Allah, segala puji bagi Allah. Tidak ada tuhan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan bagi-Nya pujian. Dialah Yang Mahakuasa atas segala sesuatu.",
    targetCount: 1,
    source: "HR. Muslim",
  },
  {
    id: "petang-3",
    category: "petang",
    ...SAYYIDUL_ISTIGHFAR_BASE,
  },
  {
    id: "petang-4",
    category: "petang",
    title: "Perlindungan dari Keburukan Malam",
    arabic: "أَعُوْذُ بِكَلِمَاتِ اللّٰهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
    latin: "A'ūżu bikalimātillāhit-tāmmāti min syarri mā khalaq.",
    translation:
      "Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari kejahatan makhluk yang Dia ciptakan.",
    targetCount: 3,
    source: "HR. Muslim",
  },
  {
    id: "petang-5",
    category: "petang",
    title: "Doa Keselamatan Dunia Akhirat",
    arabic:
      "اَللّٰهُمَّ إِنِّيْ أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ",
    latin: "Allāhumma innī as'alukal-'afwa wal-'āfiyata fid-dunyā wal-ākhirah.",
    translation:
      "Ya Allah, sesungguhnya aku memohon ampunan dan keselamatan (afiat) di dunia dan akhirat.",
    targetCount: 1,
    source: "HR. Abu Dawud & Ibnu Majah",
  },
  {
    id: "petang-6",
    category: "petang",
    title: "Tasbih & Tahmid Petang",
    arabic: "سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ",
    latin: "Subḥānallāhi wa biḥamdih.",
    translation: "Mahasuci Allah dan segala puji bagi-Nya.",
    targetCount: 100,
    source: "HR. Muslim",
  },

  // Dzikir Setelah Sholat
  {
    id: "sholat-1",
    category: "sholat",
    title: "Istighfar 3x & Doa Salam",
    arabic:
      "أَسْتَغْفِرُ اللّٰهَ (٣×) اَللّٰهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ",
    latin:
      "Astaghfirullāh (3x). Allāhumma antas-salām wa minkas-salām, tabārakta yā żal-jalāli wal-ikrām.",
    translation:
      "Aku memohon ampun kepada Allah (3x). Ya Allah, Engkaulah Yang Mahasejahtera dan dari-Mulah kesejahteraan. Mahaberkah Engkau wahai Pemilik keagungan dan kemuliaan.",
    targetCount: 1,
    source: "HR. Muslim",
  },
  {
    id: "sholat-2",
    category: "sholat",
    title: "Tasbih",
    arabic: "سُبْحَانَ اللّٰهِ",
    latin: "Subḥānallāh.",
    translation: "Mahasuci Allah.",
    targetCount: 33,
    source: "HR. Muslim",
  },
  {
    id: "sholat-3",
    category: "sholat",
    title: "Tahmid",
    arabic: "اَلْحَمْدُ لِلّٰهِ",
    latin: "Alḥamdulillāh.",
    translation: "Segala puji bagi Allah.",
    targetCount: 33,
    source: "HR. Muslim",
  },
  {
    id: "sholat-4",
    category: "sholat",
    title: "Takbir",
    arabic: "اَللّٰهُ أَكْبَرُ",
    latin: "Allāhu akbar.",
    translation: "Allah Mahabesar.",
    targetCount: 33,
    source: "HR. Muslim",
  },
  {
    id: "sholat-5",
    category: "sholat",
    title: "Penutup Dzikir ke-100",
    arabic:
      "لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيْرٌ",
    latin:
      "Lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa 'alā kulli syai'in qadīr.",
    translation:
      "Tidak ada tuhan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya segala kerajaan dan bagi-Nya segala puji, dan Dia Mahakuasa atas segala sesuatu.",
    targetCount: 1,
    source: "HR. Muslim",
  },
  {
    id: "sholat-6",
    category: "sholat",
    title: "Doa Memohon Pertolongan Ibadah",
    arabic: "اَللّٰهُمَّ أَعِنِّيْ عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ",
    latin: "Allāhumma a'innī 'alā żikrika wa syukrika wa ḥusni 'ibādatik.",
    translation:
      "Ya Allah, tolonglah aku agar senantiasa mengingat-Mu, bersyukur kepada-Mu, dan memperbaiki ibadah kepada-Mu.",
    targetCount: 1,
    source: "HR. Abu Dawud & An-Nasa'i",
  },
];

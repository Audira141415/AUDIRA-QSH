export type MakhrajGroup =
  | "Al-Jauf (Rongga Mulut)"
  | "Al-Halq (Tenggorokan)"
  | "Al-Lisan (Lidah)"
  | "Asy-Syafatan (Dua Bibir)";

export interface HijaiyahLetter {
  id: string;
  order: number;
  letter: string;
  name: string;
  arabicName: string;
  fathah: { arabic: string; latin: string };
  kasrah: { arabic: string; latin: string };
  dhammah: { arabic: string; latin: string };
  forms: {
    isolated: string;
    initial: string;
    medial: string;
    final: string;
    canConnectLeft: boolean;
  };
  makhrajGroup: MakhrajGroup;
  makhrajTip: string;
  speechText: string;
}

export interface HarakatExample {
  arabic: string;
  latin: string;
  note: string;
}

export interface HarakatSign {
  id: string;
  name: string;
  arabicName: string;
  symbol: string;
  soundRule: string;
  position: string;
  explanation: string;
  examples: HarakatExample[];
}

export interface WaqafMark {
  id: string;
  symbol: string;
  name: string;
  arabicName: string;
  meaning: string;
  rule: string;
}

export interface IqroDrill {
  id: string;
  arabic: string;
  latin: string;
  note?: string;
}

export interface IqroLesson {
  id: string;
  volume: number;
  lessonNumber: number;
  title: string;
  focusRule: string;
  teacherTip: string;
  useTajwid?: boolean;
  drills: IqroDrill[];
}

export interface IqroVolume {
  volume: number;
  title: string;
  subtitle: string;
  goal: string;
  lessons: IqroLesson[];
}

export const HIJAIYAH_LETTERS: HijaiyahLetter[] = [
  {
    id: "alif",
    order: 1,
    letter: "ا",
    name: "Alif",
    arabicName: "أَلِف",
    fathah: { arabic: "أَ", latin: "a" },
    kasrah: { arabic: "إِ", latin: "i" },
    dhammah: { arabic: "أُ", latin: "u" },
    forms: {
      isolated: "ا",
      initial: "ا",
      medial: "ـا",
      final: "ـا",
      canConnectLeft: false,
    },
    makhrajGroup: "Al-Jauf (Rongga Mulut)",
    makhrajTip: "Keluar dari rongga mulut dan tenggorokan; saat berharakat menggunakan hamzah (أَ إِ أُ).",
    speechText: "أَ، إِ، أُ",
  },
  {
    id: "ba",
    order: 2,
    letter: "ب",
    name: "Ba",
    arabicName: "بَاء",
    fathah: { arabic: "بَ", latin: "ba" },
    kasrah: { arabic: "بِ", latin: "bi" },
    dhammah: { arabic: "بُ", latin: "bu" },
    forms: {
      isolated: "ب",
      initial: "بـ",
      medial: "ـبـ",
      final: "ـب",
      canConnectLeft: true,
    },
    makhrajGroup: "Asy-Syafatan (Dua Bibir)",
    makhrajTip: "Merapatkan kedua bibir bagian dalam lalu dilepaskan dengan jelas (satu titik di bawah).",
    speechText: "بَ، بِ، بُ",
  },
  {
    id: "ta",
    order: 3,
    letter: "ت",
    name: "Ta",
    arabicName: "تَاء",
    fathah: { arabic: "تَ", latin: "ta" },
    kasrah: { arabic: "تِ", latin: "ti" },
    dhammah: { arabic: "تُ", latin: "tu" },
    forms: {
      isolated: "ت",
      initial: "تـ",
      medial: "ـتـ",
      final: "ـت",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Ujung lidah menyentuh pangkal gigi seri atas dengan sedikit hembusan halus saat sukun.",
    speechText: "تَ، تِ، تُ",
  },
  {
    id: "tsa",
    order: 4,
    letter: "ث",
    name: "Tsa",
    arabicName: "ثَاء",
    fathah: { arabic: "ثَ", latin: "tsa" },
    kasrah: { arabic: "ثِ", latin: "tsi" },
    dhammah: { arabic: "ثُ", latin: "tsu" },
    forms: {
      isolated: "ث",
      initial: "ثـ",
      medial: "ـثـ",
      final: "ـث",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Ujung lidah keluar sedikit menyentuh ujung gigi seri atas, lembut seperti 'th' pada 'think'.",
    speechText: "ثَ، ثِ، ثُ",
  },
  {
    id: "jim",
    order: 5,
    letter: "ج",
    name: "Jim",
    arabicName: "جِيْم",
    fathah: { arabic: "جَ", latin: "ja" },
    kasrah: { arabic: "جِ", latin: "ji" },
    dhammah: { arabic: "جُ", latin: "ju" },
    forms: {
      isolated: "ج",
      initial: "جـ",
      medial: "ـجـ",
      final: "ـج",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Tengah lidah menempel pada langit-langit tengah dengan tegas tanpa desis berlebihan.",
    speechText: "جَ، جِ، جُ",
  },
  {
    id: "ha-kecil",
    order: 6,
    letter: "ح",
    name: "Ha (Tipis)",
    arabicName: "حَاء",
    fathah: { arabic: "حَ", latin: "ḥa" },
    kasrah: { arabic: "حِ", latin: "ḥi" },
    dhammah: { arabic: "حُ", latin: "ḥu" },
    forms: {
      isolated: "ح",
      initial: "حـ",
      medial: "ـحـ",
      final: "ـح",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Halq (Tenggorokan)",
    makhrajTip: "Dari tenggorokan tengah; suara bersih dan mengalir halus seperti mengembuskan napas hangat.",
    speechText: "حَ، حِ، حُ",
  },
  {
    id: "kha",
    order: 7,
    letter: "خ",
    name: "Kha",
    arabicName: "خَاء",
    fathah: { arabic: "خَ", latin: "kha" },
    kasrah: { arabic: "خِ", latin: "khi" },
    dhammah: { arabic: "خُ", latin: "khu" },
    forms: {
      isolated: "خ",
      initial: "خـ",
      medial: "ـخـ",
      final: "ـخ",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Halq (Tenggorokan)",
    makhrajTip: "Dari tenggorokan atas dekat pangkal lidah; bunyi tebal agak bergetar ringan.",
    speechText: "خَ، خِ، خُ",
  },
  {
    id: "dal",
    order: 8,
    letter: "د",
    name: "Dal",
    arabicName: "دَال",
    fathah: { arabic: "دَ", latin: "da" },
    kasrah: { arabic: "دِ", latin: "di" },
    dhammah: { arabic: "دُ", latin: "du" },
    forms: {
      isolated: "د",
      initial: "د",
      medial: "ـد",
      final: "ـد",
      canConnectLeft: false,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Ujung lidah menekan pangkal gigi seri atas; tidak dapat disambung ke huruf kirinya.",
    speechText: "دَ، دِ، دُ",
  },
  {
    id: "dzal",
    order: 9,
    letter: "ذ",
    name: "Dzal",
    arabicName: "ذَال",
    fathah: { arabic: "ذَ", latin: "dza" },
    kasrah: { arabic: "ذِ", latin: "dzi" },
    dhammah: { arabic: "ذُ", latin: "dzu" },
    forms: {
      isolated: "ذ",
      initial: "ذ",
      medial: "ـذ",
      final: "ـذ",
      canConnectLeft: false,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Ujung lidah di ujung gigi seri atas dengan getaran suara ('th' pada 'this'); putus ke kiri.",
    speechText: "ذَ، ذِ، ذُ",
  },
  {
    id: "ra",
    order: 10,
    letter: "ر",
    name: "Ra",
    arabicName: "رَاء",
    fathah: { arabic: "رَ", latin: "ra" },
    kasrah: { arabic: "رِ", latin: "ri" },
    dhammah: { arabic: "رُ", latin: "ru" },
    forms: {
      isolated: "ر",
      initial: "ر",
      medial: "ـر",
      final: "ـر",
      canConnectLeft: false,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Punggung ujung lidah menyentuh gusi atas tanpa getaran 'r' berlebihan; putus ke kiri.",
    speechText: "رَ، رِ، رُ",
  },
  {
    id: "zai",
    order: 11,
    letter: "ز",
    name: "Zai",
    arabicName: "زَاي",
    fathah: { arabic: "زَ", latin: "za" },
    kasrah: { arabic: "زِ", latin: "zi" },
    dhammah: { arabic: "زُ", latin: "zu" },
    forms: {
      isolated: "ز",
      initial: "ز",
      medial: "ـز",
      final: "ـز",
      canConnectLeft: false,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Ujung lidah dekat gigi seri bawah dengan desis nyaring 'z'; putus ke kiri.",
    speechText: "زَ، زِ، زُ",
  },
  {
    id: "sin",
    order: 12,
    letter: "س",
    name: "Sin",
    arabicName: "سِيْن",
    fathah: { arabic: "سَ", latin: "sa" },
    kasrah: { arabic: "سِ", latin: "si" },
    dhammah: { arabic: "سُ", latin: "su" },
    forms: {
      isolated: "س",
      initial: "سـ",
      medial: "ـسـ",
      final: "ـس",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Ujung lidah di balik gigi seri bawah menghasilkan desis tipis yang jelas.",
    speechText: "سَ، سِ، سُ",
  },
  {
    id: "syin",
    order: 13,
    letter: "ش",
    name: "Syin",
    arabicName: "شِيْن",
    fathah: { arabic: "شَ", latin: "sya" },
    kasrah: { arabic: "شِ", latin: "syi" },
    dhammah: { arabic: "شُ", latin: "syu" },
    forms: {
      isolated: "ش",
      initial: "شـ",
      medial: "ـشـ",
      final: "ـش",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Tengah lidah terangkat ke langit-langit sehingga angin menyebar lembut ('sy').",
    speechText: "شَ، شِ، شُ",
  },
  {
    id: "shad",
    order: 14,
    letter: "ص",
    name: "Shad",
    arabicName: "صَاد",
    fathah: { arabic: "صَ", latin: "sha" },
    kasrah: { arabic: "صِ", latin: "shi" },
    dhammah: { arabic: "صُ", latin: "shu" },
    forms: {
      isolated: "ص",
      initial: "صـ",
      medial: "ـصـ",
      final: "ـص",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Seperti Sin tetapi pangkal lidah diangkat sehingga bunyinya tebal penuh di mulut.",
    speechText: "صَ، صِ، صُ",
  },
  {
    id: "dhad",
    order: 15,
    letter: "ض",
    name: "Dhad",
    arabicName: "ضَاد",
    fathah: { arabic: "ضَ", latin: "dha" },
    kasrah: { arabic: "ضِ", latin: "dhi" },
    dhammah: { arabic: "ضُ", latin: "dhu" },
    forms: {
      isolated: "ض",
      initial: "ضـ",
      medial: "ـضـ",
      final: "ـض",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Sisi lidah menempel pada gigi geraham atas dengan suara tebal mantap.",
    speechText: "ضَ، ضِ، ضُ",
  },
  {
    id: "tha",
    order: 16,
    letter: "ط",
    name: "Tha",
    arabicName: "طَاء",
    fathah: { arabic: "طَ", latin: "tha" },
    kasrah: { arabic: "طِ", latin: "thi" },
    dhammah: { arabic: "طُ", latin: "thu" },
    forms: {
      isolated: "ط",
      initial: "طـ",
      medial: "ـطـ",
      final: "ـط",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Ujung lidah di pangkal gigi seri atas disertai pangkal lidah terangkat (tebal).",
    speechText: "طَ، طِ، طُ",
  },
  {
    id: "zha",
    order: 17,
    letter: "ظ",
    name: "Zha",
    arabicName: "ظَاء",
    fathah: { arabic: "ظَ", latin: "zha" },
    kasrah: { arabic: "ظِ", latin: "zhi" },
    dhammah: { arabic: "ظُ", latin: "zhu" },
    forms: {
      isolated: "ظ",
      initial: "ظـ",
      medial: "ـظـ",
      final: "ـظ",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Seperti Dzal di ujung gigi seri atas, tetapi dibaca tebal dan memenuhi rongga mulut.",
    speechText: "ظَ، ظِ، ظُ",
  },
  {
    id: "ain",
    order: 18,
    letter: "ع",
    name: "'Ain",
    arabicName: "عَيْن",
    fathah: { arabic: "عَ", latin: "'a" },
    kasrah: { arabic: "عِ", latin: "'i" },
    dhammah: { arabic: "عُ", latin: "'u" },
    forms: {
      isolated: "ع",
      initial: "عـ",
      medial: "ـعـ",
      final: "ـع",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Halq (Tenggorokan)",
    makhrajTip: "Dari tenggorokan tengah sedikit ditekan sehingga terdengar jernih, beda dari Alif/Hamzah.",
    speechText: "عَ، عِ، عُ",
  },
  {
    id: "ghain",
    order: 19,
    letter: "غ",
    name: "Ghain",
    arabicName: "غَيْن",
    fathah: { arabic: "غَ", latin: "gha" },
    kasrah: { arabic: "غِ", latin: "ghi" },
    dhammah: { arabic: "غُ", latin: "ghu" },
    forms: {
      isolated: "غ",
      initial: "غـ",
      medial: "ـغـ",
      final: "ـغ",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Halq (Tenggorokan)",
    makhrajTip: "Dari tenggorokan atas dekat pangkal lidah; berbunyi tebal halus seperti berkumur ringan.",
    speechText: "غَ، غِ، غُ",
  },
  {
    id: "fa",
    order: 20,
    letter: "ف",
    name: "Fa",
    arabicName: "فَاء",
    fathah: { arabic: "فَ", latin: "fa" },
    kasrah: { arabic: "فِ", latin: "fi" },
    dhammah: { arabic: "فُ", latin: "fu" },
    forms: {
      isolated: "ف",
      initial: "فـ",
      medial: "ـفـ",
      final: "ـف",
      canConnectLeft: true,
    },
    makhrajGroup: "Asy-Syafatan (Dua Bibir)",
    makhrajTip: "Ujung gigi seri atas menyentuh perut bibir bawah bagian dalam dengan aliran udara halus.",
    speechText: "فَ، فِ، فُ",
  },
  {
    id: "qaf",
    order: 21,
    letter: "ق",
    name: "Qaf",
    arabicName: "قَاف",
    fathah: { arabic: "قَ", latin: "qa" },
    kasrah: { arabic: "قِ", latin: "qi" },
    dhammah: { arabic: "قُ", latin: "qu" },
    forms: {
      isolated: "ق",
      initial: "قـ",
      medial: "ـقـ",
      final: "ـق",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Pangkal lidah paling belakang menempel ke langit-langit lunak (tebal dan mantap).",
    speechText: "قَ، قِ، قُ",
  },
  {
    id: "kaf",
    order: 22,
    letter: "ك",
    name: "Kaf",
    arabicName: "كَاف",
    fathah: { arabic: "كَ", latin: "ka" },
    kasrah: { arabic: "كِ", latin: "ki" },
    dhammah: { arabic: "كُ", latin: "ku" },
    forms: {
      isolated: "ك",
      initial: "كـ",
      medial: "ـكـ",
      final: "ـك",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Pangkal lidah sedikit lebih depan dari Qaf; dibaca tipis dan bersih.",
    speechText: "كَ، كِ، كُ",
  },
  {
    id: "lam",
    order: 23,
    letter: "ل",
    name: "Lam",
    arabicName: "لَام",
    fathah: { arabic: "لَ", latin: "la" },
    kasrah: { arabic: "لِ", latin: "li" },
    dhammah: { arabic: "لُ", latin: "lu" },
    forms: {
      isolated: "ل",
      initial: "لـ",
      medial: "ـلـ",
      final: "ـل",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Ujung tepi lidah menyentuh gusi gigi seri hingga taring atas dengan ringan.",
    speechText: "لَ، لِ، لُ",
  },
  {
    id: "mim",
    order: 24,
    letter: "م",
    name: "Mim",
    arabicName: "مِيْم",
    fathah: { arabic: "مَ", latin: "ma" },
    kasrah: { arabic: "مِ", latin: "mi" },
    dhammah: { arabic: "مُ", latin: "mu" },
    forms: {
      isolated: "م",
      initial: "مـ",
      medial: "ـمـ",
      final: "ـم",
      canConnectLeft: true,
    },
    makhrajGroup: "Asy-Syafatan (Dua Bibir)",
    makhrajTip: "Merapatkan kedua bibir dengan lembut disertai sedikit dengung dari rongga hidung.",
    speechText: "مَ، مِ، مُ",
  },
  {
    id: "nun",
    order: 25,
    letter: "ن",
    name: "Nun",
    arabicName: "نُوْن",
    fathah: { arabic: "نَ", latin: "na" },
    kasrah: { arabic: "نِ", latin: "ni" },
    dhammah: { arabic: "نُ", latin: "nu" },
    forms: {
      isolated: "ن",
      initial: "نـ",
      medial: "ـنـ",
      final: "ـن",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Ujung lidah menyentuh gusi gigi seri atas disertai sedikit suara dari pangkal hidung.",
    speechText: "نَ، نِ، نُ",
  },
  {
    id: "wawu",
    order: 26,
    letter: "و",
    name: "Wawu",
    arabicName: "وَاو",
    fathah: { arabic: "وَ", latin: "wa" },
    kasrah: { arabic: "وِ", latin: "wi" },
    dhammah: { arabic: "وُ", latin: "wu" },
    forms: {
      isolated: "و",
      initial: "و",
      medial: "ـو",
      final: "ـو",
      canConnectLeft: false,
    },
    makhrajGroup: "Asy-Syafatan (Dua Bibir)",
    makhrajTip: "Memonyongkan kedua bibir membentuk lingkaran tanpa merapat; putus ke huruf kiri.",
    speechText: "وَ، وِ، وُ",
  },
  {
    id: "ha-besar",
    order: 27,
    letter: "ه",
    name: "Ha (Besar)",
    arabicName: "هَاء",
    fathah: { arabic: "هَ", latin: "ha" },
    kasrah: { arabic: "هِ", latin: "hi" },
    dhammah: { arabic: "هُ", latin: "hu" },
    forms: {
      isolated: "ه",
      initial: "هـ",
      medial: "ـهـ",
      final: "ـه",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Halq (Tenggorokan)",
    makhrajTip: "Keluar dari pangkal tenggorokan paling dalam (dada/tenggorokan bawah) seperti 'h' mantap.",
    speechText: "هَ، هِ، هُ",
  },
  {
    id: "lam-alif",
    order: 28,
    letter: "لا",
    name: "Lam Alif",
    arabicName: "لَام أَلِف",
    fathah: { arabic: "لَا", latin: "lā" },
    kasrah: { arabic: "لِيْ", latin: "lī" },
    dhammah: { arabic: "لُوْ", latin: "lū" },
    forms: {
      isolated: "لا",
      initial: "لا",
      medial: "ـلا",
      final: "ـلا",
      canConnectLeft: false,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Gabungan huruf Lam dan Alif; berfungsi sebagai tanda baca panjang 'lā' dan putus ke kiri.",
    speechText: "لَا",
  },
  {
    id: "hamzah",
    order: 29,
    letter: "ء",
    name: "Hamzah",
    arabicName: "هَمْزَة",
    fathah: { arabic: "أَ", latin: "a" },
    kasrah: { arabic: "إِ", latin: "i" },
    dhammah: { arabic: "أُ", latin: "u" },
    forms: {
      isolated: "ء",
      initial: "أ",
      medial: "ـئـ",
      final: "ـأ",
      canConnectLeft: false,
    },
    makhrajGroup: "Al-Halq (Tenggorokan)",
    makhrajTip: "Dari pangkal tenggorokan (pita suara); berbunyi tegas putus dan sering menumpang di Alif/Wawu/Ya.",
    speechText: "أَ، إِ، أُ",
  },
  {
    id: "ya",
    order: 30,
    letter: "ي",
    name: "Ya",
    arabicName: "يَاء",
    fathah: { arabic: "يَ", latin: "ya" },
    kasrah: { arabic: "يِ", latin: "yi" },
    dhammah: { arabic: "يُ", latin: "yu" },
    forms: {
      isolated: "ي",
      initial: "يـ",
      medial: "ـيـ",
      final: "ـي",
      canConnectLeft: true,
    },
    makhrajGroup: "Al-Lisan (Lidah)",
    makhrajTip: "Tengah lidah terangkat ke langit-langit tanpa merapat (dua titik di bawah).",
    speechText: "يَ، يِ، يُ",
  },
];

export const HARAKAT_SIGNS: HarakatSign[] = [
  {
    id: "fathah",
    name: "Fathah",
    arabicName: "فَتْحَة",
    symbol: "بَ",
    soundRule: "Bunyi vokal A pendek (1 harakat)",
    position: "Garis miring kecil di atas huruf",
    explanation:
      "Tanda vokal utama paling awal di Iqro Jilid 1. Membuka mulut secara alami untuk menghasilkan bunyi 'a' yang singkat, tegas, dan tidak dipanjangkan.",
    examples: [
      { arabic: "كَتَبَ", latin: "ka-ta-ba", note: "Semua berharakat Fathah pendek" },
      { arabic: "ذَهَبَ", latin: "dza-ha-ba", note: "Dibaca terputus cepat 1 ketukan" },
      { arabic: "نَصَرَ", latin: "na-sha-ra", note: "Perhatikan huruf Shad tebal" },
    ],
  },
  {
    id: "kasrah",
    name: "Kasrah",
    arabicName: "كَسْرَة",
    symbol: "بِ",
    soundRule: "Bunyi vokal I pendek (1 harakat)",
    position: "Garis miring kecil di bawah huruf",
    explanation:
      "Menurunkan rahang bawah dengan ringan sehingga menghasilkan bunyi 'i' yang jernih dan pendek.",
    examples: [
      { arabic: "عَلِمَ", latin: "'a-li-ma", note: "Lam berbunyi 'li' pendek" },
      { arabic: "شَرِبَ", latin: "sya-ri-ba", note: "Ra berbunyi 'ri' ringan" },
      { arabic: "حَفِظَ", latin: "ḥa-fi-zha", note: "Kombinasi Fathah & Kasrah" },
    ],
  },
  {
    id: "dhammah",
    name: "Dhammah",
    arabicName: "ضَمَّة",
    symbol: "بُ",
    soundRule: "Bunyi vokal U pendek (1 harakat)",
    position: "Bentuk seperti huruf Wawu kecil di atas huruf",
    explanation:
      "Memonyongkan kedua bibir ke depan secara sempurna untuk menghasilkan bunyi 'u' singkat.",
    examples: [
      { arabic: "كُتِبَ", latin: "ku-ti-ba", note: "Gabungan Dhammah-Kasrah-Fathah" },
      { arabic: "خُلِقَ", latin: "khu-li-qa", note: "Kha dan Qaf dibaca jelas" },
      { arabic: "رُزِقَ", latin: "ru-zi-qa", note: "Ra tebal berbunyi 'ru'" },
    ],
  },
  {
    id: "fathatain",
    name: "Fathatain (Tanwin An)",
    arabicName: "فَتْحَتَيْن",
    symbol: "بًا",
    soundRule: "Bunyi akhiran -AN",
    position: "Dua garis miring di atas huruf (umumnya diiringi Alif)",
    explanation:
      "Menambahkan bunyi 'n' mati setelah vokal 'a' pada akhir kata benda, sehingga dibaca '-an'. Saat berhenti (waqaf), Fathatain dibaca panjang 'ā' (Mad 'Iwadh).",
    examples: [
      { arabic: "كِتَابًا", latin: "ki-tā-ban", note: "Dibaca 'ban' saat lanjut" },
      { arabic: "عَلِيمًا", latin: "'a-lī-man", note: "Akhiran tanwin fathah" },
      { arabic: "هُدًى", latin: "hu-dan", note: "Di atas Alif Maqshurah" },
    ],
  },
  {
    id: "kasratain",
    name: "Kasratain (Tanwin In)",
    arabicName: "كَسْرَتَيْن",
    symbol: "بٍ",
    soundRule: "Bunyi akhiran -IN",
    position: "Dua garis miring di bawah huruf",
    explanation:
      "Menambahkan bunyi 'n' mati setelah vokal 'i' di akhir kata sehingga dibaca '-in'.",
    examples: [
      { arabic: "يَوْمٍ", latin: "yau-min", note: "Mim bertanwin kasrah" },
      { arabic: "لَهَبٍ", latin: "la-ha-bin", note: "Akhiran surat Al-Lahab" },
      { arabic: "عِلْمٍ", latin: "'il-min", note: "Lam sukun diikuti Mim kasratain" },
    ],
  },
  {
    id: "dhammatain",
    name: "Dhammatain (Tanwin Un)",
    arabicName: "ضَمَّتَيْن",
    symbol: "بٌ",
    soundRule: "Bunyi akhiran -UN",
    position: "Dua tanda dhammah (atau satu dhammah melengkung) di atas huruf",
    explanation:
      "Menambahkan bunyi 'n' mati setelah vokal 'u' di akhir kata sehingga dibaca '-un'.",
    examples: [
      { arabic: "أَحَدٌ", latin: "a-ḥa-dun", note: "Dal berharakat dhammatain" },
      { arabic: "غَفُورٌ", latin: "gha-fū-run", note: "Ra berbunyi 'run'" },
      { arabic: "نُورٌ", latin: "nū-run", note: "Mad Wawu diikuti tanwin un" },
    ],
  },
  {
    id: "sukun",
    name: "Sukun (Huruf Mati)",
    arabicName: "سُكُوْن",
    symbol: "أَبْ",
    soundRule: "Mematikan vokal huruf (konsonan mati)",
    position: "Lingkaran kecil / kepala huruf Ha di atas huruf",
    explanation:
      "Menandakan huruf tidak bervokal (mati) sehingga langsung menyatu dengan huruf berharakat sebelumnya. Huruf Qalqalah (ق ط ب ج د) yang disukun dibaca memantul.",
    examples: [
      { arabic: "اَلْحَمْدُ", latin: "al-ḥam-du", note: "Lam & Mim mati dengan jelas" },
      { arabic: "يَقْطَعُ", latin: "yaq-ṭa-'u", note: "Qaf sukun memantul (Qalqalah)" },
      { arabic: "مِنْكُمْ", latin: "min-kum", note: "Nun sukun & Mim sukun" },
    ],
  },
  {
    id: "tasydid",
    name: "Tasydid / Syaddah",
    arabicName: "تَشْدِيْد",
    symbol: "أَبَّ",
    soundRule: "Huruf ganda / ditekan (dobel konsonan)",
    position: "Bentuk seperti huruf Sin kecil (ـّ) di atas huruf",
    explanation:
      "Menunjukkan dua huruf sama yang digabungkan: yang pertama mati, yang kedua berharakat. Jika jatuh pada Nun (نّ) atau Mim (مّ), wajib ditahan mendengung ±2 harakat (Ghunnah).",
    examples: [
      { arabic: "رَبَّنَا", latin: "rab-ba-nā", note: "Ba ditekan ganda 'rab-ba'" },
      { arabic: "إِنَّا", latin: "in-nā", note: "Nun bertasydid didengungkan (Ghunnah)" },
      { arabic: "ثُمَّ", latin: "tsum-ma", note: "Mim bertasydid ditahan mendengung" },
    ],
  },
  {
    id: "mad",
    name: "Tanda Mad (Panjang)",
    arabicName: "مَدّ",
    symbol: "بَا · بِي · بُو",
    soundRule: "Bacaan panjang 2 harakat (Thabi'i) hingga 4–5 harakat (ٓ)",
    position: "Alif setelah Fathah, Ya sukun setelah Kasrah, Wawu sukun setelah Dhammah, atau garis gelombang ( ٓ )",
    explanation:
      "Memanjangkan suara huruf sesuai ketukan: Mad Thabi'i dibaca 2 harakat (1 ayunan jari), sedangkan tanda gelombang (~) atau Fathah/Kasrah/Dhammah berdiri menandakan panjang lebih atau khusus.",
    examples: [
      { arabic: "قَالَ", latin: "qā-la", note: "Alif setelah Fathah = 2 harakat" },
      { arabic: "فِيْهِ", latin: "fī-hi", note: "Ya sukun setelah Kasrah = 2 harakat" },
      { arabic: "يَقُوْلُ", latin: "ya-qū-lu", note: "Wawu sukun setelah Dhammah = 2 harakat" },
    ],
  },
  {
    id: "fathah-berdiri",
    name: "Harakat Berdiri (Tegak)",
    arabicName: "أَلِف خَنْجَرِيَّة",
    symbol: "بٰ",
    soundRule: "Dibaca panjang 2 harakat meski tanpa huruf Alif/Wawu/Ya",
    position: "Garis tegak kecil di atas (ٰ) atau di bawah (ٖ), atau dhammah terbalik",
    explanation:
      "Sering dijumpai di Al-Qur'an Rasm Utsmani sebagai pengganti huruf Alif/Ya/Wawu kecil. Dibaca panjang 2 harakat persis seperti Mad Thabi'i.",
    examples: [
      { arabic: "ذٰلِكَ", latin: "dzā-li-ka", note: "Dzal dibaca panjang 2 harakat" },
      { arabic: "الرَّحْمٰنِ", latin: "ar-raḥ-mā-ni", note: "Mim dibaca panjang 'mā'" },
      { arabic: "بِهٖ", latin: "bi-hī", note: "Kasrah berdiri dibaca 'hī' panjang" },
    ],
  },
];

export const WAQAF_MARKS: WaqafMark[] = [
  {
    id: "lazim",
    symbol: "مـ",
    name: "Waqaf Lazim",
    arabicName: "وَقْف لَازِم",
    meaning: "Wajib Berhenti",
    rule: "Harus berhenti di tanda ini agar makna ayat tidak berubah atau keliru.",
  },
  {
    id: "la",
    symbol: "لا",
    name: "La Waqfa Fih",
    arabicName: "لَا وَقْفَ فِيْهِ",
    meaning: "Dilarang Berhenti",
    rule: "Teruskan bacaan (washal); berhenti di sini memutus makna kalimat (kecuali di akhir ayat).",
  },
  {
    id: "jaiz",
    symbol: "ج",
    name: "Waqaf Jaiz",
    arabicName: "وَقْف جَائِز",
    meaning: "Boleh Berhenti / Lanjut",
    rule: "Seimbang antara berhenti atau meneruskan bacaan.",
  },
  {
    id: "waslu-aula",
    symbol: "صلى",
    name: "Al-Waslu Aula",
    arabicName: "اَلْوَصْلُ أَوْلَى",
    meaning: "Lanjut Lebih Utama",
    rule: "Boleh berhenti jika napas habis, namun meneruskan bacaan lebih dianjurkan.",
  },
  {
    id: "waqfu-aula",
    symbol: "قلى",
    name: "Al-Waqfu Aula",
    arabicName: "اَلْوَقْفُ أَوْلَى",
    meaning: "Berhenti Lebih Utama",
    rule: "Boleh lanjut, namun berhenti di tanda ini lebih baik dan sempurna maknanya.",
  },
  {
    id: "muanaqah",
    symbol: "ۛ ۛ",
    name: "Waqaf Mu'anaqah",
    arabicName: "وَقْف مُعَانَقَة",
    meaning: "Berhenti di Salah Satu Titik Tiga",
    rule: "Terdapat dua pasang titik tiga; berhenti di salah satunya saja, tidak boleh keduanya.",
  },
];

export const IQRO_VOLUMES: IqroVolume[] = [
  {
    volume: 1,
    title: "Iqro Jilid 1",
    subtitle: "Pengenalan Huruf Lepas Berharakat Fathah",
    goal: "Mengenal bentuk tunggal seluruh huruf Hijaiyah serta membacanya pendek (1 ketukan) berharakat Fathah.",
    lessons: [
      {
        id: "iqro-1-1",
        volume: 1,
        lessonNumber: 1,
        title: "Huruf Awal: Alif sampai Kha",
        focusRule: "Fathah pendek 1 ketukan · أَ بَ تَ ثَ جَ حَ خَ",
        teacherTip:
          "Baca setiap huruf dengan suara tegas, singkat, dan jangan diseret panjang. Bedakan حَ (bersih) dengan خَ (agak tebal).",
        drills: [
          { id: "1-1-1", arabic: "أَ بَ تَ", latin: "a · ba · ta", note: "3 huruf pertama" },
          { id: "1-1-2", arabic: "ثَ جَ حَ", latin: "tsa · ja · ḥa", note: "Lidah lembut pada ثَ" },
          { id: "1-1-3", arabic: "خَ أَ بَ", latin: "kha · a · ba", note: "Latihan variasi acak" },
          { id: "1-1-4", arabic: "بَ تَ ثَ", latin: "ba · ta · tsa", note: "Perhatikan jumlah titik (1, 2, 3)" },
          { id: "1-1-5", arabic: "جَ حَ خَ", latin: "ja · ḥa · kha", note: "Perhatikan letak titik" },
          { id: "1-1-6", arabic: "أَ تَ جَ خَ", latin: "a · ta · ja · kha", note: "Evaluasi cepat" },
        ],
      },
      {
        id: "iqro-1-2",
        volume: 1,
        lessonNumber: 2,
        title: "Huruf Tengah: Dal sampai Dhad",
        focusRule: "Membedakan huruf berdesis & tebal · دَ ذَ رَ زَ سَ شَ صَ ضَ",
        teacherTip:
          "Perhatikan pasangan mirip: د/ذ, ر/ز, س/ش, dan ص/ض. Angkat pangkal lidah saat membaca صَ dan ضَ.",
        drills: [
          { id: "1-2-1", arabic: "دَ ذَ رَ", latin: "da · dza · ra", note: "ذَ bersuara di ujung gigi" },
          { id: "1-2-2", arabic: "زَ سَ شَ", latin: "za · sa · sya", note: "Desis زَ, tipis سَ, sebar شَ" },
          { id: "1-2-3", arabic: "صَ ضَ دَ", latin: "sha · dha · da", note: "Bedakan ضَ tebal vs دَ tipis" },
          { id: "1-2-4", arabic: "سَ صَ شَ", latin: "sa · sha · sya", note: "Latihan tebal vs tipis" },
          { id: "1-2-5", arabic: "ذَ زَ ضَ", latin: "dza · za · dha", note: "Konsentrasi makhraj" },
          { id: "1-2-6", arabic: "رَ سَ صَ ضَ", latin: "ra · sa · sha · dha", note: "Evaluasi baris" },
        ],
      },
      {
        id: "iqro-1-3",
        volume: 1,
        lessonNumber: 3,
        title: "Huruf Lanjutan: Tha sampai Mim",
        focusRule: "Tenggorokan & huruf tebal · طَ ظَ عَ غَ فَ قَ كَ لَ مَ",
        teacherTip:
          "Bedakan عَ (dari tenggorokan tengah) dengan أَ (hamzah). Bedakan juga قَ (pangkal lidah tebal) dengan كَ (tipis).",
        drills: [
          { id: "1-3-1", arabic: "طَ ظَ عَ", latin: "tha · zha · 'a", note: "طَ & ظَ dibaca tebal" },
          { id: "1-3-2", arabic: "غَ فَ قَ", latin: "gha · fa · qa", note: "قَ dua titik di atas" },
          { id: "1-3-3", arabic: "كَ لَ مَ", latin: "ka · la · ma", note: "Huruf ringan dan jelas" },
          { id: "1-3-4", arabic: "عَ أَ غَ", latin: "'a · a · gha", note: "Latihan membedakan ع dan أ" },
          { id: "1-3-5", arabic: "قَ كَ فَ", latin: "qa · ka · fa", note: "Latihan ق vs ك" },
          { id: "1-3-6", arabic: "طَ عَ قَ مَ", latin: "tha · 'a · qa · ma", note: "Evaluasi lancar" },
        ],
      },
      {
        id: "iqro-1-4",
        volume: 1,
        lessonNumber: 4,
        title: "Huruf Akhir & Kata Lepas 3 Huruf",
        focusRule: "نَ وَ هَ يَ & membaca rangkaian huruf lepas",
        teacherTip:
          "Tahan kebiasaan mengeja ('ba-fa-ta = bafata'); langsung bunyikan tiap huruf secepatnya tanpa jeda panjang.",
        drills: [
          { id: "1-4-1", arabic: "نَ وَ هَ يَ", latin: "na · wa · ha · ya", note: "4 huruf penutup" },
          { id: "1-4-2", arabic: "هَ حَ خَ", latin: "ha · ḥa · kha", note: "Beda pangkal & tengah tenggorokan" },
          { id: "1-4-3", arabic: "فَ تَ حَ", latin: "fa-ta-ḥa", note: "Rangkaian 3 huruf lepas" },
          { id: "1-4-4", arabic: "ذَ كَ رَ", latin: "dza-ka-ra", note: "Dibaca bersambung ritmenya" },
          { id: "1-4-5", arabic: "شَ كَ رَ", latin: "sya-ka-ra", note: "Pendek semua (1-1-1)" },
          { id: "1-4-6", arabic: "خَ لَ قَ", latin: "kha-la-qa", note: "Siap masuk Iqro Jilid 2" },
        ],
      },
    ],
  },
  {
    volume: 2,
    title: "Iqro Jilid 2",
    subtitle: "Huruf Bersambung & Bacaan Panjang (Mad Alif)",
    goal: "Mengenali perubahan bentuk huruf saat disambung di awal, tengah, akhir kata serta membedakan bacaan pendek dan panjang 2 harakat.",
    lessons: [
      {
        id: "iqro-2-1",
        volume: 2,
        lessonNumber: 1,
        title: "Mengenal Bentuk Huruf Bersambung",
        focusRule: "Perubahan bentuk huruf di awal, tengah, dan akhir kata",
        teacherTip:
          "Perhatikan posisi titik! Huruf ب ت ث ن ي hampir sama tubuhnya saat disambung; titiknyalah yang membedakan bunyinya.",
        drills: [
          { id: "2-1-1", arabic: "بَتَثَ", latin: "ba-ta-tsa", note: "1 titik bawah, 2 atas, 3 atas" },
          { id: "2-1-2", arabic: "نَيَبَ", latin: "na-ya-ba", note: "Nun 1 atas, Ya 2 bawah, Ba 1 bawah" },
          { id: "2-1-3", arabic: "جَحَخَ", latin: "ja-ḥa-kha", note: "Ekor huruf hilang saat di awal/tengah" },
          { id: "2-1-4", arabic: "سَشَصَ", latin: "sa-sya-sha", note: "Gigi sin/syin tetap terlihat" },
          { id: "2-1-5", arabic: "عَغَعَ", latin: "'a-gha-'a", note: "Ain tengah berbentuk segitiga tertutup" },
          { id: "2-1-6", arabic: "كَتَبَ", latin: "ka-ta-ba", note: "Kaf awal berubah bentuk" },
        ],
      },
      {
        id: "iqro-2-2",
        volume: 2,
        lessonNumber: 2,
        title: "Kata Bersambung & Huruf Putus Kiri",
        focusRule: "Huruf ا د ذ ر ز و tidak menyambung ke huruf kirinya",
        teacherTip:
          "Jika melihat huruf ا د ذ ر ز و di tengah kata, huruf setelahnya kembali berdiri memakai bentuk awal.",
        drills: [
          { id: "2-2-1", arabic: "دَخَلَ", latin: "da-kha-la", note: "Dal putus dengan Kha" },
          { id: "2-2-2", arabic: "ذَهَبَ", latin: "dza-ha-ba", note: "Dzal putus dengan Ha" },
          { id: "2-2-3", arabic: "وَجَدَ", latin: "wa-ja-da", note: "Wawu putus, Jim-Dal sambung" },
          { id: "2-2-4", arabic: "رَزَقَ", latin: "ra-za-qa", note: "Ra dan Zai tidak menyambung kiri" },
          { id: "2-2-5", arabic: "عَمَلَ", latin: "'a-ma-la", note: "Semua huruf bersambung" },
          { id: "2-2-6", arabic: "سَأَلَ", latin: "sa-a-la", note: "Hamzah di atas Alif" },
        ],
      },
      {
        id: "iqro-2-3",
        volume: 2,
        lessonNumber: 3,
        title: "Mad Thabi'i: Fathah Diikuti Alif",
        focusRule: "Bacaan panjang 2 harakat (ا setelah Fathah)",
        teacherTip:
          "Ayunkan suara sepanjang 2 ketukan teratur saat Fathah bertemu Alif atau Fathah tegak, lalu kembali pendek pada huruf tanpa Mad.",
        drills: [
          { id: "2-3-1", arabic: "بَا · بَ", latin: "bā (2 ketuk) · ba (1 ketuk)", note: "Bedakan panjang vs pendek" },
          { id: "2-3-2", arabic: "قَالَ", latin: "qā-la", note: "Qaf panjang 2 harakat, Lam pendek" },
          { id: "2-3-3", arabic: "كَانَ", latin: "kā-na", note: "Kaf panjang, Nun pendek" },
          { id: "2-3-4", arabic: "جَاهَدَ", latin: "jā-ha-da", note: "Hanya Jim yang panjang" },
          { id: "2-3-5", arabic: "عَبَادَا", latin: "'a-bā-dā", note: "Latihan dua mad fathah terpisah" },
          { id: "2-3-6", arabic: "لَا خَافَ", latin: "lā khā-fa", note: "Lam Alif (لا) dibaca lā panjang" },
        ],
      },
      {
        id: "iqro-2-4",
        volume: 2,
        lessonNumber: 4,
        title: "Evaluasi Sambung & Panjang-Pendek",
        focusRule: "Konsistensi tempo 1 vs 2 harakat dalam kata utuh",
        teacherTip:
          "Pastikan huruf pendek tidak ikut terseret panjang saat bersebelahan dengan huruf panjang.",
        drills: [
          { id: "2-4-1", arabic: "تَبَارَكَ", latin: "ta-bā-ra-ka", note: "Hanya Ba panjang 2 harakat" },
          { id: "2-4-2", arabic: "صَالَحَ", latin: "shā-la-ḥa", note: "Shad panjang, Lam-Ha pendek" },
          { id: "2-4-3", arabic: "طَاعَةَ", latin: "thā-'a-ta", note: "Tha panjang, Ain-Ta pendek" },
          { id: "2-4-4", arabic: "نَادَاهَا", latin: "nā-dā-hā", note: "Ketiganya 2 harakat" },
          { id: "2-4-5", arabic: "أَقَامَا", latin: "a-qā-mā", note: "Alif awal pendek, Qaf & Mim panjang" },
          { id: "2-4-6", arabic: "سَمَاوَاتَ", latin: "sa-mā-wā-ta", note: "Fokus ketukan teratur" },
        ],
      },
    ],
  },
  {
    volume: 3,
    title: "Iqro Jilid 3",
    subtitle: "Harakat Kasrah, Dhammah & Mad Ya / Wawu",
    goal: "Menguasai vokal 'i' (Kasrah) dan 'u' (Dhammah), baik bacaan pendek 1 harakat maupun panjang 2 harakat dengan Ya sukun dan Wawu sukun.",
    lessons: [
      {
        id: "iqro-3-1",
        volume: 3,
        lessonNumber: 1,
        title: "Harakat Kasrah (Vokal I Pendek)",
        focusRule: "Tanda garis miring di bawah huruf · bunyi 'i' singkat",
        teacherTip:
          "Jangan membengkokkan bunyi 'i' menjadi 'e'. Ucapkan bersih dengan sedikit menurunkan rahang bawah.",
        drills: [
          { id: "3-1-1", arabic: "بِ تِ ثِ", latin: "bi · ti · tsi", note: "Kasrah pendek" },
          { id: "3-1-2", arabic: "عَلِمَ", latin: "'a-li-ma", note: "Kombinasi Fathah & Kasrah" },
          { id: "3-1-3", arabic: "سَمِعَ", latin: "sa-mi-'a", note: "Mim pendek 'mi'" },
          { id: "3-1-4", arabic: "شَهِدَ", latin: "sya-hi-da", note: "Ha besar berharakat kasrah" },
          { id: "3-1-5", arabic: "رَحِمَ", latin: "ra-ḥi-ma", note: "Ha kecil berharakat kasrah" },
          { id: "3-1-6", arabic: "مَلِكِ", latin: "ma-li-ki", note: "Dua kasrah berturut-turut" },
        ],
      },
      {
        id: "iqro-3-2",
        volume: 3,
        lessonNumber: 2,
        title: "Mad Ya Sukun (Vokal I Panjang 2 Harakat)",
        focusRule: "Kasrah diikuti Ya sukun (ـِيْ / ـِي) dibaca ī panjang",
        teacherTip:
          "Panjangkan vokal 'i' tepat 2 harakat saat Kasrah bertemu Ya mati, tetapi baca singkat jika tidak ada Ya mati.",
        drills: [
          { id: "3-2-1", arabic: "بِيْ · بِ", latin: "bī (2 ketuk) · bi (1 ketuk)", note: "Panjang vs pendek" },
          { id: "3-2-2", arabic: "كَرِيْمِ", latin: "ka-rī-mi", note: "Ra panjang, Mim pendek" },
          { id: "3-2-3", arabic: "رَحِيْمِ", latin: "ra-ḥī-mi", note: "Ha panjang 2 harakat" },
          { id: "3-2-4", arabic: "سَمِيْعِ", latin: "sa-mī-'i", note: "Mim panjang diikuti Ain" },
          { id: "3-2-5", arabic: "عَلِيْمِ", latin: "'a-lī-mi", note: "Lam panjang 'lī'" },
          { id: "3-2-6", arabic: "فِيْ دِيْنِ", latin: "fī dī-ni", note: "Dua mad kasrah teratur" },
        ],
      },
      {
        id: "iqro-3-3",
        volume: 3,
        lessonNumber: 3,
        title: "Harakat Dhammah (Vokal U Pendek)",
        focusRule: "Tanda seperti wawu kecil di atas huruf · bunyi 'u' singkat",
        teacherTip:
          "Monyongkan bibir secara penuh saat mengucapkan Dhammah agar tidak terdengar seperti 'o'.",
        drills: [
          { id: "3-3-1", arabic: "بُ تُ ثُ", latin: "bu · tu · tsu", note: "Dhammah pendek" },
          { id: "3-3-2", arabic: "كُتُبُ", latin: "ku-tu-bu", note: "Tiga dhammah pendek" },
          { id: "3-3-3", arabic: "رُسُلُ", latin: "ru-su-lu", note: "Jangan dipanjangkan" },
          { id: "3-3-4", arabic: "خُلِقَ", latin: "khu-li-qa", note: "Dhammah + Kasrah + Fathah" },
          { id: "3-3-5", arabic: "قُرِئَ", latin: "qu-ri-a", note: "Hamzah di atas Ya tanpa titik" },
          { id: "3-3-6", arabic: "جُعِلَ", latin: "ju-'i-la", note: "Kombinasi u-i-a" },
        ],
      },
      {
        id: "iqro-3-4",
        volume: 3,
        lessonNumber: 4,
        title: "Mad Wawu Sukun & Evaluasi A-I-U",
        focusRule: "Dhammah diikuti Wawu sukun (ـُوْ / ـُو) dibaca ū panjang",
        teacherTip:
          "Alif penanda jamak setelah Wawu (ـُوْا) tidak dibaca. Tetap baca 2 harakat saja pada huruf sebelumnya.",
        drills: [
          { id: "3-4-1", arabic: "بُوْ · بُ", latin: "bū (2 ketuk) · bu (1 ketuk)", note: "Panjang vs pendek" },
          { id: "3-4-2", arabic: "يَقُوْلُ", latin: "ya-qū-lu", note: "Qaf panjang 2 harakat" },
          { id: "3-4-3", arabic: "غَفُوْرُ", latin: "gha-fū-ru", note: "Fa panjang 'fū'" },
          { id: "3-4-4", arabic: "قُلُوْبُ", latin: "qu-lū-bu", note: "Lam panjang, Qaf & Ba pendek" },
          { id: "3-4-5", arabic: "عَامِلُوْا", latin: "'ā-mi-lū", note: "Alif di akhir tidak dibaca" },
          { id: "3-4-6", arabic: "أُوْلُوْا", latin: "ū-lū", note: "Wawu kecil/penanda awal" },
        ],
      },
    ],
  },
  {
    volume: 4,
    title: "Iqro Jilid 4",
    subtitle: "Tanwin, Sukun, Mad Layyin & Qalqalah",
    goal: "Membaca akhiran Tanwin (-an, -in, -un), huruf mati bersukun, bunyi lunak (au/ai), dan pantulan Qalqalah.",
    lessons: [
      {
        id: "iqro-4-1",
        volume: 4,
        lessonNumber: 1,
        title: "Fathatain, Kasratain & Dhammatain",
        focusRule: "Bunyi akhir -an (ـً), -in (ـٍ), dan -un (ـٌ)",
        teacherTip:
          "Baca huruf bertanwin secara singkat (1 ketukan) tanpa menyeret bunyi 'n' kecuali ada hukum tajwid sesudahnya.",
        drills: [
          { id: "4-1-1", arabic: "بًا · بٍ · بٌ", latin: "ban · bin · bun", note: "Tiga jenis tanwin" },
          { id: "4-1-2", arabic: "عَلِيْمًا", latin: "'a-lī-man", note: "Fathatain dengan Alif" },
          { id: "4-1-3", arabic: "لَهَبٍ", latin: "la-ha-bin", note: "Kasratain pada huruf akhir" },
          { id: "4-1-4", arabic: "أَحَدٌ", latin: "a-ḥa-dun", note: "Dhammatain jelas" },
          { id: "4-1-5", arabic: "كِتَابٌ", latin: "ki-tā-bun", note: "Ta panjang 2 harakat + bun" },
          { id: "4-1-6", arabic: "هُدًى", latin: "hu-dan", note: "Tanwin di atas Alif Bengkok" },
        ],
      },
      {
        id: "iqro-4-2",
        volume: 4,
        lessonNumber: 2,
        title: "Huruf Sukun (Mati) Aliran Napas",
        focusRule: "Menyambung huruf hidup ke konsonan mati tanpa memantul",
        teacherTip:
          "Selain huruf Qalqalah (ق ط ب ج د), huruf sukun seperti ل م ن س ف ح tidak boleh memantul atau diberi vokal tambahan 'e'.",
        drills: [
          { id: "4-2-1", arabic: "اَلْحَمْدُ", latin: "al-ḥam-du", note: "Lam & Mim mati bersih" },
          { id: "4-2-2", arabic: "أَنْعَمْتَ", latin: "an-'am-ta", note: "Nun sukun & Mim sukun" },
          { id: "4-2-3", arabic: "يَعْلَمُ", latin: "ya'-la-mu", note: "Ain sukun tidak putus mendadak" },
          { id: "4-2-4", arabic: "يَسْتَمِعُ", latin: "yas-ta-mi-'u", note: "Sin sukun berdesis halus" },
          { id: "4-2-5", arabic: "مُفْلِحُوْنَ", latin: "muf-li-ḥū-na", note: "Fa sukun mengalir ringan" },
          { id: "4-2-6", arabic: "نَعْبُدُ", latin: "na'-bu-du", note: "Ain sukun jelas" },
        ],
      },
      {
        id: "iqro-4-3",
        volume: 4,
        lessonNumber: 3,
        title: "Mad Layyin (Bunyi Lunak AU & AI)",
        focusRule: "Fathah diikuti Wawu sukun (ـَوْ = au) atau Ya sukun (ـَيْ = ai)",
        teacherTip:
          "Ucapkan lembut dengan meluncurkan suara ke 'u' atau 'i', jangan seperti 'aw' atau 'ay' yang kaku.",
        drills: [
          { id: "4-3-1", arabic: "خَوْفٍ", latin: "khau-fin", note: "Fathah + Wawu sukun = khau" },
          { id: "4-3-2", arabic: "بَيْتٍ", latin: "bai-tin", note: "Fathah + Ya sukun = bai" },
          { id: "4-3-3", arabic: "يَوْمٍ", latin: "yau-min", note: "Yau lembut" },
          { id: "4-3-4", arabic: "عَلَيْكُمْ", latin: "'a-lai-kum", note: "Lai + Mim sukun" },
          { id: "4-3-5", arabic: "قَوْلًا", latin: "qau-lan", note: "Qau + tanwin fathah" },
          { id: "4-3-6", arabic: "قُرَيْشٍ", latin: "qu-rai-syin", note: "Bunyi lunak rai" },
        ],
      },
      {
        id: "iqro-4-4",
        volume: 4,
        lessonNumber: 4,
        title: "Huruf Qalqalah (Pantulan Jelas)",
        focusRule: "Huruf ق ط ب ج د bersukun dibaca memantul",
        teacherTip:
          "Ingat singkatannya: BA-JU-DI-THO-QO (ب ج د ط ق). Saat bersukun, pantulkan bunyinya secara mantap dan ringan.",
        drills: [
          { id: "4-4-1", arabic: "أَبْ · أَجْ · أَدْ", latin: "ab · aj · ad (memantul)", note: "Pantulan ringan" },
          { id: "4-4-2", arabic: "أَطْ · أَقْ", latin: "ath · aq (pantul tebal)", note: "Qalqalah huruf tebal" },
          { id: "4-4-3", arabic: "يَقْطَعُ", latin: "yaq-ṭa-'u", note: "Qaf sukun memantul" },
          { id: "4-4-4", arabic: "يَدْخُلُ", latin: "yad-khu-lu", note: "Dal sukun memantul" },
          { id: "4-4-5", arabic: "سُبْحَانَ", latin: "sub-ḥā-na", note: "Ba sukun memantul" },
          { id: "4-4-6", arabic: "تَجْرِيْ", latin: "taj-rī", note: "Jim sukun memantul" },
        ],
      },
    ],
  },
  {
    volume: 5,
    title: "Iqro Jilid 5",
    subtitle: "Alif Lam, Tasydid, Ghunnah & Cara Waqaf",
    goal: "Menguasai Alif Lam Qamariyah/Syamsiyah, penekanan Tasydid, dengung Ghunnah, serta cara menghentikan bacaan di akhir ayat.",
    lessons: [
      {
        id: "iqro-5-1",
        volume: 5,
        lessonNumber: 1,
        title: "Alif Lam Qamariyah vs Syamsiyah",
        focusRule: "اَلْ dibaca jelas pada Qamariyah, melebur ke tasydid pada Syamsiyah",
        teacherTip:
          "Jika setelah ال ada huruf bertasydid, huruf Lam tidak dibaca melainkan langsung masuk ke huruf berikutnya.",
        drills: [
          { id: "5-1-1", arabic: "اَلْقَمَرُ", latin: "al-qa-ma-ru", note: "Qamariyah: Lam dibaca jelas" },
          { id: "5-1-2", arabic: "اَلْحَمْدُ", latin: "al-ḥam-du", note: "Qamariyah: Lam sukun jelas" },
          { id: "5-1-3", arabic: "اَلشَّمْسُ", latin: "asy-syam-su", note: "Syamsiyah: Lam melebur ke Syin" },
          { id: "5-1-4", arabic: "اَلرَّحْمٰنُ", latin: "ar-raḥ-mā-nu", note: "Syamsiyah: langsung ke Ra" },
          { id: "5-1-5", arabic: "اَلصِّرٰطَ", latin: "ash-shi-rā-ṭa", note: "Syamsiyah + Alif tegak" },
          { id: "5-1-6", arabic: "وَالضُّحٰى", latin: "wadh-dhu-ḥā", note: "Wawu langsung masuk Dhad" },
        ],
      },
      {
        id: "iqro-5-2",
        volume: 5,
        lessonNumber: 2,
        title: "Tasydid (Syaddah) & Tekanan Huruf",
        focusRule: "Menekan huruf bertasydid sebelum melepas harakatnya",
        teacherTip:
          "Bayangkan huruf bertasydid sebagai dua huruf kembar: tahan sejenak pada konsonan pertama lalu ucapkan vokal huruf kedua.",
        drills: [
          { id: "5-2-1", arabic: "رَبِّيْ", latin: "rab-bī", note: "Ba ditekan ganda" },
          { id: "5-2-2", arabic: "إِيَّاكَ", latin: "iy-yā-ka", note: "Ya ditekan ganda + panjang" },
          { id: "5-2-3", arabic: "قَدَّرَ", latin: "qad-da-ra", note: "Dal tasydid (bukan memantul)" },
          { id: "5-2-4", arabic: "حَتّٰى", latin: "ḥat-tā", note: "Ta tasydid + Alif tegak" },
          { id: "5-2-5", arabic: "قُوَّةٍ", latin: "quw-wa-tin", note: "Wawu bertasydid" },
          { id: "5-2-6", arabic: "سَبِّحْ", latin: "sab-biḥ", note: "Ba tasydid + Ha sukun" },
        ],
      },
      {
        id: "iqro-5-3",
        volume: 5,
        lessonNumber: 3,
        title: "Ghunnah (Dengung Nun & Mim Bertasydid)",
        focusRule: "نّ dan مّ ditahan mendengung di hidung ±2 harakat",
        teacherTip:
          "Setiap bertemu نّ atau مّ, jangan langsung lewat! Tahan getaran suaranya di rongga hidung sekitar 2 ketukan.",
        drills: [
          { id: "5-3-1", arabic: "إِنَّ", latin: "in-na (dengung 2 ketuk)", note: "Nun bertasydid" },
          { id: "5-3-2", arabic: "ثُمَّ", latin: "tsum-ma (dengung 2 ketuk)", note: "Mim bertasydid" },
          { id: "5-3-3", arabic: "عَمَّ", latin: "'am-ma", note: "Awal Juz Amma" },
          { id: "5-3-4", arabic: "مِنَ الْجِنَّةِ", latin: "mi-nal-jin-na-ti", note: "Nun bertasydid ditahan" },
          { id: "5-3-5", arabic: "وَأَنَّهُمْ", latin: "wa-an-na-hum", note: "Dengung jelas sebelum Ha" },
          { id: "5-3-6", arabic: "مِمَّا", latin: "mim-mā", note: "Dengung Mim + Mad Alif" },
        ],
      },
      {
        id: "iqro-5-4",
        volume: 5,
        lessonNumber: 4,
        title: "Cara Berhenti (Waqaf) di Akhir Ayat",
        focusRule: "Huruf terakhir disukun saat berhenti; Ta Marbuthah (ة) menjadi Ha (هْ)",
        teacherTip:
          "Saat berhenti: harakat akhir (a/i/u/in/un) dimatikan, Ta Marbuthah (ة) berubah bunyi menjadi 'h' mati, dan Fathatain (ـًا) menjadi panjang 2 harakat.",
        drills: [
          { id: "5-4-1", arabic: "الْعَالَمِيْنَ ← الْعَالَمِيْنْ", latin: "al-'ā-la-mīn", note: "Mad Aridh Lissukun 2–6 ketuk" },
          { id: "5-4-2", arabic: "اَلْقَارِعَةُ ← اَلْقَارِعَهْ", latin: "al-qā-ri-'ah", note: "Ta Marbuthah dibaca 'h' mati" },
          { id: "5-4-3", arabic: "حَكِيْمًا ← حَكِيْمَا", latin: "ḥa-kī-mā", note: "Mad 'Iwadh (2 harakat)" },
          { id: "5-4-4", arabic: "أَحَدٌ ← أَحَدْ", latin: "a-ḥad", note: "Qalqalah Kubra memantul kuat" },
          { id: "5-4-5", arabic: "اَلْفَلَقِ ← اَلْفَلَقْ", latin: "al-fa-laq", note: "Qaf dimatikan memantul mantap" },
          { id: "5-4-6", arabic: "تَبَّتْ يَدَا", latin: "tab-bat ya-dā", note: "Latihan jeda akhir" },
        ],
      },
    ],
  },
  {
    volume: 6,
    title: "Iqro Jilid 6",
    subtitle: "Tajwid Dasar, Huruf Muqatha'ah & Latihan Ayat",
    goal: "Menerapkan hukum Nun Sukun/Tanwin (Idgham, Ikhfa, Iqlab), Mad Wajib/Jaiz, tanda Waqaf, serta siap membaca mushaf Al-Qur'an.",
    lessons: [
      {
        id: "iqro-6-1",
        volume: 6,
        lessonNumber: 1,
        title: "Idgham, Iqlab & Ikhfa Dasar",
        focusRule: "Hukum Nun Sukun & Tanwin dengan pewarnaan tajwid",
        teacherTip:
          "Perhatikan warna tajwid: Hijau Tosca untuk Idgham (melebur), Ungu untuk Iqlab (menjadi Mim dengung), dan Kuning/Emas untuk Ikhfa (samar mendengung).",
        useTajwid: true,
        drills: [
          { id: "6-1-1", arabic: "مَنْ يَعْمَلْ", latin: "may-ya'-mal", note: "Idgham Bighunnah (melebur + dengung)" },
          { id: "6-1-2", arabic: "مِنْ رَّبِّهِمْ", latin: "mir-rab-bi-him", note: "Idgham Bilaghunnah (tanpa dengung)" },
          { id: "6-1-3", arabic: "مِنْ بَعْدِ", latin: "mim-ba'-di", note: "Iqlab: Nun berubah jadi Mim dengung" },
          { id: "6-1-4", arabic: "مِنْ شَرِّ", latin: "ming-syar-ri", note: "Ikhfa: dibaca samar mendengung" },
          { id: "6-1-5", arabic: "اِنْسَانٍ", latin: "ing-sā-nin", note: "Ikhfa di tengah kata" },
          { id: "6-1-6", arabic: "سَمِيْعٌ بَصِيْرٌ", latin: "sa-mī-'um ba-shīr", note: "Tanwin bertemu Ba (Iqlab)" },
        ],
      },
      {
        id: "iqro-6-2",
        volume: 6,
        lessonNumber: 2,
        title: "Mad Panjang (4–6 Harakat) & Muqatha'ah",
        focusRule: "Tanda gelombang ( ٓ ) panjang 4–6 ketukan & pembuka surah",
        teacherTip:
          "Huruf pembuka surah (Fawatihus Suwar) dibaca sesuai nama asli hurufnya, bukan dengan bunyi a-i-u.",
        useTajwid: true,
        drills: [
          { id: "6-2-1", arabic: "جَآءَ", latin: "jā-a (4–5 ketuk)", note: "Mad Wajib Muttashil" },
          { id: "6-2-2", arabic: "فِيْ أَنْفُسِكُمْ", latin: "fī an-fu-si-kum (4–5 ketuk)", note: "Mad Jaiz Munfashil" },
          { id: "6-2-3", arabic: "وَلَا الضَّآلِّيْنَ", latin: "wa-ladh-dhāl-līn (6 ketuk)", note: "Mad Lazim Mutsaqqal Kilmi" },
          { id: "6-2-4", arabic: "الٓمٓ", latin: "Alif · Lām · Mīm", note: "Lam & Mim dibaca 6 harakat" },
          { id: "6-2-5", arabic: "يٰسٓ", latin: "Yā · Sīn", note: "Ya 2 harakat, Sin 6 harakat" },
          { id: "6-2-6", arabic: "حٰمٓ", latin: "Ḥā · Mīm", note: "Ha 2 harakat, Mim 6 harakat" },
        ],
      },
      {
        id: "iqro-6-3",
        volume: 6,
        lessonNumber: 3,
        title: "Praktik Tanda Waqaf di Dalam Ayat",
        focusRule: "Membaca kalimat dengan tanda صلى · قلى · ج · لا",
        teacherTip:
          "Latih pernapasan agar berhenti di tempat yang tepat. Jika berhenti sebelum tanda waqaf karena kehabisan napas, ulangi dari satu atau dua kata sebelumnya.",
        useTajwid: true,
        drills: [
          { id: "6-3-1", arabic: "ذٰلِكَ الْكِتٰبُ لَا رَيْبَ ۛ فِيْهِ ۛ", latin: "dzā-li-kal-ki-tā-bu lā rai-ba fīh", note: "Waqaf Mu'anaqah (ۛ ۛ — berhenti di salah satu)" },
          { id: "6-3-2", arabic: "إِنَّ اللّٰهَ بِكُلِّ شَيْءٍ عَلِيْمٌ ۖ وَلَا تَتَّبِعُوْا", latin: "in-nal-lā-ha bi-kul-li syai-in 'a-līm...", note: "Tanda ۖ (صلى) — lanjut lebih utama" },
          { id: "6-3-3", arabic: "قُلْ رَبِّيْ أَعْلَمُ بِعِدَّتِهِمْ ۗ مَا يَعْلَمُهُمْ إِلَّا قَلِيْلٌ", latin: "qul rab-bī a'-la-mu bi-'id-da-ti-him | mā ya'-la-mu-hum...", note: "Tanda ۗ (قلى) — berhenti lebih utama" },
          { id: "6-3-4", arabic: "قُلْ هُوَ اللّٰهُ أَحَدٌ ۚ اَللّٰهُ الصَّمَدُ", latin: "qul hu-wal-lā-hu a-ḥad | al-lā-hush-sha-mad", note: "Tanda ۚ (ج) — Waqaf Jaiz + Lafaz Allah tebal" },
          { id: "6-3-5", arabic: "اَلَّذِيْنَ تَتَوَفّٰىهُمُ الْمَلٰٓئِكَةُ طَيِّبِيْنَ ۙ يَقُوْلُوْنَ", latin: "al-la-dzī-na ta-ta-waf-fā-hu-mul-ma-lā-i-ka-tu thay-yi-bī-na ya-qū-lūn", note: "Tanda ۙ (لا) — teruskan, jangan berhenti di tengah" },
          { id: "6-3-6", arabic: "بِسْمِ اللّٰهِ مَجْرٰىهَا وَمُرْسٰىهَا", latin: "bis-mil-lā-hi maj-rā-hā wa mur-sā-hā", note: "Lafaz Allah tipis (Tarqiq) setelah Kasrah" },
        ],
      },
      {
        id: "iqro-6-4",
        volume: 6,
        lessonNumber: 4,
        title: "Latihan Ayat Pendek Al-Qur'an",
        focusRule: "Penerapan lengkap tajwid, mad, dan waqaf siap baca Al-Qur'an",
        teacherTip:
          "Selamat! Setelah lancar membaca halaman ini sesuai kaidah panjang-pendek dan dengungnya, Anda siap melanjutkan membaca mushaf Al-Qur'an di menu Al-Qur'an & Tafsir.",
        useTajwid: true,
        drills: [
          { id: "6-4-1", arabic: "إِنَّا أَعْطَيْنٰكَ الْكَوْثَرَ", latin: "in-nā a'-thai-nā-kal-kau-tsar", note: "QS. Al-Kautsar: 1" },
          { id: "6-4-2", arabic: "فَصَلِّ لِرَبِّكَ وَانْحَرْ", latin: "fa-shal-li li-rab-bi-ka wan-ḥar", note: "QS. Al-Kautsar: 2" },
          { id: "6-4-3", arabic: "إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ", latin: "in-na syā-ni-a-ka hu-wal-ab-tar", note: "QS. Al-Kautsar: 3" },
          { id: "6-4-4", arabic: "إِذَا جَآءَ نَصْرُ اللّٰهِ وَالْفَتْحُ", latin: "i-dzā jā-a nash-rul-lā-hi wal-fatḥ", note: "QS. An-Nasr: 1" },
          { id: "6-4-5", arabic: "قُلْ أَعُوْذُ بِرَبِّ النَّاسِ", latin: "qul a-'ū-dzu bi-rab-bin-nās", note: "QS. An-Nas: 1" },
          { id: "6-4-6", arabic: "مَلِكِ النَّاسِ · إِلٰهِ النَّاسِ", latin: "ma-li-kin-nās · i-lā-hin-nās", note: "QS. An-Nas: 2–3" },
        ],
      },
    ],
  },
];

export const ALL_IQRO_LESSONS: IqroLesson[] = IQRO_VOLUMES.flatMap(
  (vol) => vol.lessons
);

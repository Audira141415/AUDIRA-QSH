import {
  BookHeart,
  BookMarked,
  BookOpen,
  Calculator,
  Clock,
  Compass,
  Download,
  GraduationCap,
  HandHeart,
  Home,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
  UserCircle2,
  type LucideIcon,
} from "lucide-react";

export type NavCategoryId = "quran" | "sholat" | "dzikir" | "pribadi";

export interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  description: string;
  badge?: string;
  icon: LucideIcon;
  category: NavCategoryId;
  accent?: "default" | "gold";
}

export interface NavCategory {
  id: NavCategoryId;
  title: string;
  shortTitle: string;
  subtitle: string;
  items: NavItem[];
}

export const HOME_NAV_ITEM = {
  href: "/",
  label: "Beranda",
  shortLabel: "Beranda",
  description: "Ringkasan jadwal sholat, tilawah terakhir, dan ayat harian",
  icon: Home,
} as const;

export const NAV_CATEGORIES: NavCategory[] = [
  {
    id: "quran",
    title: "Al-Qur'an & Tilawah",
    shortTitle: "Al-Qur'an",
    subtitle: "Baca mushaf, tafsir Kemenag, dan pantau khatam",
    items: [
      {
        href: "/quran",
        label: "Al-Qur'an & Tafsir",
        shortLabel: "Al-Qur'an",
        description: "114 Surah, terjemahan & tafsir Kemenag",
        badge: "114 Surah",
        icon: BookOpen,
        category: "quran",
      },
      {
        href: "/iqro",
        label: "Belajar Iqro & Hijaiyah",
        shortLabel: "Iqro",
        description: "Huruf hijaiyah, harakat, tanda baca & Iqro 1–6",
        badge: "Iqro 1–6",
        icon: GraduationCap,
        category: "quran",
        accent: "gold",
      },
      {
        href: "/ibadah",
        label: "Khatam & Tracker",
        shortLabel: "Khatam",
        description: "Target khatam, streak tilawah & sholat",
        badge: "Target",
        icon: Target,
        category: "quran",
      },
    ],
  },
  {
    id: "sholat",
    title: "Sholat & Kiblat",
    shortTitle: "Sholat",
    subtitle: "Waktu sholat, panduan tata cara, dan arah kiblat",
    items: [
      {
        href: "/sholat",
        label: "Jadwal Sholat",
        shortLabel: "Jadwal",
        description: "5 waktu, imsak, dhuha & kalender Hijriah",
        badge: "Kemenag",
        icon: Clock,
        category: "sholat",
      },
      {
        href: "/panduan-sholat",
        label: "Panduan Sholat",
        shortLabel: "Panduan",
        description: "24 jenis wajib/sunnah, gerakan & wudhu",
        badge: "24 Jenis",
        icon: BookMarked,
        category: "sholat",
      },
      {
        href: "/kiblat",
        label: "Arah Kiblat",
        shortLabel: "Kiblat",
        description: "Kompas Ka'bah & derajat kiblat akurat",
        badge: "Kompas",
        icon: Compass,
        category: "sholat",
      },
    ],
  },
  {
    id: "dzikir",
    title: "Dzikir, Doa & Asma",
    shortTitle: "Dzikir & Doa",
    subtitle: "Amalan dzikir harian, doa mustajab, dan 99 Nama Allah",
    items: [
      {
        href: "/dzikir",
        label: "Dzikir & Doa",
        shortLabel: "Dzikir",
        description: "Pagi, petang, setelah sholat & 227 doa",
        badge: "227 Doa",
        icon: HandHeart,
        category: "dzikir",
      },
      {
        href: "/asmaul-husna",
        label: "Asmaul Husna",
        shortLabel: "Asmaul Husna",
        description: "99 Nama Allah beserta arti & pelafalan",
        badge: "99 Nama",
        icon: BookHeart,
        category: "dzikir",
        accent: "gold",
      },
      {
        href: "/tasbih",
        label: "Tasbih Digital",
        shortLabel: "Tasbih",
        description: "Penghitung dzikir target 33, 99, 100",
        badge: "Counter",
        icon: Sparkles,
        category: "dzikir",
      },
    ],
  },
  {
    id: "pribadi",
    title: "Pribadi & Pengaturan",
    shortTitle: "Pribadi",
    subtitle: "Ayat tersimpan, penyimpanan offline, dan preferensi",
    items: [
      {
        href: "/zakat",
        label: "Kalkulator Zakat",
        shortLabel: "Zakat",
        description: "Hitung zakat fitrah, penghasilan, maal & emas",
        badge: "Fitrah & Maal",
        icon: Calculator,
        category: "pribadi",
      },
      {
        href: "/akun",
        label: "Akun & QSH Pro",
        shortLabel: "Akun",
        description: "Login, sinkronisasi cloud & paket QSH Pro",
        badge: "Pro",
        icon: UserCircle2,
        category: "pribadi",
        accent: "gold",
      },
      {
        href: "/lainnya",
        label: "Bookmark & Setelan",
        shortLabel: "Setelan",
        description: "Ayat tersimpan, offline cache & backup JSON",
        badge: "Offline",
        icon: SlidersHorizontal,
        category: "pribadi",
      },
      {
        href: "/unduh",
        label: "Unduh Android APK",
        shortLabel: "Unduh APK",
        description: "APK resmi, verifikasi SHA-256, panduan pasang & lisensi",
        badge: "APK",
        icon: Download,
        category: "pribadi",
        accent: "gold",
      },
      {
        href: "/tentang",
        label: "Tentang, Aturan & Lisensi",
        shortLabel: "Tentang",
        description: "EULA, lisensi AUDIRA, ketentuan & privasi",
        badge: "Lisensi",
        icon: ShieldCheck,
        category: "pribadi",
      },
    ],
  },
];

export const MOBILE_PRIMARY_TABS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/quran", label: "Al-Qur'an", icon: BookOpen },
  { href: "/sholat", label: "Sholat", icon: Clock },
  { href: "/dzikir", label: "Dzikir", icon: HandHeart },
] as const;

const SECONDARY_ROUTES = [
  "/zakat",
  "/akun",
  "/iqro",
  "/panduan-sholat",
  "/kiblat",
  "/tasbih",
  "/ibadah",
  "/asmaul-husna",
  "/lainnya",
  "/unduh",
  "/tentang",
  "/lisensi",
  "/privasi",
  "/ketentuan",
  "/penafian",
  "/pengembalian-dana",
];

export function isSecondaryRoute(pathname: string): boolean {
  return SECONDARY_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

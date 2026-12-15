import type { AdzanMuadzinId } from "@/data/adzan-data";
import type { QariId } from "@/types/quran";

export type PlanTier = "free" | "pro";
export type BillingCycle = "monthly" | "yearly" | "lifetime" | "trial";
export type PaymentMethodId = "qris" | "ewallet" | "google_play" | "voucher" | "trial";

export type ProFeatureKey =
  | "cloud_sync"
  | "offline_full"
  | "all_qari"
  | "all_muadzin"
  | "iqro_advanced"
  | "memorize_tools"
  | "hd_share_card";

export interface ProFeatureMeta {
  key: ProFeatureKey;
  title: string;
  shortLabel: string;
  description: string;
  benefit: string;
}

export const PRO_FEATURES: Record<ProFeatureKey, ProFeatureMeta> = {
  cloud_sync: {
    key: "cloud_sync",
    title: "Cloud Sync Lintas Perangkat",
    shortLabel: "Cloud Sync",
    description:
      "Simpan & pulihkan otomatis bookmark, catatan tadabbur, streak tilawah, target khatam, dan progres Iqro ke akun Anda.",
    benefit: "Sinkronisasi aman antar perangkat kapan saja",
  },
  offline_full: {
    key: "offline_full",
    title: "Unduh Offline Seluruh 114 Surah",
    shortLabel: "114 Surah Offline",
    description:
      "Unduh 114 surah dan tafsir Kemenag sekaligus untuk dibaca penuh di pesawat, perjalanan jauh, atau area tanpa sinyal.",
    benefit: "Akses 114 Surah + Tafsir 100% tanpa internet",
  },
  all_qari: {
    key: "all_qari",
    title: "Koleksi 6 Qari Murottal Internasional",
    shortLabel: "6 Qari Lengkap",
    description:
      "Nikmati pilihan Qari lengkap (Al-Juhany, Al-Qasim, Al-Dossari, Yasser Al-Dosari) selain Al-Afasi & As-Sudais.",
    benefit: "Bebas pilih seluruh 6 Qari Murottal",
  },
  all_muadzin: {
    key: "all_muadzin",
    title: "Semua Muadzin & Adzan Subuh Khusus",
    shortLabel: "Muadzin Lengkap",
    description:
      "Buka suara Adzan Masjid Nabawi Madinah, Syaikh Nasser Al-Qatami, serta Adzan Subuh Tatswib Syaikh Mishary Alafasy.",
    benefit: "Adzan Nabawi, Al-Qatami & Subuh Khusus",
  },
  iqro_advanced: {
    key: "iqro_advanced",
    title: "Kurikulum Iqro Lanjutan (Jilid 3–6)",
    shortLabel: "Iqro Jilid 3–6",
    description:
      "Lanjutkan pembelajaran Mad Thabi'i, Sukun, Tasydid, Tanwin, Qalqalah, Waqaf, hingga latihan membaca ayat Al-Qur'an di Jilid 3–6.",
    benefit: "Kurikulum tuntas Iqro Jilid 1 sampai 6",
  },
  memorize_tools: {
    key: "memorize_tools",
    title: "Mode Uji Hafalan & Loop Ayat A–B",
    shortLabel: "Alat Hafalan",
    description:
      "Samarkan kata Arab untuk menguji hafalan dan atur pengulangan rentang ayat (Loop A–B) di pemutar murottal.",
    benefit: "Mode Uji Hafalan & Loop A–B Muraja'ah",
  },
  hd_share_card: {
    key: "hd_share_card",
    title: "Kartu Ayat HD Tema Eksklusif",
    shortLabel: "Kartu Ayat HD",
    description:
      "Ekspor kartu ayat tema Zamrud & Midnight Gold, rasio 9:16 Story Instagram/WhatsApp, serta opsi bersih tanpa watermark.",
    benefit: "Tema Zamrud/Midnight, 9:16 Story & Tanpa Watermark",
  },
};

export interface PricingPlanOption {
  cycle: Exclude<BillingCycle, "trial">;
  name: string;
  priceLabel: string;
  priceNumeric: number;
  periodLabel: string;
  badge?: string;
  description: string;
}

export const PRICING_PLANS: PricingPlanOption[] = [
  {
    cycle: "monthly",
    name: "Bulanan",
    priceLabel: "Rp 15.000",
    priceNumeric: 15000,
    periodLabel: "/ bulan",
    description: "Fleksibel per bulan, dapat dihentikan kapan saja.",
  },
  {
    cycle: "yearly",
    name: "Tahunan",
    priceLabel: "Rp 99.000",
    priceNumeric: 99000,
    periodLabel: "/ tahun",
    badge: "Hemat 45%",
    description: "Setara Rp 8.250/bulan — pilihan paling hemat sepanjang tahun.",
  },
  {
    cycle: "lifetime",
    name: "Sekali Bayar",
    priceLabel: "Rp 179.000",
    priceNumeric: 179000,
    periodLabel: "selamanya",
    badge: "Terfavorit",
    description: "Bayar sekali seumur hidup tanpa biaya berulang + infaq pengembangan.",
  },
];

export const PAYMENT_METHOD_OPTIONS: Array<{
  id: Exclude<PaymentMethodId, "voucher" | "trial">;
  label: string;
}> = [
  { id: "qris", label: "QRIS" },
  { id: "ewallet", label: "E-Wallet / VA" },
  { id: "google_play", label: "Google Play" },
];

export const FREE_QARI_IDS: readonly QariId[] = ["05", "03"];
export const FREE_MUADZIN_IDS: readonly AdzanMuadzinId[] = ["makkah"];
export const FREE_IQRO_MAX_VOLUME = 2;

export function isQariFree(qariId: QariId): boolean {
  return FREE_QARI_IDS.includes(qariId);
}

export function isMuadzinFree(muadzinId: AdzanMuadzinId): boolean {
  return FREE_MUADZIN_IDS.includes(muadzinId);
}

export function isIqroVolumeFree(volume: number): boolean {
  return volume <= FREE_IQRO_MAX_VOLUME;
}

export const CORE_FREE_HIGHLIGHTS: string[] = [
  "Al-Qur'an 114 Surah lengkap + terjemahan Kemenag & Tajwid",
  "Jadwal Sholat akurat Kemenag RI, Kompas Kiblat & Notifikasi Adzan Makkah",
  "Dzikir Pagi-Petang, 227 Doa Harian, Tasbih Digital & Asmaul Husna",
  "Belajar 30 Huruf Hijaiyah, Harakat, Tanda Baca, Kuis & Iqro Jilid 1–2",
];

export function formatCycleLabel(cycle: BillingCycle | null): string {
  switch (cycle) {
    case "monthly":
      return "Bulanan";
    case "yearly":
      return "Tahunan";
    case "lifetime":
      return "Lifetime (Selamanya)";
    case "trial":
      return "Uji Coba 7 Hari";
    default:
      return "Gratis";
  }
}

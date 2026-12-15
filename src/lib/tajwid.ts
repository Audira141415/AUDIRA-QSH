export type TajwidRuleId =
  | "ghunnah"
  | "qalqalah"
  | "iqlab"
  | "idgham"
  | "idgham_bila"
  | "ikhfa"
  | "mim_sukun"
  | "mad";

export interface TajwidRuleMeta {
  id: TajwidRuleId;
  label: string;
  arabicName: string;
  description: string;
  cssVar: string;
  immersiveColor: string;
  dotColor: string;
}

export const TAJWID_RULES: TajwidRuleMeta[] = [
  {
    id: "ghunnah",
    label: "Ghunnah",
    arabicName: "غُنَّة",
    description: "Nun (نّ) atau Mim (مّ) bertasydid — ditahan mendengung ±2 harakat.",
    cssVar: "var(--tajwid-ghunnah)",
    immersiveColor: "#6ee7b7",
    dotColor: "#10b981",
  },
  {
    id: "qalqalah",
    label: "Qalqalah",
    arabicName: "قَلْقَلَة",
    description: "Huruf ق ط ب ج د bersukun (Qalqalah Sughra) — dibaca memantul jelas.",
    cssVar: "var(--tajwid-qalqalah)",
    immersiveColor: "#7dd3fc",
    dotColor: "#0ea5e9",
  },
  {
    id: "iqlab",
    label: "Iqlab",
    arabicName: "إِقْلَاب",
    description: "Nun sukun atau tanwin bertemu huruf Ba (ب) — bunyi berubah menjadi mim dengung.",
    cssVar: "var(--tajwid-iqlab)",
    immersiveColor: "#c4b5fd",
    dotColor: "#8b5cf6",
  },
  {
    id: "idgham",
    label: "Idgham Bighunnah",
    arabicName: "إِدْغَام بِغُنَّة",
    description: "Nun sukun atau tanwin bertemu ي ن م و — melebur disertai dengung ±2 harakat.",
    cssVar: "var(--tajwid-idgham)",
    immersiveColor: "#5eead4",
    dotColor: "#14b8a6",
  },
  {
    id: "idgham_bila",
    label: "Idgham Bilaghunnah",
    arabicName: "إِدْغَام بِلَا غُنَّة",
    description: "Nun sukun atau tanwin bertemu ل atau ر — melebur sempurna tanpa dengung.",
    cssVar: "var(--tajwid-idgham-bila)",
    immersiveColor: "#22d3ee",
    dotColor: "#0891b2",
  },
  {
    id: "ikhfa",
    label: "Ikhfa Haqiqi",
    arabicName: "إِخْفَاء",
    description: "Nun sukun atau tanwin bertemu 15 huruf ikhfa — dibaca samar mendengung.",
    cssVar: "var(--tajwid-ikhfa)",
    immersiveColor: "#fcd34d",
    dotColor: "#f59e0b",
  },
  {
    id: "mim_sukun",
    label: "Hukum Mim Sukun",
    arabicName: "مِيم سَاكِنَة",
    description: "Mim sukun (مْ) bertemu ب (Ikhfa Syafawi) atau م (Idgham Mimi) — dibaca mendengung.",
    cssVar: "var(--tajwid-mim-sukun)",
    immersiveColor: "#fbbf24",
    dotColor: "#d97706",
  },
  {
    id: "mad",
    label: "Mad Wajib / Jaiz",
    arabicName: "مَدّ",
    description: "Bacaan panjang bertanda gelombang ( ٓ ) atau alif mamdudah (آ) sepanjang 4–5 harakat.",
    cssVar: "var(--tajwid-mad)",
    immersiveColor: "#fda4af",
    dotColor: "#f43f5e",
  },
];

export const TAJWID_RULE_MAP: Record<TajwidRuleId, TajwidRuleMeta> =
  Object.fromEntries(TAJWID_RULES.map((r) => [r.id, r])) as Record<
    TajwidRuleId,
    TajwidRuleMeta
  >;

const DIACRITICS_SET = new Set([
  "\u064B",
  "\u064C",
  "\u064D",
  "\u064E",
  "\u064F",
  "\u0650",
  "\u0651",
  "\u0652",
  "\u0653",
  "\u0654",
  "\u0655",
  "\u0656",
  "\u0657",
  "\u0658",
  "\u0670",
  "\u06D6",
  "\u06D7",
  "\u06D8",
  "\u06D9",
  "\u06DA",
  "\u06DB",
  "\u06DC",
  "\u06DF",
  "\u06E0",
  "\u06E1",
  "\u06E2",
  "\u06E3",
  "\u06E4",
  "\u06E5",
  "\u06E6",
  "\u06E7",
  "\u06E8",
  "\u06EA",
  "\u06EB",
  "\u06EC",
  "\u06ED",
]);

const TANWIN_RE = /[\u064B\u064C\u064D]/;
const SUKUN_RE = /[\u0652\u06E1]/;
const SHADDAH = "\u0651";
const MAD_MARK_RE = /[\u0653\u06E4]/;
const IQLAB_MIM_RE = /[\u06E2\u06ED]/;

const QALQALAH_LETTERS = new Set(["ق", "ط", "ب", "ج", "د"]);
const IDGHAM_BIGHUNNAH_LETTERS = new Set(["ي", "ن", "م", "و"]);
const IDGHAM_BILAGHUNNAH_LETTERS = new Set(["ل", "ر"]);
const IKHFA_LETTERS = new Set([
  "ت",
  "ث",
  "ج",
  "د",
  "ذ",
  "ز",
  "س",
  "ش",
  "ص",
  "ض",
  "ط",
  "ظ",
  "ف",
  "ق",
  "ك",
]);

interface GraphemeCluster {
  base: string;
  marks: string;
  raw: string;
}

function splitClusters(word: string): GraphemeCluster[] {
  const clusters: GraphemeCluster[] = [];
  for (const ch of word) {
    if (DIACRITICS_SET.has(ch) && clusters.length > 0) {
      const prev = clusters[clusters.length - 1];
      prev.marks += ch;
      prev.raw += ch;
    } else {
      clusters.push({ base: ch, marks: "", raw: ch });
    }
  }
  return clusters;
}

function firstArabicLetter(word?: string): string | null {
  if (!word) return null;
  for (const ch of word) {
    if (!DIACRITICS_SET.has(ch) && /[\u0621-\u064A\u0671]/.test(ch)) {
      return ch;
    }
  }
  return null;
}

export interface TajwidSegment {
  text: string;
  rule: TajwidRuleId | null;
}

/**
 * Mengidentifikasi aturan tajwid inti dalam satu kata Arab secara non-destruktif.
 * Menggabungkan segmen berturutan beraturan sama agar meminimalkan span DOM dan menjaga sambungan ligatur.
 */
export function segmentWordTajwid(
  word: string,
  nextWord?: string
): TajwidSegment[] {
  const clusters = splitClusters(word);
  if (clusters.length === 0) return [{ text: word, rule: null }];

  const clusterRules: Array<TajwidRuleId | null> = clusters.map((c, idx) => {
    const nextCluster = clusters[idx + 1];
    const isLastCluster = idx === clusters.length - 1;
    const isTrailingSilentSupportAlif =
      idx + 1 === clusters.length - 1 &&
      Boolean(nextCluster) &&
      (nextCluster.base === "ا" || nextCluster.base === "ى") &&
      nextCluster.marks === "";

    const crossesWordBoundary = isLastCluster || isTrailingSilentSupportAlif;
    const nextLetter = isTrailingSilentSupportAlif
      ? firstArabicLetter(nextWord)
      : nextCluster
      ? nextCluster.base
      : firstArabicLetter(nextWord);

    // 1. Iqlab (mim kecil eksplisit atau nun sukun/tanwin sebelum Ba)
    if (IQLAB_MIM_RE.test(c.marks)) {
      return "iqlab";
    }

    const isNunSukun = c.base === "ن" && SUKUN_RE.test(c.marks);
    const hasTanwin = TANWIN_RE.test(c.marks);

    if ((isNunSukun || hasTanwin) && nextLetter) {
      if (nextLetter === "ب") return "iqlab";
      // Idgham hanya terjadi lintas kata (menjaga Izhar Mutlaq seperti الدُّنْيَا)
      if (crossesWordBoundary && IDGHAM_BIGHUNNAH_LETTERS.has(nextLetter)) {
        return "idgham";
      }
      if (crossesWordBoundary && IDGHAM_BILAGHUNNAH_LETTERS.has(nextLetter)) {
        return "idgham_bila";
      }
      if (IKHFA_LETTERS.has(nextLetter)) return "ikhfa";
    }

    // 2. Hukum Mim Sukun (Ikhfa Syafawi مْ + ب atau Idgham Mimi مْ + م)
    if (
      c.base === "م" &&
      SUKUN_RE.test(c.marks) &&
      crossesWordBoundary &&
      (nextLetter === "ب" || nextLetter === "م")
    ) {
      return "mim_sukun";
    }

    // 3. Ghunnah (Nun/Mim bertasydid)
    if ((c.base === "ن" || c.base === "م") && c.marks.includes(SHADDAH)) {
      return "ghunnah";
    }

    // 4. Mad (tanda gelombang ٓ / ۤ atau Alif mamdudah آ)
    if (MAD_MARK_RE.test(c.marks) || c.base === "آ") {
      return "mad";
    }

    // 5. Qalqalah sukun
    if (QALQALAH_LETTERS.has(c.base) && SUKUN_RE.test(c.marks)) {
      return "qalqalah";
    }

    return null;
  });

  // Gabungkan segmen berurutan dengan rule yang sama
  const merged: TajwidSegment[] = [];
  for (let i = 0; i < clusters.length; i++) {
    const rule = clusterRules[i];
    const text = clusters[i].raw;
    const last = merged[merged.length - 1];
    if (last && last.rule === rule) {
      last.text += text;
    } else {
      merged.push({ text, rule });
    }
  }

  return merged;
}

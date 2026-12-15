"use client";

import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import {
  TAJWID_RULE_MAP,
  TAJWID_RULES,
  segmentWordTajwid,
} from "@/lib/tajwid";

interface AudioWaveBarsProps {
  active: boolean;
  size?: "xs" | "sm" | "md";
  tone?: "accent" | "gold" | "light";
  className?: string;
}

/**
 * Equalizer 4-bar animasi yang bergerak lembut mengikuti audio aktif.
 */
export function AudioWaveBars({
  active,
  size = "sm",
  tone = "accent",
  className = "",
}: AudioWaveBarsProps) {
  const dim =
    size === "xs"
      ? { wrap: "h-3 gap-[2px]", bar: "w-[2px]" }
      : size === "md"
      ? { wrap: "h-5 gap-[3px]", bar: "w-[3px]" }
      : { wrap: "h-4 gap-[2.5px]", bar: "w-[2.5px]" };

  const color =
    tone === "light"
      ? "bg-current"
      : tone === "gold"
      ? "bg-[var(--gold)]"
      : "bg-[var(--accent)]";

  const animClasses = ["eq-bar-1", "eq-bar-2", "eq-bar-3", "eq-bar-4"];
  const staticHeights = ["h-[40%]", "h-[75%]", "h-[50%]", "h-[85%]"];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-end ${dim.wrap} ${className}`}
    >
      {animClasses.map((anim, i) => (
        <span
          key={anim}
          className={`${dim.bar} ${
            active ? `h-full ${anim}` : staticHeights[i]
          } rounded-full ${color} transition-all duration-200`}
        />
      ))}
    </span>
  );
}

interface AyahRosetteProps {
  value: number | string;
  active?: boolean;
  size?: "sm" | "md" | "lg";
}

/**
 * Ornamen medali bintang 8 sudut khas mushaf untuk nomor ayat/poin.
 */
export function AyahRosette({
  value,
  active = false,
  size = "md",
}: AyahRosetteProps) {
  const wrapSize =
    size === "lg"
      ? "h-12 w-12 text-xs"
      : size === "sm"
      ? "h-8 w-8 text-[10px]"
      : "h-9 w-9 text-[11px]";

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center ${wrapSize}`}
    >
      <svg
        viewBox="0 0 40 40"
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full transition-colors duration-300 ${
          active ? "text-[var(--accent)]" : "text-[var(--gold)]"
        }`}
      >
        <polygon
          points="20,2 25,9 34,8 31,17 38,20 31,23 34,32 25,31 20,38 15,31 6,32 9,23 2,20 9,17 6,8 15,9"
          fill={active ? "currentColor" : "none"}
          fillOpacity={active ? 0.14 : 0}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle
          cx="20"
          cy="20"
          r="11.5"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
      </svg>
      <span
        className={`tabular-nums relative z-10 font-bold leading-none ${
          active ? "text-[var(--accent)]" : "text-[var(--text)]"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

const ARABIC_MARKS_RE = /[\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const ARABIC_MAD_SHADDAH_RE = /[اويىآ\u0670\u0651\u0653]/g;
const ARABIC_WAQF_RE = /[ۚۖۗۘۙۛ،؛]/g;
const LATIN_PUNCT_RE = /[,.;:!?]/g;

function computeWordWeights(words: string[], isArabic: boolean): number[] {
  return words.map((word) => {
    if (isArabic) {
      const baseChars = word.replace(ARABIC_MARKS_RE, "").length;
      const madCount = (word.match(ARABIC_MAD_SHADDAH_RE) || []).length;
      const waqfCount = (word.match(ARABIC_WAQF_RE) || []).length;
      return Math.max(1, baseChars + madCount * 0.48 + waqfCount * 0.65);
    }
    const cleanLen = word.replace(LATIN_PUNCT_RE, "").length;
    const punctCount = (word.match(LATIN_PUNCT_RE) || []).length;
    return Math.max(1, cleanLen * 0.65 + 1 + punctCount * 0.9);
  });
}

function renderArabicWordWithTajwid(
  word: string,
  nextWord: string | undefined,
  tajwidEnabled: boolean,
  tone: "default" | "immersive"
) {
  if (!tajwidEnabled) return word;
  const segs = segmentWordTajwid(word, nextWord);
  if (segs.length === 1 && segs[0].rule === null) return word;
  return segs.map((seg, i) => {
    if (!seg.rule) return <span key={i}>{seg.text}</span>;
    const meta = TAJWID_RULE_MAP[seg.rule];
    return (
      <span
        key={i}
        style={{
          color: tone === "immersive" ? meta.immersiveColor : meta.cssVar,
        }}
      >
        {seg.text}
      </span>
    );
  });
}

interface SyncedTextProps {
  text: string;
  progress: number;
  active: boolean;
  isArabic?: boolean;
  tone?: "default" | "immersive";
  tajwidEnabled?: boolean;
  memorizeBlur?: boolean;
  revealedAll?: boolean;
  className?: string;
}

/**
 * Merender teks per kata utuh (aman untuk ligatur RTL Arab tanpa mengubah font-weight)
 * dengan dukungan sorotan kata berjalan, pewarnaan tajwid interaktif, dan mode uji hafalan (blur & reveal).
 */
export function SyncedText({
  text,
  progress,
  active,
  isArabic = false,
  tone = "default",
  tajwidEnabled = false,
  memorizeBlur = false,
  revealedAll = false,
  className = "",
}: SyncedTextProps) {
  const [revealedWords, setRevealedWords] = useState<Record<number, boolean>>(
    {}
  );

  useEffect(() => {
    setRevealedWords({});
  }, [text, memorizeBlur]);

  const words = useMemo(() => {
    const trimmed = text.trim();
    return trimmed ? trimmed.split(/\s+/) : [];
  }, [text]);

  const cumulativeEnd = useMemo(() => {
    if (!words.length) return [];
    const weights = computeWordWeights(words, isArabic);
    const total = weights.reduce((acc, w) => acc + w, 0) || 1;
    let running = 0;
    return weights.map((w) => {
      running += w;
      return running / total;
    });
  }, [words, isArabic]);

  if (words.length === 0) {
    return <span className={className}>{text}</span>;
  }

  // Fast path: non-active, non-tajwid, non-memorize
  if (!active && !(isArabic && tajwidEnabled) && !memorizeBlur) {
    return <span className={className}>{text}</span>;
  }

  let activeIndex = -1;
  if (active) {
    const clamped = Math.min(1, Math.max(0, progress));
    activeIndex = cumulativeEnd.findIndex((end) => clamped <= end);
    if (activeIndex === -1) activeIndex = words.length - 1;
  }

  return (
    <span className={className}>
      {words.map((word, idx) => {
        const isCurrent = active && idx === activeIndex;
        const isRead = active && idx < activeIndex;
        const isHiddenByMemorize =
          memorizeBlur &&
          !revealedAll &&
          !revealedWords[idx] &&
          !(active && idx <= activeIndex);

        const revealWord = () => {
          if (!memorizeBlur) return;
          setRevealedWords((prev) => ({ ...prev, [idx]: !prev[idx] }));
        };

        let wordStyle = "";
        if (active) {
          wordStyle =
            tone === "immersive"
              ? isCurrent
                ? "rounded-lg bg-amber-300/20 px-1.5 -mx-1 text-amber-200 shadow-[0_0_24px_rgba(251,191,36,0.22)] transition-colors duration-150"
                : isRead
                ? "text-[#faf5e8] opacity-100 transition-opacity duration-200"
                : "text-[#faf5e8] opacity-45 transition-opacity duration-200"
              : isCurrent
              ? "rounded-md bg-[var(--accent-soft)] px-1 -mx-0.5 text-[var(--accent)] transition-colors duration-150"
              : isRead
              ? "opacity-100 transition-opacity duration-200"
              : "opacity-55 transition-opacity duration-200";
        }

        const blurClass = isHiddenByMemorize
          ? "blur-[5px] opacity-45 select-none cursor-pointer hover:opacity-75 transition-all duration-200"
          : memorizeBlur
          ? "cursor-pointer transition-all duration-200"
          : "";

        return (
          <span key={`${idx}-${word}`}>
            <span
              role={memorizeBlur ? "button" : undefined}
              tabIndex={memorizeBlur ? 0 : undefined}
              onClick={memorizeBlur ? revealWord : undefined}
              onKeyDown={
                memorizeBlur
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        revealWord();
                      }
                    }
                  : undefined
              }
              title={
                memorizeBlur
                  ? isHiddenByMemorize
                    ? "Ketuk untuk mengintip kata"
                    : "Ketuk untuk menyamarkan kembali"
                  : undefined
              }
              className={`${wordStyle} ${blurClass}`.trim()}
            >
              {isCurrent
                ? word
                : renderArabicWordWithTajwid(
                    word,
                    words[idx + 1],
                    Boolean(isArabic && tajwidEnabled),
                    tone
                  )}
            </span>
            {idx < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </span>
  );
}

interface TajwidLegendPanelProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Modal ringkas panduan 6 warna tajwid interaktif.
 */
export function TajwidLegendPanel({ open, onClose }: TajwidLegendPanelProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Panduan Warna Tajwid"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text)] sm:text-lg">
              Panduan Warna Tajwid
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Membantu membedakan hukum bacaan utama langsung di teks Arab
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan tajwid"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {TAJWID_RULES.map((rule) => (
            <div
              key={rule.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: rule.dotColor }}
                  />
                  <span
                    className="text-xs font-bold"
                    style={{ color: rule.cssVar }}
                  >
                    {rule.label}
                  </span>
                </div>
                <span
                  className="font-arabic text-base font-bold leading-none"
                  style={{ color: rule.cssVar }}
                >
                  {rule.arabicName}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                {rule.description}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 px-3.5 py-2.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
          Catatan: Pewarnaan tajwid otomatis berfungsi sebagai alat bantu belajar visual. Untuk kepastian hukum bacaan (termasuk Qalqalah Kubra saat waqaf dan Mad Aridh Lissukun), rujuk mushaf tajwid cetak atau talaqqi bersama guru Al-Qur&apos;an.
        </p>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Lock, Share2, X } from "lucide-react";
import { isNativePlatform, sharePngDataUrl } from "@/lib/native-bridge";
import { useHydrated } from "@/lib/use-hydrated";
import { isProActive, useAuthStore } from "@/stores/authStore";
import { useSettingsStore } from "@/stores/settingsStore";

type CardTheme = "parchment" | "emerald" | "midnight";
type CardRatio = "square" | "story";

interface ShareAyahModalProps {
  open: boolean;
  onClose: () => void;
  surahName: string;
  surahNumber: number;
  ayahNumber: number;
  arabicText: string;
  translationText: string;
}

const CARD_PALETTES: Record<
  CardTheme,
  {
    label: string;
    bg: string;
    border: string;
    arabic: string;
    text: string;
    accent: string;
    muted: string;
  }
> = {
  parchment: {
    label: "Parchment",
    bg: "#FAF7F0",
    border: "#D9C8A5",
    arabic: "#1B211E",
    text: "#3E4A43",
    accent: "#1B5E4B",
    muted: "#B68934",
  },
  emerald: {
    label: "Zamrud",
    bg: "#154B3C",
    border: "#D9B15F",
    arabic: "#FAF7F0",
    text: "#DCEBE4",
    accent: "#D9B15F",
    muted: "#95C9B4",
  },
  midnight: {
    label: "Midnight Gold",
    bg: "#0B1512",
    border: "#B68934",
    arabic: "#F3EFE4",
    text: "#B2C4BB",
    accent: "#D9B15F",
    muted: "#699081",
  },
};

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function clampLines(
  lines: string[],
  maxLines: number,
  closingQuote = false
): string[] {
  if (lines.length <= maxLines) return lines;
  const sliced = lines.slice(0, maxLines);
  const last = sliced[maxLines - 1].replace(/[.,;:\s]+$/, "");
  sliced[maxLines - 1] = closingQuote ? `${last}…"` : `${last}…`;
  return sliced;
}

export function ShareAyahModal({
  open,
  onClose,
  surahName,
  surahNumber,
  ayahNumber,
  arabicText,
  translationText,
}: ShareAyahModalProps) {
  const hydrated = useHydrated();
  const subscription = useAuthStore((s) => s.subscription);
  const openPaywall = useAuthStore((s) => s.openPaywall);
  const activeIsPro = hydrated && isProActive(subscription);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const arabicFontFamily = useSettingsStore((s) => s.arabicFontFamily);
  const [cardTheme, setCardTheme] = useState<CardTheme>("parchment");
  const [ratio, setRatio] = useState<CardRatio>("square");
  const [hideWatermark, setHideWatermark] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setShareNote(null);
    }
  }, [open, surahNumber, ayahNumber]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    let active = true;

    const drawCard = async () => {
      try {
        if (typeof document !== "undefined" && document.fonts?.ready) {
          await document.fonts.ready;
        }
      } catch {
        // Proceed with computed fonts if FontFaceSet check fails
      }
      if (!active) return;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const width = 1080;
      const height = ratio === "square" ? 1080 : 1920;
      canvas.width = width;
      canvas.height = height;

      const palette = CARD_PALETTES[cardTheme];
      const bodyStyle = getComputedStyle(document.body);
      const sansFont = bodyStyle.fontFamily || "system-ui, sans-serif";
      const arabicSelector =
        arabicFontFamily === "amiri" ? ".font-arabic-amiri" : ".font-arabic";
      const arabicEl =
        document.querySelector(arabicSelector) ||
        document.querySelector(".font-arabic");
      const arabicFont = arabicEl
        ? getComputedStyle(arabicEl).fontFamily
        : arabicFontFamily === "amiri"
        ? "'Amiri', 'Scheherazade New', serif"
        : "'Scheherazade New', 'Amiri', serif";

      // Background
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);

      // Outer & inner decorative frame
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 4;
      ctx.strokeRect(42, 42, width - 84, height - 84);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(58, 58, width - 116, height - 116);

      const contentWidth = width - 200;
      const headerY = ratio === "square" ? 128 : 210;
      const footerY = height - (ratio === "square" ? 95 : 130);
      const topSafeY = headerY + 86;
      const bottomSafeY = footerY - 56;
      const availableHeight = bottomSafeY - topSafeY;

      // Header badge
      ctx.fillStyle = palette.accent;
      ctx.textAlign = "center";
      ctx.direction = "ltr";
      ctx.font = `700 28px ${sansFont}`;
      ctx.fillText(
        `QS. ${surahName.toUpperCase()} (${surahNumber}) : AYAT ${ayahNumber}`,
        width / 2,
        headerY
      );

      // Dynamically fit font sizes so Arabic + Divider + Translation NEVER collide with footer
      let arabicFontSize =
        arabicText.length > 220 ? 38 : arabicText.length > 100 ? 48 : 58;
      let transFontSize = translationText.length > 280 ? 25 : 32;
      let arabicLines: string[] = [];
      let transLines: string[] = [];
      let arabicLineHeight = arabicFontSize * 1.85;
      let transLineHeight = transFontSize * 1.52;

      for (let attempt = 0; attempt < 8; attempt++) {
        ctx.direction = "rtl";
        ctx.font = `700 ${arabicFontSize}px ${arabicFont}`;
        arabicLines = wrapCanvasLines(ctx, arabicText, contentWidth);
        arabicLineHeight = arabicFontSize * 1.82;

        ctx.direction = "ltr";
        ctx.font = `400 ${transFontSize}px ${sansFont}`;
        transLines = wrapCanvasLines(
          ctx,
          `"${translationText}"`,
          contentWidth
        );
        transLineHeight = transFontSize * 1.5;

        const blockH =
          arabicLines.length * arabicLineHeight +
          56 +
          transLines.length * transLineHeight;

        if (blockH <= availableHeight) {
          break;
        }
        arabicFontSize = Math.max(28, arabicFontSize - 4);
        transFontSize = Math.max(20, transFontSize - 2);
      }

      // Hard clamp lines if verse is extraordinarily long (e.g. 2:282)
      const dividerSpace = 56;
      const maxTotalLinesHeight = availableHeight - dividerSpace;
      const maxArabicLines = Math.max(
        2,
        Math.floor((maxTotalLinesHeight * 0.54) / arabicLineHeight)
      );
      arabicLines = clampLines(arabicLines, maxArabicLines, false);

      const usedArabicH = arabicLines.length * arabicLineHeight;
      const remainingForTrans = Math.max(
        transLineHeight * 2,
        maxTotalLinesHeight - usedArabicH
      );
      const maxTransLines = Math.max(
        2,
        Math.floor(remainingForTrans / transLineHeight)
      );
      transLines = clampLines(transLines, maxTransLines, true);

      const totalBlockHeight =
        arabicLines.length * arabicLineHeight +
        dividerSpace +
        transLines.length * transLineHeight;

      let cursorY =
        topSafeY +
        Math.max(0, (availableHeight - totalBlockHeight) / 2) +
        arabicFontSize * 0.85;

      // Draw Arabic RTL lines centered
      ctx.fillStyle = palette.arabic;
      ctx.font = `700 ${arabicFontSize}px ${arabicFont}`;
      ctx.direction = "rtl";
      for (const line of arabicLines) {
        ctx.fillText(line, width / 2, cursorY);
        cursorY += arabicLineHeight;
      }

      // Divider line
      ctx.direction = "ltr";
      cursorY += 4;
      ctx.strokeStyle = palette.muted;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(width / 2 - 90, cursorY);
      ctx.lineTo(width / 2 + 90, cursorY);
      ctx.stroke();
      cursorY += 48;

      // Draw Translation lines
      ctx.fillStyle = palette.text;
      ctx.font = `400 ${transFontSize}px ${sansFont}`;
      for (const line of transLines) {
        ctx.fillText(line, width / 2, cursorY);
        cursorY += transLineHeight;
      }

      // Footer watermark (can be hidden in QSH Pro)
      if (!(activeIsPro && hideWatermark)) {
        ctx.fillStyle = palette.muted;
        ctx.font = `600 24px ${sansFont}`;
        ctx.fillText(
          "AUDIRA QSH · Al-Qur'an, Makna & Jadwal Sholat",
          width / 2,
          footerY
        );
      }
    };

    void drawCard();
    return () => {
      active = false;
    };
  }, [
    open,
    cardTheme,
    ratio,
    arabicFontFamily,
    activeIsPro,
    hideWatermark,
    surahName,
    surahNumber,
    ayahNumber,
    arabicText,
    translationText,
  ]);

  if (!open) return null;

  const handleDownload = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const filename = `AUDIRA-QSH-${surahNumber}-${ayahNumber}.png`;
    const outcome = await sharePngDataUrl(
      url,
      filename,
      `QS. ${surahName}: ${ayahNumber}`,
      `"${translationText}" (QS. ${surahName}: ${ayahNumber})`
    );
    if (outcome === "shared") {
      setShareNote("Kartu ayat PNG siap disimpan atau dibagikan.");
    } else if (outcome === "downloaded") {
      setShareNote("Kartu ayat PNG berhasil diunduh.");
    } else if (outcome === "cancelled") {
      setShareNote(null);
    } else {
      setShareNote("Gagal menyimpan kartu ayat.");
    }
  };

  const handleNativeShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (isNativePlatform()) {
      await handleDownload();
      return;
    }

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File(
        [blob],
        `AUDIRA-QSH-${surahNumber}-${ayahNumber}.png`,
        { type: "image/png" }
      );
      if (
        typeof navigator !== "undefined" &&
        "share" in navigator &&
        navigator.canShare?.({ files: [file] })
      ) {
        try {
          await navigator.share({
            title: `QS. ${surahName}: ${ayahNumber}`,
            text: `"${translationText}" (QS. ${surahName}: ${ayahNumber})`,
            files: [file],
          });
          return;
        } catch (err) {
          if (err instanceof Error && err.name === "AbortError") {
            return;
          }
          // Share failed for other reason, fall back to download
        }
      }
      await handleDownload();
    }, "image/png");
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Bagikan Kartu Ayat"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--gold)]">
              Kartu Kutipan Ayat
            </p>
            <h2 className="text-base font-bold">
              QS. {surahName} · Ayat {ayahNumber}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal bagikan"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Preview Canvas */}
          <div className="flex justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-3">
            <canvas
              ref={canvasRef}
              className="max-h-72 w-auto rounded-xl shadow-md"
            />
          </div>

          {/* Controls */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-semibold text-[var(--text-muted)]">
                Tema Kartu
              </p>
              <div className="flex gap-1.5">
                {(Object.keys(CARD_PALETTES) as CardTheme[]).map((key) => {
                  const locked = key !== "parchment" && !activeIsPro;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        if (locked) {
                          openPaywall("hd_share_card");
                          return;
                        }
                        setCardTheme(key);
                      }}
                      className={`inline-flex flex-1 items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-xs font-semibold transition ${
                        cardTheme === key
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "border-[var(--border)] text-[var(--text-muted)]"
                      }`}
                    >
                      {locked && <Lock className="h-3 w-3 text-[var(--gold)]" />}
                      <span>{CARD_PALETTES[key].label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold text-[var(--text-muted)]">
                Rasio Ukuran
              </p>
              <div className="flex gap-1.5">
                {[
                  { id: "square" as const, label: "1:1 Feed" },
                  { id: "story" as const, label: "9:16 Story" },
                ].map((r) => {
                  const locked = r.id === "story" && !activeIsPro;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        if (locked) {
                          openPaywall("hd_share_card");
                          return;
                        }
                        setRatio(r.id);
                      }}
                      className={`inline-flex flex-1 items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-xs font-semibold transition ${
                        ratio === r.id
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "border-[var(--border)] text-[var(--text-muted)]"
                      }`}
                    >
                      {locked && <Lock className="h-3 w-3 text-[var(--gold)]" />}
                      <span>{r.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text)]">
            <span className="inline-flex items-center gap-1.5">
              <span>Hapus Watermark AUDIRA QSH</span>
              {!activeIsPro && (
                <span className="rounded-full bg-[var(--gold)] px-1.5 py-0.5 text-[9px] font-bold text-[#171204]">
                  PRO
                </span>
              )}
            </span>
            <input
              type="checkbox"
              checked={activeIsPro && hideWatermark}
              onChange={(e) => {
                if (e.target.checked && !activeIsPro) {
                  openPaywall("hd_share_card");
                  return;
                }
                setHideWatermark(e.target.checked);
              }}
              className="h-4 w-4 accent-[var(--accent)]"
            />
          </label>

          {shareNote && (
            <p className="rounded-xl bg-[var(--accent-soft)] px-3 py-2 text-xs font-semibold text-[var(--accent)]">
              {shareNote}
            </p>
          )}
        </div>

        <div className="flex gap-2 border-t border-[var(--border)] px-5 pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))] pt-3.5">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)]"
          >
            <Download className="h-4 w-4" />
            <span>Unduh PNG</span>
          </button>
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-foreground)]"
          >
            <Share2 className="h-4 w-4" />
            <span>Bagikan Kartu</span>
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpenText,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  HelpCircle,
  Info,
  Maximize2,
  Palette,
  Pause,
  Play,
  Share2,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import {
  db,
  recordReadingActivity,
  type BookmarkFolder,
  type BookmarkRecord,
} from "@/lib/db";
import { FEATURED_AYAHS_BY_SURAH } from "@/data/featured-ayahs";
import { getJuzForAyah } from "@/data/juz-map";
import { getSurahDetail, getSurahTafsir } from "@/lib/quran-api";
import { copyTextSafe } from "@/lib/native-bridge";
import { useHydrated } from "@/lib/use-hydrated";
import { useAudioStore } from "@/stores/audioStore";
import { isProActive, useAuthStore } from "@/stores/authStore";
import { useSettingsStore } from "@/stores/settingsStore";
import {
  AudioWaveBars,
  AyahRosette,
  SyncedText,
  TajwidLegendPanel,
} from "@/components/RecitationVisuals";
import { TafsirModal } from "@/features/quran/TafsirModal";
import { ReaderSettingsSheet } from "@/features/quran/ReaderSettingsSheet";
import { ShareAyahModal } from "@/features/quran/ShareAyahModal";
import type { Ayah, SurahDetail, SurahTafsir } from "@/types/quran";

const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

function toArabicIndic(num: number): string {
  return String(num)
    .split("")
    .map((d) => ARABIC_DIGITS[Number(d)] ?? d)
    .join("");
}

function cleanDescription(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?[^>]+(>|$)/g, "")
    .trim();
}

const BOOKMARK_FOLDERS: BookmarkFolder[] = [
  "Favorit",
  "Hafalan",
  "Doa Qur'an",
  "Tadabbur",
];

const AYAH_BATCH_SIZE = 40;

export function SurahReaderClient({ id }: { id: string }) {
  const parsedId = /^\d+$/.test(id) ? Number(id) : NaN;
  const surahNumber = parsedId;

  const [surah, setSurah] = useState<SurahDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [bookmarksMap, setBookmarksMap] = useState<Record<string, BookmarkRecord>>({});
  const [lastReadAyah, setLastReadAyah] = useState<number | null>(null);
  const [copiedAyah, setCopiedAyah] = useState<number | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeSurahRef = useRef(surahNumber);
  activeSurahRef.current = surahNumber;

  // Modals & sheets
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);

  // Tafsir state
  const [tafsirOpen, setTafsirOpen] = useState(false);
  const [tafsirAyah, setTafsirAyah] = useState(1);
  const [tafsirData, setTafsirData] = useState<SurahTafsir | null>(null);
  const [tafsirLoading, setTafsirLoading] = useState(false);
  const [tafsirError, setTafsirError] = useState<string | null>(null);

  // Bookmark editor modal
  const [bookmarkTarget, setBookmarkTarget] = useState<Ayah | null>(null);
  const [bookmarkFolder, setBookmarkFolder] = useState<BookmarkFolder>("Favorit");
  const [bookmarkNote, setBookmarkNote] = useState("");

  // Mushaf mode selected ayah popover
  const [mushafSelectedAyah, setMushafSelectedAyah] = useState<Ayah | null>(null);
  const [shareAyahTarget, setShareAyahTarget] = useState<Ayah | null>(null);

  // Quick navigation, Juz progress, Tajwid legend & Memorize state
  const [jumpValue, setJumpValue] = useState("");
  const [visibleAyah, setVisibleAyah] = useState(1);
  const [visibleLimit, setVisibleLimit] = useState(AYAH_BATCH_SIZE);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const [legendOpen, setLegendOpen] = useState(false);
  const [revealedAyahs, setRevealedAyahs] = useState<Record<number, boolean>>(
    {}
  );
  const [revealAllMemorize, setRevealAllMemorize] = useState(false);

  const hydrated = useHydrated();
  const subscription = useAuthStore((s) => s.subscription);
  const openPaywall = useAuthStore((s) => s.openPaywall);
  const activeIsPro = hydrated && isProActive(subscription);

  const {
    arabicFontSize,
    arabicFontFamily,
    showLatin,
    showTranslation,
    readingMode,
    qariId,
    tajwidEnabled,
    memorizeMode,
    setTajwidEnabled,
    setMemorizeMode,
  } = useSettingsStore();

  const effectiveMemorizeMode = activeIsPro && memorizeMode;

  const {
    surahNomor: playingSurah,
    currentAyah: playingAyah,
    isPlaying,
    progress,
    duration,
    playAyah,
    playSurah,
    setIsPlaying,
    setImmersiveOpen,
  } = useAudioStore();

  useEffect(() => {
    setTafsirOpen(false);
    setTafsirData(null);
    setTafsirLoading(false);
    setTafsirError(null);
    setMushafSelectedAyah(null);
    setBookmarkTarget(null);
    setShareAyahTarget(null);
    setInfoOpen(false);
    setJumpValue("");
    setVisibleAyah(1);
    setVisibleLimit(AYAH_BATCH_SIZE);

    if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) {
      setSurah(null);
      setError("Nomor surah tidak valid (harus 1–114).");
      setLoading(false);
      return;
    }

    let active = true;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    Promise.all([
      getSurahDetail(surahNumber, controller.signal),
      db.bookmarks.where("surahNomor").equals(surahNumber).toArray().catch(() => []),
      db.lastRead.get("current").catch(() => undefined),
    ])
      .then(([detail, bms, lr]) => {
        if (!active) return;
        setSurah(detail);
        const map: Record<string, BookmarkRecord> = {};
        for (const b of bms) map[b.id] = b;
        setBookmarksMap(map);
        if (lr && lr.surahNomor === surahNumber) {
          setLastReadAyah(lr.ayahNomor);
        } else {
          setLastReadAyah(null);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!active || controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Gagal memuat surah.");
        setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [surahNumber]);

  // Post-commit hash #ayat-N scroll & hashchange support
  useEffect(() => {
    if (loading || !surah || typeof window === "undefined") return;
    const scrollToCurrentHash = () => {
      if (!window.location.hash.startsWith("#ayat-")) return;
      const targetId = window.location.hash.slice(1);
      const parsed = Number.parseInt(targetId.replace("ayat-", ""), 10);
      if (Number.isFinite(parsed)) {
        setVisibleLimit((prev) => Math.max(prev, parsed + 15));
        setVisibleAyah(parsed);
      }
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document
            .getElementById(targetId)
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      });
    };

    scrollToCurrentHash();
    window.addEventListener("hashchange", scrollToCurrentHash);
    return () => window.removeEventListener("hashchange", scrollToCurrentHash);
  }, [loading, surah, readingMode]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Reset memorize reveal overrides only when switching surah or toggling memorizeMode (keep visibleAyah!)
  useEffect(() => {
    setRevealedAyahs({});
    setRevealAllMemorize(false);
  }, [surahNumber, memorizeMode]);

  // Escape key closes inline Mushaf / Bookmark modals
  useEffect(() => {
    if (!mushafSelectedAyah && !bookmarkTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMushafSelectedAyah(null);
        setBookmarkTarget(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mushafSelectedAyah, bookmarkTarget]);

  // Track visible ayah while scrolling to update Juz badge and progress bar
  useEffect(() => {
    if (!surah?.ayat?.length) return;
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>('[id^="ayat-"]')
    );
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const num = Number.parseInt(
              entry.target.id.replace("ayat-", ""),
              10
            );
            if (Number.isFinite(num)) {
              setVisibleAyah(num);
              break;
            }
          }
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [surah, readingMode, visibleLimit]);

  // Progressive batch loading sentinel for long surahs
  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!sentinel || !surah || visibleLimit >= surah.ayat.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleLimit((prev) => Math.min(surah.ayat.length, prev + AYAH_BATCH_SIZE));
        }
      },
      { rootMargin: "400px 0px" }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [surah, visibleLimit, readingMode]);

  // Auto-scroll to currently playing ayah in both List and Mushaf modes
  useEffect(() => {
    if (playingSurah === surahNumber && isPlaying) {
      setVisibleLimit((prev) => Math.max(prev, playingAyah + 15));
      requestAnimationFrame(() => {
        document
          .getElementById(`ayat-${playingAyah}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  }, [playingSurah, playingAyah, isPlaying, surahNumber, readingMode]);

  const isPlayingThisSurah = playingSurah === surahNumber && isPlaying;
  const arabProgress =
    duration > 0 ? Math.min(1, Math.max(0, progress / duration)) : 0;

  const handleOpenFocusMode = () => {
    if (!surah) return;
    if (playingSurah !== surah.nomor) {
      playSurah({
        surahNomor: surah.nomor,
        surahNama: surah.namaLatin,
        playlist: surah.ayat,
        qariId,
      });
    } else if (!isPlaying) {
      setIsPlaying(true);
    }
    setImmersiveOpen(true);
  };

  const scrollToAyahNumber = (targetNum: number) => {
    if (!surah) return;
    const clamped = Math.min(surah.jumlahAyat, Math.max(1, targetNum));
    setVisibleLimit((prev) => Math.max(prev, clamped + 15));
    setVisibleAyah(clamped);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document
          .getElementById(`ayat-${clamped}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });
  };

  const visibleAyahList = useMemo(
    () => (surah ? surah.ayat.slice(0, visibleLimit) : []),
    [surah, visibleLimit]
  );

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseInt(jumpValue, 10);
    if (Number.isFinite(parsed)) {
      scrollToAyahNumber(parsed);
    }
  };

  const featuredAyahs = useMemo(
    () => (surah ? FEATURED_AYAHS_BY_SURAH[surah.nomor] ?? [] : []),
    [surah]
  );

  const currentJuz = surah ? getJuzForAyah(surah.nomor, visibleAyah) : 1;
  const scrollPercent = surah
    ? Math.min(100, Math.max(1, Math.round((visibleAyah / surah.jumlahAyat) * 100)))
    : 0;

  const arabicClass =
    arabicFontFamily === "amiri" ? "font-arabic-amiri" : "font-arabic";

  const showBasmalah = surah && surah.nomor !== 1 && surah.nomor !== 9;

  const handleOpenTafsir = async (ayahNum: number) => {
    setTafsirAyah(ayahNum);
    setTafsirOpen(true);

    if (tafsirData || tafsirLoading || !surah) return;
    const targetSurah = surah.nomor;
    setTafsirLoading(true);
    setTafsirError(null);
    try {
      const data = await getSurahTafsir(targetSurah);
      if (activeSurahRef.current === targetSurah) {
        setTafsirData(data);
      }
    } catch (err) {
      if (activeSurahRef.current === targetSurah) {
        setTafsirError(
          err instanceof Error ? err.message : "Gagal memuat tafsir."
        );
      }
    } finally {
      if (activeSurahRef.current === targetSurah) {
        setTafsirLoading(false);
      }
    }
  };

  const handleMarkLastRead = async (ayah: Ayah) => {
    if (!surah) return;
    try {
      await db.lastRead.put({
        id: "current",
        surahNomor: surah.nomor,
        surahNama: surah.namaLatin,
        ayahNomor: ayah.nomorAyat,
        updatedAt: Date.now(),
      });
      await recordReadingActivity();
    } catch {
      // Ignore DB error
    }
    setLastReadAyah(ayah.nomorAyat);
  };

  const openBookmarkEditor = (ayah: Ayah) => {
    const key = `${surahNumber}:${ayah.nomorAyat}`;
    const existing = bookmarksMap[key];
    setBookmarkTarget(ayah);
    setBookmarkFolder(existing?.folder ?? "Favorit");
    setBookmarkNote(existing?.note ?? "");
  };

  const handleSaveBookmark = async () => {
    if (!surah || !bookmarkTarget) return;
    const key = `${surah.nomor}:${bookmarkTarget.nomorAyat}`;
    const record: BookmarkRecord = {
      id: key,
      surahNomor: surah.nomor,
      surahNama: surah.namaLatin,
      ayahNomor: bookmarkTarget.nomorAyat,
      teksArab: bookmarkTarget.teksArab,
      teksIndonesia: bookmarkTarget.teksIndonesia,
      folder: bookmarkFolder,
      note: bookmarkNote.trim(),
      createdAt: Date.now(),
    };
    try {
      await db.bookmarks.put(record);
    } catch {
      // Ignore DB error
    }
    setBookmarksMap((prev) => ({ ...prev, [key]: record }));
    setBookmarkTarget(null);
  };

  const handleRemoveBookmark = async () => {
    if (!surah || !bookmarkTarget) return;
    const key = `${surah.nomor}:${bookmarkTarget.nomorAyat}`;
    await db.bookmarks.delete(key).catch(() => {});
    setBookmarksMap((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
    setBookmarkTarget(null);
  };

  const handleCopyAyah = async (ayah: Ayah) => {
    if (!surah) return;
    const ok = await copyTextSafe(
      `${ayah.teksArab}\n"${ayah.teksIndonesia}"\n(QS. ${surah.namaLatin}: ${ayah.nomorAyat})`
    );
    if (!ok) return;
    setCopiedAyah(ayah.nomorAyat);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedAyah(null), 1800);
  };

  const handleToggleSurahPlay = () => {
    if (!surah) return;
    if (playingSurah === surah.nomor) {
      setIsPlaying(!isPlaying);
    } else {
      playSurah({
        surahNomor: surah.nomor,
        surahNama: surah.namaLatin,
        playlist: surah.ayat,
        qariId,
      });
    }
  };

  const descriptionLines = useMemo(
    () => (surah ? cleanDescription(surah.deskripsi).split("\n").filter(Boolean) : []),
    [surah]
  );

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="surface-card h-36 animate-pulse rounded-3xl bg-[var(--surface-muted)]" />
        <div className="surface-card h-44 animate-pulse rounded-2xl bg-[var(--surface-muted)]" />
        <div className="surface-card h-44 animate-pulse rounded-2xl bg-[var(--surface-muted)]" />
      </div>
    );
  }

  if (error || !surah) {
    return (
      <div className="surface-card rounded-2xl p-8 text-center">
        <p className="text-base font-semibold text-red-600">
          {error || "Surah tidak ditemukan."}
        </p>
        <Link
          href="/quran"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-foreground)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Daftar Surah</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Sticky Sub-Toolbar */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/quran"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text)] transition hover:bg-[var(--surface-muted)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Daftar Surah</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInfoOpen((v) => !v)}
            aria-label="Informasi Surah"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text)] transition hover:bg-[var(--surface-muted)]"
          >
            <Info className="h-4 w-4" />
            <span className="hidden sm:inline">Info</span>
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Pengaturan bacaan"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text)] transition hover:bg-[var(--surface-muted)]"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Tampilan</span>
          </button>
        </div>
      </div>

      {/* Surah Header Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-gradient-to-br from-[var(--accent)] via-[var(--accent)] to-[#0d3b2e] p-6 text-center text-[var(--accent-foreground)] shadow-md">
        <div
          aria-hidden="true"
          className="islamic-pattern-bg pointer-events-none absolute inset-0 opacity-10"
        />
        <div className="relative z-10">
          <p className="font-arabic text-3xl font-bold sm:text-4xl">{surah.nama}</p>
          <h1 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
            {surah.nomor}. {surah.namaLatin}
          </h1>
          <p className="mt-1 text-sm opacity-90">
            {surah.arti} · {surah.tempatTurun} · {surah.jumlahAyat} Ayat
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleSurahPlay}
              className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur-xs transition hover:bg-white/25"
            >
              {playingSurah === surah.nomor && isPlaying ? (
                <>
                  <Pause className="h-4 w-4" />
                  <span>Jeda Murottal</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>Putar Surah</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleOpenFocusMode}
              className="inline-flex items-center gap-2 rounded-2xl bg-amber-300/20 px-4 py-2 text-sm font-semibold text-amber-100 ring-1 ring-amber-200/35 backdrop-blur-xs transition hover:bg-amber-300/30"
            >
              <Maximize2 className="h-4 w-4" />
              <span>Mode Fokus</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenTafsir(1)}
              className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur-xs transition hover:bg-white/25"
            >
              <BookOpenText className="h-4 w-4" />
              <span>Baca Tafsir</span>
            </button>
          </div>
        </div>
      </section>

      {/* Sticky Reading Utility Bar: Juz, Progress, Jump to Ayah, Tajwid, Hafalan */}
      <div className="sticky top-[calc(3.8125rem+env(safe-area-inset-top,0px))] z-20 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 shadow-sm backdrop-blur-md md:top-2">
        <div className="h-0.5 w-full bg-[var(--surface-muted)]">
          <div
            className="h-full bg-[var(--accent)] transition-[width] duration-200"
            style={{ width: `${scrollPercent}%` }}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-lg bg-[var(--accent-soft)] px-2 py-1 font-bold text-[var(--accent)]">
              Juz {currentJuz}
            </span>
            <span className="tabular-nums font-semibold text-[var(--text)]">
              Ayat {visibleAyah}/{surah.jumlahAyat}
            </span>
            <span className="tabular-nums hidden text-[11px] text-[var(--text-muted)] sm:inline">
              ({scrollPercent}%)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {surah.jumlahAyat > 10 && (
              <form
                onSubmit={handleJumpSubmit}
                className="flex items-center gap-1"
              >
                <input
                  type="number"
                  min={1}
                  max={surah.jumlahAyat}
                  value={jumpValue}
                  onChange={(e) => setJumpValue(e.target.value)}
                  placeholder={`Ayat 1–${surah.jumlahAyat}`}
                  aria-label="Lompat ke nomor ayat"
                  className="w-24 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs focus:border-[var(--accent)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent)] hover:opacity-90"
                >
                  Ke
                </button>
              </form>
            )}

            <div className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--bg)]">
              <button
                type="button"
                onClick={() => setTajwidEnabled(!tajwidEnabled)}
                aria-pressed={tajwidEnabled}
                title="Aktifkan/Nonaktifkan Tajwid Berwarna"
                className={`inline-flex items-center gap-1 rounded-l-lg px-2 py-1 text-xs font-semibold transition ${
                  tajwidEnabled
                    ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "text-[var(--text-muted)]"
                }`}
              >
                <Palette className="h-3.5 w-3.5" />
                <span>Tajwid</span>
              </button>
              <button
                type="button"
                onClick={() => setLegendOpen(true)}
                aria-label="Panduan warna tajwid"
                title="Panduan Warna Tajwid"
                className="border-l border-[var(--border)] px-1.5 py-1 text-[var(--text-muted)] hover:text-[var(--accent)]"
              >
                <HelpCircle className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!effectiveMemorizeMode && !activeIsPro) {
                  openPaywall("memorize_tools");
                  return;
                }
                setMemorizeMode(!memorizeMode);
              }}
              aria-pressed={effectiveMemorizeMode}
              title={
                activeIsPro
                  ? "Mode Uji Hafalan (samarkan teks Arab)"
                  : "Mode Uji Hafalan (QSH Pro)"
              }
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                effectiveMemorizeMode
                  ? "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--gold)]"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]"
              }`}
            >
              {effectiveMemorizeMode ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
              <span>Hafalan</span>
              {!activeIsPro && (
                <span className="rounded-full bg-[var(--gold)] px-1.5 py-0.2 text-[9px] font-bold text-[#171204]">
                  PRO
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Ayat Pilihan Masyhur di Surah Ini */}
      {featuredAyahs.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-[var(--gold)]">
            Ayat Pilihan:
          </span>
          {featuredAyahs.map((f) => (
            <button
              key={f.ayah}
              type="button"
              onClick={() => scrollToAyahNumber(f.ayah)}
              className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {f.title} ({f.ayah})
            </button>
          ))}
        </div>
      )}

      {/* Memorize Mode Banner */}
      {effectiveMemorizeMode && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--gold)]/40 bg-[var(--gold-soft)] px-4 py-2.5 text-xs">
          <p className="font-medium text-[var(--text)]">
            <strong>Mode Uji Hafalan Aktif:</strong> Ketuk kata Arab yang disamarkan untuk mengintip, atau putar audio untuk membuka kata otomatis seiring bacaan.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRevealAllMemorize((v) => !v)}
              className="rounded-lg bg-[var(--surface)] px-2.5 py-1 font-semibold text-[var(--text)] shadow-xs"
            >
              {revealAllMemorize ? "Sembunyikan Lagi" : "Intip Semua"}
            </button>
            <button
              type="button"
              onClick={() => setMemorizeMode(false)}
              className="rounded-lg px-2 py-1 font-semibold text-[var(--gold)] hover:underline"
            >
              Matikan
            </button>
          </div>
        </div>
      )}

      {/* Info Surah Collapsible */}
      {infoOpen && (
        <section className="surface-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--gold)]">
              Tentang Surah {surah.namaLatin}
            </h2>
            <button
              type="button"
              onClick={() => setInfoOpen(false)}
              className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--text-muted)]">
            {descriptionLines.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        </section>
      )}

      {/* Basmalah */}
      {showBasmalah && (
        <div className="py-2 text-center">
          <p className={`${arabicClass} text-3xl text-[var(--text)]`}>
            بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
          </p>
        </div>
      )}

      {/* Content Area: List Mode vs Mushaf Mode */}
      {readingMode === "mushaf" ? (
        <section className="surface-card rounded-3xl p-5 sm:p-8">
          <div
            className={`${arabicClass} text-right text-[var(--text)]`}
            style={{ fontSize: `${arabicFontSize}px` }}
          >
            {visibleAyahList.map((ayah) => {
              const isPlayingThis =
                playingSurah === surah.nomor && playingAyah === ayah.nomorAyat;
              const isMushafBlurred =
                effectiveMemorizeMode &&
                !revealAllMemorize &&
                !revealedAyahs[ayah.nomorAyat] &&
                !(isPlayingThis && isPlaying);
              return (
                <span
                  key={ayah.nomorAyat}
                  id={`ayat-${ayah.nomorAyat}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => setMushafSelectedAyah(ayah)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setMushafSelectedAyah(ayah);
                    }
                  }}
                  className={`inline cursor-pointer rounded-xl px-1 text-right transition hover:bg-[var(--accent-soft)] ${
                    isPlayingThis ? "bg-[var(--accent-soft)] text-[var(--accent)]" : ""
                  }`}
                >
                  <span
                    className={
                      isMushafBlurred ? "blur-[5px] opacity-55 transition" : "transition"
                    }
                  >
                    <SyncedText
                      text={ayah.teksArab}
                      progress={arabProgress}
                      active={isPlayingThis && isPlaying}
                      isArabic
                      tajwidEnabled={tajwidEnabled}
                    />
                  </span>{" "}
                  <span className="mx-1 inline-block text-[0.8em] text-[var(--gold)]">
                    ﴿{toArabicIndic(ayah.nomorAyat)}﴾
                  </span>{" "}
                </span>
              );
            })}
          </div>
          <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
            Ketuk ayat mana saja untuk melihat terjemahan, tafsir, audio, atau bookmark.
          </p>
        </section>
      ) : (
        <div className="space-y-4">
          {visibleAyahList.map((ayah) => {
            const bmKey = `${surah.nomor}:${ayah.nomorAyat}`;
            const isBookmarked = Boolean(bookmarksMap[bmKey]);
            const isLastRead = lastReadAyah === ayah.nomorAyat;
            const isActiveAudio =
              playingSurah === surah.nomor && playingAyah === ayah.nomorAyat;

            return (
              <article
                key={ayah.nomorAyat}
                id={`ayat-${ayah.nomorAyat}`}
                className={`surface-card relative overflow-hidden rounded-2xl p-4 transition-all duration-300 sm:p-6 ${
                  isActiveAudio
                    ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/25 animate-active-aura"
                    : isPlayingThisSurah
                    ? "opacity-80 hover:opacity-100"
                    : ""
                }`}
              >
                {isActiveAudio && (
                  <div className="absolute inset-x-0 top-0 h-1 bg-[var(--accent-soft)]">
                    <div
                      className="h-full bg-[var(--accent)] transition-[width] duration-150 ease-linear"
                      style={{
                        width: `${Math.round(arabProgress * 100)}%`,
                      }}
                    />
                  </div>
                )}

                {/* Top Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <AyahRosette value={ayah.nomorAyat} active={isActiveAudio} />
                    {isActiveAudio && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)]">
                        <AudioWaveBars
                          active={isPlaying}
                          size="xs"
                          tone="accent"
                        />
                        <span>Sedang dibaca</span>
                      </span>
                    )}
                    {isLastRead && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--gold)]">
                        <Sparkles className="h-3 w-3" />
                        Terakhir Dibaca
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-1">
                    {effectiveMemorizeMode && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedAyahs((prev) => ({
                            ...prev,
                            [ayah.nomorAyat]: !prev[ayah.nomorAyat],
                          }))
                        }
                        aria-label={`Intip ayat ${ayah.nomorAyat}`}
                        title={
                          revealedAyahs[ayah.nomorAyat]
                            ? "Samarkan kembali"
                            : "Intip satu ayat"
                        }
                        className={`inline-flex h-9 items-center gap-1 rounded-xl px-2 text-xs font-semibold transition ${
                          revealedAyahs[ayah.nomorAyat]
                            ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                            : "text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                        }`}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">
                          {revealedAyahs[ayah.nomorAyat] ? "Tutup" : "Intip"}
                        </span>
                      </button>
                    )}

                    {isActiveAudio && (
                      <button
                        type="button"
                        onClick={() => setImmersiveOpen(true)}
                        aria-label={`Buka Mode Fokus ayat ${ayah.nomorAyat}`}
                        title="Mode Fokus Layar Penuh"
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] transition hover:opacity-90"
                      >
                        <Maximize2 className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (isActiveAudio) {
                          setIsPlaying(!isPlaying);
                        } else {
                          playAyah({
                            surahNomor: surah.nomor,
                            surahNama: surah.namaLatin,
                            ayahNumber: ayah.nomorAyat,
                            playlist: surah.ayat,
                            qariId,
                          });
                        }
                      }}
                      aria-label={`Putar ayat ${ayah.nomorAyat}`}
                      title="Putar audio ayat"
                      className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                        isActiveAudio
                          ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                          : "text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
                      }`}
                    >
                      {isActiveAudio && isPlaying ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenTafsir(ayah.nomorAyat)}
                      aria-label={`Buka tafsir ayat ${ayah.nomorAyat}`}
                      title="Tafsir Kemenag"
                      className="flex h-9 items-center gap-1 rounded-xl px-2.5 text-xs font-semibold text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
                    >
                      <BookOpenText className="h-4 w-4" />
                      <span className="hidden sm:inline">Tafsir</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openBookmarkEditor(ayah)}
                      aria-label={`Bookmark ayat ${ayah.nomorAyat}`}
                      title="Simpan bookmark & catatan"
                      className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                        isBookmarked
                          ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                          : "text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
                      }`}
                    >
                      {isBookmarked ? (
                        <BookmarkCheck className="h-4 w-4" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleMarkLastRead(ayah)}
                      aria-label={`Tandai terakhir dibaca ayat ${ayah.nomorAyat}`}
                      title="Tandai terakhir dibaca"
                      className={`flex h-9 items-center gap-1 rounded-xl px-2.5 text-xs font-semibold transition ${
                        isLastRead
                          ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Tandai</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyAyah(ayah)}
                      aria-label={`Salin ayat ${ayah.nomorAyat}`}
                      title="Salin ayat"
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
                    >
                      {copiedAyah === ayah.nomorAyat ? (
                        <Check className="h-4 w-4 text-[var(--accent)]" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShareAyahTarget(ayah)}
                      aria-label={`Buat kartu gambar ayat ${ayah.nomorAyat}`}
                      title="Bagikan kartu gambar PNG"
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
                    >
                      <Share2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Arabic Text */}
                <p
                  className={`${arabicClass} mt-5 text-right text-[var(--text)]`}
                  style={{ fontSize: `${arabicFontSize}px` }}
                >
                  <SyncedText
                    text={ayah.teksArab}
                    progress={arabProgress}
                    active={isActiveAudio && isPlaying}
                    isArabic
                    tajwidEnabled={tajwidEnabled}
                    memorizeBlur={
                      effectiveMemorizeMode &&
                      !revealAllMemorize &&
                      !revealedAyahs[ayah.nomorAyat]
                    }
                  />
                </p>

                {/* Latin & Translation */}
                {(showLatin || showTranslation) && (
                  <div className="mt-4 space-y-2 border-t border-[var(--border)]/60 pt-4">
                    {showLatin && (
                      <p className="text-sm font-medium italic leading-relaxed text-[var(--accent)]">
                        <SyncedText
                          text={ayah.teksLatin}
                          progress={arabProgress}
                          active={isActiveAudio && isPlaying}
                        />
                      </p>
                    )}
                    {showTranslation && (
                      <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                        {ayah.teksIndonesia}
                      </p>
                    )}
                  </div>
                )}

                {bookmarksMap[bmKey]?.note && (
                  <p className="mt-3 rounded-xl bg-[var(--surface-muted)] px-3 py-2 text-xs text-[var(--text)]">
                    Catatan: {bookmarksMap[bmKey].note}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}

      {surah.ayat.length > visibleLimit && (
        <div ref={loadMoreRef} className="flex flex-col items-center gap-2 py-3">
          <button
            type="button"
            onClick={() =>
              setVisibleLimit((prev) =>
                Math.min(surah.ayat.length, prev + AYAH_BATCH_SIZE)
              )
            }
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--accent)] transition hover:border-[var(--accent)]"
          >
            Muat Ayat Berikutnya ({visibleLimit}/{surah.ayat.length})
          </button>
        </div>
      )}

      {/* Prev / Next Surah Footer */}
      <nav className="flex items-center justify-between gap-3 pt-2">
        {surah.nomor > 1 ? (
          <Link
            href={`/quran/${surah.nomor - 1}`}
            className="surface-card inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition hover:border-[var(--accent)]"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Surah Sebelumnya</span>
          </Link>
        ) : (
          <div />
        )}

        {surah.nomor < 114 && (
          <Link
            href={`/quran/${surah.nomor + 1}`}
            className="surface-card inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition hover:border-[var(--accent)]"
          >
            <span>Surah Berikutnya</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        )}
      </nav>

      {/* Mushaf Ayah Action Popover */}
      {mushafSelectedAyah && (
        <div
          onClick={() => setMushafSelectedAyah(null)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
              <h3 className="text-base font-bold">
                QS. {surah.namaLatin} · Ayat {mushafSelectedAyah.nomorAyat}
              </h3>
              <button
                type="button"
                onClick={() => setMushafSelectedAyah(null)}
                aria-label="Tutup detail ayat"
                className="rounded-xl p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <p className={`${arabicClass} text-right text-2xl`}>
                {mushafSelectedAyah.teksArab}
              </p>
              <p className="mt-3 text-xs italic text-[var(--accent)]">
                {mushafSelectedAyah.teksLatin}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                {mushafSelectedAyah.teksIndonesia}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-[var(--border)] px-5 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] pt-3">
              <button
                type="button"
                onClick={() => {
                  playAyah({
                    surahNomor: surah.nomor,
                    surahNama: surah.namaLatin,
                    ayahNumber: mushafSelectedAyah.nomorAyat,
                    playlist: surah.ayat,
                    qariId,
                  });
                  setMushafSelectedAyah(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-foreground)]"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Putar Audio</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const num = mushafSelectedAyah.nomorAyat;
                  setMushafSelectedAyah(null);
                  handleOpenTafsir(num);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-semibold"
              >
                <BookOpenText className="h-3.5 w-3.5" />
                <span>Tafsir</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = mushafSelectedAyah;
                  setMushafSelectedAyah(null);
                  openBookmarkEditor(target);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-semibold"
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>Bookmark</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleMarkLastRead(mushafSelectedAyah);
                  setMushafSelectedAyah(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-semibold"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Terakhir Dibaca</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = mushafSelectedAyah;
                  setMushafSelectedAyah(null);
                  setShareAyahTarget(target);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-semibold"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Kartu PNG</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bookmark & Note Editor Modal */}
      {bookmarkTarget && (
        <div
          onClick={() => setBookmarkTarget(null)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
              <h3 className="text-base font-bold">
                Simpan Ayat {surah.nomor}:{bookmarkTarget.nomorAyat}
              </h3>
              <button
                type="button"
                onClick={() => setBookmarkTarget(null)}
                aria-label="Tutup modal bookmark"
                className="rounded-xl p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] pt-4">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Folder
                </p>
                <div className="flex flex-wrap gap-2">
                  {BOOKMARK_FOLDERS.map((folder) => (
                    <button
                      key={folder}
                      type="button"
                      onClick={() => setBookmarkFolder(folder)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        bookmarkFolder === folder
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "border-[var(--border)] text-[var(--text-muted)]"
                      }`}
                    >
                      {folder}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="bookmark-note"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Catatan Refleksi (Opsional)
                </label>
                <textarea
                  id="bookmark-note"
                  rows={3}
                  value={bookmarkNote}
                  onChange={(e) => setBookmarkNote(e.target.value)}
                  placeholder="Tulis hikmah atau pengingat pribadi untuk ayat ini..."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                {bookmarksMap[`${surah.nomor}:${bookmarkTarget.nomorAyat}`] ? (
                  <button
                    type="button"
                    onClick={handleRemoveBookmark}
                    className="rounded-xl px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-500/10"
                  >
                    Hapus Bookmark
                  </button>
                ) : (
                  <div />
                )}

                <button
                  type="button"
                  onClick={handleSaveBookmark}
                  className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-foreground)]"
                >
                  Simpan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <TafsirModal
        open={tafsirOpen}
        onClose={() => setTafsirOpen(false)}
        surahName={surah.namaLatin}
        ayahNumber={tafsirAyah}
        totalAyah={surah.jumlahAyat}
        ayatList={surah.ayat}
        tafsirData={tafsirData}
        loading={tafsirLoading}
        error={tafsirError}
        onChangeAyah={(n) => setTafsirAyah(n)}
      />

      <ReaderSettingsSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />

      <ShareAyahModal
        open={Boolean(shareAyahTarget)}
        onClose={() => setShareAyahTarget(null)}
        surahName={surah.namaLatin}
        surahNumber={surah.nomor}
        ayahNumber={shareAyahTarget?.nomorAyat ?? 1}
        arabicText={shareAyahTarget?.teksArab ?? ""}
        translationText={shareAyahTarget?.teksIndonesia ?? ""}
      />

      <TajwidLegendPanel
        open={legendOpen}
        onClose={() => setLegendOpen(false)}
      />
    </div>
  );
}

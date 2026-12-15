"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Search,
  Trash2,
} from "lucide-react";
import { db, type BookmarkRecord } from "@/lib/db";
import {
  getOfflineCachedCount,
  getSurahList,
  searchLocalCachedVerses,
  searchQuranVerses,
  type VerseSearchMatch,
} from "@/lib/quran-api";
import { hasArabicChars } from "@/lib/text-chunks";
import { JUZ_MAP } from "@/data/juz-map";
import type { SurahSummary } from "@/types/quran";

type ActiveTab = "surah" | "juz" | "bookmark" | "ayat";

export default function QuranIndexPage() {
  const router = useRouter();
  const [tab, setTab] = useState<ActiveTab>("surah");
  const [query, setQuery] = useState("");
  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>([]);
  const [cachedCount, setCachedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [verseMatches, setVerseMatches] = useState<VerseSearchMatch[]>([]);
  const [verseSearching, setVerseSearching] = useState(false);
  const [verseSearchError, setVerseSearchError] = useState<string | null>(null);
  const [verseSearchOfflineNote, setVerseSearchOfflineNote] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      getSurahList(),
      db.bookmarks.orderBy("createdAt").reverse().toArray().catch(() => []),
      getOfflineCachedCount(),
    ])
      .then(([list, bms, cacheInfo]) => {
        if (!active) return;
        setSurahs(list);
        setBookmarks(bms);
        setCachedCount(cacheInfo.surahs);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Gagal memuat daftar surah."
        );
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Support quick jump format like "2:255" or "18:10"
  const quickJumpMatch = useMemo(() => {
    const m = query.trim().match(/^(\d{1,3})\s*[:.]\s*(\d{1,3})$/);
    if (!m) return null;
    const surahNum = Number.parseInt(m[1], 10);
    const ayahNum = Number.parseInt(m[2], 10);
    if (surahNum < 1 || surahNum > 114 || ayahNum < 1) return null;
    const targetSurah = surahs.find((s) => s.nomor === surahNum);
    if (targetSurah && ayahNum > targetSurah.jumlahAyat) return null;
    return { surahNum, ayahNum, surahName: targetSurah?.namaLatin || `Surah ${surahNum}` };
  }, [query, surahs]);

  const filteredSurahs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        s.namaLatin.toLowerCase().includes(q) ||
        s.arti.toLowerCase().includes(q) ||
        String(s.nomor) === q ||
        s.tempatTurun.toLowerCase().includes(q)
    );
  }, [query, surahs]);

  const filteredBookmarks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return bookmarks;
    return bookmarks.filter(
      (b) =>
        (b.surahNama ?? "").toLowerCase().includes(q) ||
        (b.teksIndonesia ?? "").toLowerCase().includes(q) ||
        (b.note ?? "").toLowerCase().includes(q) ||
        (b.folder ?? "").toLowerCase().includes(q)
    );
  }, [query, bookmarks]);

  const handleDeleteBookmark = async (id: string) => {
    try {
      await db.bookmarks.delete(id);
      setBookmarks((prev) => prev.filter((b) => b.id !== id));
    } catch {
      // Ignore DB delete error
    }
  };

  useEffect(() => {
    if (tab !== "ayat") return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setVerseMatches([]);
      setVerseSearchError(null);
      setVerseSearchOfflineNote(false);
      setVerseSearching(false);
      return;
    }

    let cancelled = false;
    setVerseSearching(true);
    setVerseSearchError(null);
    setVerseSearchOfflineNote(false);

    const timer = setTimeout(async () => {
      if (hasArabicChars(trimmed)) {
        const localMatches = await searchLocalCachedVerses(trimmed);
        if (!cancelled) {
          setVerseMatches(localMatches);
          setVerseSearchOfflineNote(true);
          if (localMatches.length === 0 && cachedCount === 0) {
            setVerseSearchError(
              "Pencarian teks Arab mencari dari surah yang sudah tersimpan offline. Buka surah atau unduh di Setelan terlebih dahulu."
            );
          }
          setVerseSearching(false);
        }
        return;
      }

      try {
        const matches = await searchQuranVerses(trimmed);
        if (!cancelled) {
          setVerseMatches(matches);
          setVerseSearching(false);
        }
      } catch {
        // Offline fallback: search locally cached surahDetails in IndexedDB
        try {
          const localMatches = await searchLocalCachedVerses(trimmed);
          const totalCached = await db.surahDetails.count().catch(() => 0);
          if (!cancelled) {
            setVerseMatches(localMatches);
            setVerseSearchOfflineNote(true);
            setVerseSearchError(
              totalCached === 0
                ? "Pencarian kata kunci membutuhkan koneksi internet atau cache surah offline."
                : null
            );
            setVerseSearching(false);
          }
        } catch {
          if (!cancelled) {
            setVerseSearchError("Gagal mencari isi ayat.");
            setVerseSearching(false);
          }
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [tab, query, cachedCount]);

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Al-Qur&apos;an &amp; Tafsir
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            114 Surah lengkap dengan terjemahan, transliterasi, audio murottal, &amp; tafsir Kemenag RI.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--text-muted)]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>{cachedCount}/114 Surah tersimpan offline</span>
        </span>
      </header>

      {/* Search & Quick Jump */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && quickJumpMatch) {
              router.push(
                `/quran/${quickJumpMatch.surahNum}#ayat-${quickJumpMatch.ayahNum}`
              );
            }
          }}
          placeholder="Cari nama surah, arti, atau lompat ke ayat (contoh: 2:255)..."
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] py-3 pl-10 pr-4 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      {quickJumpMatch && (
        <Link
          href={`/quran/${quickJumpMatch.surahNum}#ayat-${quickJumpMatch.ayahNum}`}
          className="flex items-center justify-between rounded-2xl border border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-3 text-sm font-semibold text-[var(--accent)]"
        >
          <span>
            Lompat langsung ke QS. {quickJumpMatch.surahName} Ayat{" "}
            {quickJumpMatch.ayahNum}
          </span>
          <span className="text-xs">Buka →</span>
        </Link>
      )}

      {tab !== "ayat" && !quickJumpMatch && query.trim().length >= 3 && (
        <button
          type="button"
          onClick={() => setTab("ayat")}
          className="flex w-full items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-left text-xs font-semibold text-[var(--accent)] transition hover:border-[var(--accent)]"
        >
          <span>
            Cari kata &ldquo;{query.trim()}&rdquo; di dalam terjemahan seluruh ayat Al-Qur&apos;an
          </span>
          <span>Lihat Hasil →</span>
        </button>
      )}

      {/* Tabs */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-[var(--border)] pb-3">
        {[
          { id: "surah" as const, label: "Surah (114)" },
          { id: "juz" as const, label: "Juz (30)" },
          { id: "ayat" as const, label: "Cari Ayat" },
          { id: "bookmark" as const, label: `Tersimpan (${bookmarks.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`shrink-0 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === item.id
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "bg-[var(--surface)] text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="surface-card h-20 animate-pulse rounded-2xl bg-[var(--surface-muted)]"
            />
          ))}
        </div>
      ) : error ? (
        <div className="surface-card rounded-2xl p-6 text-center">
          <p className="text-sm font-medium text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-3 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)]"
          >
            Coba Muat Ulang
          </button>
        </div>
      ) : tab === "surah" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {filteredSurahs.map((surah) => (
            <Link
              key={surah.nomor}
              href={`/quran/${surah.nomor}`}
              className="surface-card group flex items-center justify-between gap-3 rounded-2xl p-4 transition hover:border-[var(--accent)]"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-sm font-bold text-[var(--accent)]">
                  {surah.nomor}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-base font-bold text-[var(--text)] group-hover:text-[var(--accent)]">
                    {surah.namaLatin}
                  </p>
                  <p className="truncate text-xs text-[var(--text-muted)]">
                    {surah.arti} · {surah.tempatTurun} · {surah.jumlahAyat} Ayat
                  </p>
                </div>
              </div>

              <span className="font-arabic shrink-0 text-xl font-bold text-[var(--accent)]">
                {surah.nama}
              </span>
            </Link>
          ))}
        </div>
      ) : tab === "juz" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {JUZ_MAP.map((item) => (
            <Link
              key={item.juz}
              href={`/quran/${item.startSurah}#ayat-${item.startAyah}`}
              className="surface-card group flex items-center justify-between gap-3 rounded-2xl p-4 transition hover:border-[var(--accent)]"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-sm font-bold text-[var(--gold)]">
                  {item.juz}
                </div>
                <div>
                  <p className="text-base font-bold text-[var(--text)] group-hover:text-[var(--accent)]">
                    Juz {item.juz}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{item.label}</p>
                </div>
              </div>
              <BookOpen className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--accent)]" />
            </Link>
          ))}
        </div>
      ) : tab === "ayat" ? (
        <div className="space-y-3">
          {query.trim().length < 2 ? (
            <div className="surface-card rounded-2xl p-8 text-center">
              <Search className="mx-auto h-8 w-8 text-[var(--text-muted)]" />
              <p className="mt-3 text-base font-semibold">
                Cari Kata Kunci di Terjemahan Al-Qur&apos;an
              </p>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Ketik minimal 2 huruf pada kolom pencarian di atas (contoh: sabar, rezeki, orang tua, syukur).
              </p>
            </div>
          ) : verseSearching ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="surface-card h-20 animate-pulse rounded-2xl bg-[var(--surface-muted)]"
                />
              ))}
            </div>
          ) : verseSearchError ? (
            <div className="surface-card rounded-2xl p-6 text-center text-sm text-[var(--text-muted)]">
              {verseSearchError}
            </div>
          ) : verseMatches.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
              Tidak ditemukan ayat dengan kata kunci &ldquo;{query.trim()}&rdquo;.
            </div>
          ) : (
            <>
              {verseSearchOfflineNote && (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-2 text-xs text-[var(--text-muted)]">
                  Menampilkan hasil dari {cachedCount} surah yang tersimpan di cache offline perangkat (mendukung teks Indonesia, Latin &amp; Arab).
                </div>
              )}
              {verseMatches.map((m, idx) => (
              <Link
                key={`${m.surahNomor}:${m.ayahNomor}:${idx}`}
                href={`/quran/${m.surahNomor}#ayat-${m.ayahNomor}`}
                className="surface-card block rounded-2xl p-4 transition hover:border-[var(--accent)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--accent)]">
                    QS. {m.surahNama} · Ayat {m.ayahNomor}
                  </span>
                  <span className="text-xs font-semibold text-[var(--text-muted)]">
                    Buka Ayat →
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text)]">
                  {m.teksIndonesia}
                </p>
              </Link>
              ))}
            </>
          )}
        </div>
      ) : filteredBookmarks.length === 0 ? (
        <div className="surface-card rounded-2xl p-8 text-center">
          <Bookmark className="mx-auto h-8 w-8 text-[var(--text-muted)]" />
          <p className="mt-3 text-base font-semibold">Belum ada ayat tersimpan</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Tekan ikon bookmark pada ayat saat membaca untuk menyimpannya di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBookmarks.map((bm) => (
            <div
              key={bm.id}
              className="surface-card flex flex-col gap-3 rounded-2xl p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <Link
                  href={`/quran/${bm.surahNomor}#ayat-${bm.ayahNomor}`}
                  className="inline-flex items-center gap-2 text-sm font-bold text-[var(--accent)] hover:underline"
                >
                  <span>
                    QS. {bm.surahNama} · Ayat {bm.ayahNomor}
                  </span>
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold">
                    {bm.folder}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => handleDeleteBookmark(bm.id)}
                  aria-label="Hapus bookmark"
                  className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="font-arabic text-right text-xl leading-loose">
                {bm.teksArab}
              </p>
              <p className="text-sm text-[var(--text-muted)]">{bm.teksIndonesia}</p>
              {bm.note && (
                <p className="rounded-xl bg-[var(--surface-muted)] px-3 py-2 text-xs text-[var(--text)]">
                  Catatan: {bm.note}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

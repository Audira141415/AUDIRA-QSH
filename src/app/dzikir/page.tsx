"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Compass,
  Copy,
  HeartPulse,
  Home,
  Moon,
  Plane,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Users,
  Utensils,
} from "lucide-react";
import { DHIKR_ITEMS, type DhikrCategory } from "@/data/dhikr-data";
import {
  ALL_SITUATIONAL_DOAS,
  SITUATIONAL_DOA_CATEGORIES,
  type SituationalCategoryId,
} from "@/data/situational-doa";
import { SpeakButton } from "@/components/SpeakButton";
import { AudioWaveBars, SyncedText } from "@/components/RecitationVisuals";
import { hasArabicChars } from "@/lib/text-chunks";
import { copyTextSafe, triggerHaptic } from "@/lib/native-bridge";
import { useSpeechStore } from "@/stores/speechStore";
import { db, getTodayKey } from "@/lib/db";
import { getAllDoas } from "@/lib/doa-api";
import { getSurahDetail } from "@/lib/quran-api";
import { useSettingsStore } from "@/stores/settingsStore";
import type { DoaItem } from "@/types/doa";
import {
  getQariAyahAudioUrl,
  getQariFullAudioUrl,
  type SurahDetail,
} from "@/types/quran";

type DzikirTab = DhikrCategory | "pilihan";

const CATEGORIES: Array<{ id: DzikirTab; label: string }> = [
  { id: "pagi", label: "Dzikir Pagi" },
  { id: "petang", label: "Dzikir Petang" },
  { id: "sholat", label: "Setelah Sholat" },
  { id: "pilihan", label: "Doa Pilihan & Safar" },
  { id: "doa", label: "Doa Lengkap (227)" },
];

const VALID_TABS = new Set<DzikirTab>([
  "pagi",
  "petang",
  "sholat",
  "pilihan",
  "doa",
]);

const VALID_SITUATIONS = new Set<SituationalCategoryId>(
  SITUATIONAL_DOA_CATEGORIES.map((c) => c.id)
);

const SITUATION_ICONS: Record<
  SituationalCategoryId,
  ComponentType<{ className?: string }>
> = {
  perjalanan: Plane,
  "rumah-masjid": Home,
  cuaca: CloudRain,
  makan: Utensils,
  "kerja-belajar": Briefcase,
  tidur: Moon,
  kesehatan: HeartPulse,
  keluarga: Users,
};

const PAGE_SIZE = 30;

function DhikrQuerySync({
  onSync,
}: {
  onSync: (
    tab: DzikirTab | null,
    situation: "all" | SituationalCategoryId
  ) => void;
}) {
  const searchParams = useSearchParams();
  useEffect(() => {
    const rawTab = searchParams.get("tab") as DzikirTab | null;
    const rawSit = searchParams.get("situasi") as SituationalCategoryId | null;
    const validTab = rawTab && VALID_TABS.has(rawTab) ? rawTab : null;
    const validSit = rawSit && VALID_SITUATIONS.has(rawSit) ? rawSit : "all";
    onSync(validTab, validSit);
  }, [searchParams, onSync]);
  return null;
}

export default function DhikrPage() {
  const [category, setCategory] = useState<DzikirTab>("pagi");
  const [query, setQuery] = useState("");
  const [selectedSituation, setSelectedSituation] = useState<
    "all" | SituationalCategoryId
  >("all");
  const [copiedSitId, setCopiedSitId] = useState<string | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const countsRef = useRef<Record<string, number>>({});
  const [surahCache, setSurahCache] = useState<Record<number, SurahDetail>>({});

  // Full 227 Doas state
  const [doas, setDoas] = useState<DoaItem[]>([]);
  const [isFallbackDoas, setIsFallbackDoas] = useState(false);
  const [doaLoading, setDoaLoading] = useState(false);
  const [doaError, setDoaError] = useState<string | null>(null);
  const [doaRetryNonce, setDoaRetryNonce] = useState(0);
  const [selectedGroup, setSelectedGroup] = useState("Semua Grup");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());
  const favoriteIdsRef = useRef<Set<number>>(new Set());
  const loadedOnlineRef = useRef(false);
  const offlineAttemptedRef = useRef(false);
  const [expandedAbout, setExpandedAbout] = useState<Record<number, boolean>>({});
  const [copiedDoaId, setCopiedDoaId] = useState<number | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const qariId = useSettingsStore((s) => s.qariId);
  const {
    activeId: speechActiveId,
    isPlaying: speechIsPlaying,
    segmentProgress: speechProgress,
  } = useSpeechStore();

  const handleQuerySync = useCallback(
    (validTab: DzikirTab | null, validSit: "all" | SituationalCategoryId) => {
      setSelectedSituation(validSit);
      if (validTab) {
        setCategory(validTab);
      } else if (validSit !== "all") {
        setCategory("pilihan");
      }
    },
    []
  );

  useEffect(() => {
    const today = getTodayKey();
    db.dhikrProgress
      .where("date")
      .equals(today)
      .toArray()
      .then((rows) => {
        const map: Record<string, number> = {};
        for (const r of rows) {
          map[r.itemId] = r.count;
        }
        countsRef.current = map;
        setCounts(map);
      })
      .catch(() => {});

    db.favoriteDoas
      .toArray()
      .then((rows) => {
        const favSet = new Set(rows.map((r) => r.id));
        favoriteIdsRef.current = favSet;
        setFavoriteIds(favSet);
      })
      .catch(() => {});

    // Hydrate Al-Ikhlas (112), Al-Falaq (113), An-Nas (114)
    Promise.allSettled([112, 113, 114].map((num) => getSurahDetail(num))).then(
      (results) => {
        const map: Record<number, SurahDetail> = {};
        for (const res of results) {
          if (res.status === "fulfilled") {
            map[res.value.nomor] = res.value;
          }
        }
        if (Object.keys(map).length > 0) {
          setSurahCache(map);
        }
      }
    );
  }, []);

  // Load 227 Doas when switching to "doa" tab (and retry explicitly via doaRetryNonce)
  useEffect(() => {
    if (category !== "doa") return;
    if (loadedOnlineRef.current) return;
    if (offlineAttemptedRef.current && doaRetryNonce === 0) return;

    let active = true;
    setDoaLoading(true);
    setDoaError(null);

    getAllDoas()
      .then((list) => {
        if (!active) return;
        loadedOnlineRef.current = true;
        offlineAttemptedRef.current = false;
        setDoas(list);
        setIsFallbackDoas(false);
        setSelectedGroup("Semua Grup");
        setDoaLoading(false);
      })
      .catch(() => {
        if (!active) return;
        offlineAttemptedRef.current = true;
        // Fallback to local 31 situational & travel duas if offline on first load
        const fallback: DoaItem[] = ALL_SITUATIONAL_DOAS.map((item, idx) => ({
          id: 9000 + idx,
          grup: `${item.categoryTitle} (Offline)`,
          nama: item.title,
          ar: item.arabic,
          tr: item.latin,
          idn: item.translation,
          tentang: `${item.kapanDibaca}\n\nSumber: ${item.source}`,
          tag: [item.categoryId],
        }));
        setDoas(fallback);
        setIsFallbackDoas(true);
        setSelectedGroup("Semua Grup");
        setDoaError(
          "Katalog 227 doa membutuhkan koneksi internet saat pertama kali dibuka. Menampilkan 31 doa pilihan offline."
        );
        setDoaLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, doaRetryNonce]);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
  }, [query, selectedGroup, onlyFavorites, category]);

  const dhikrItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DHIKR_ITEMS.map((item) => {
      if (item.surahNomor && surahCache[item.surahNomor]) {
        const s = surahCache[item.surahNomor];
        return {
          ...item,
          arabic: s.ayat.map((a) => `${a.teksArab} ۝`).join(" "),
          latin: s.ayat.map((a) => a.teksLatin.trim()).join(" "),
          translation: s.ayat
            .map((a) => `${a.nomorAyat}. ${a.teksIndonesia}`)
            .join(" "),
        };
      }
      return item;
    }).filter((item) => {
      if (item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.translation.toLowerCase().includes(q) ||
        item.latin.toLowerCase().includes(q)
      );
    });
  }, [category, query, surahCache]);

  const doaGroups = useMemo(() => {
    const set = new Set<string>();
    for (const d of doas) {
      if (d.grup) set.add(d.grup);
    }
    return ["Semua Grup", ...Array.from(set)];
  }, [doas]);

  const filteredDoas = useMemo(() => {
    const q = query.trim().toLowerCase();
    return doas.filter((d) => {
      if (onlyFavorites && !favoriteIds.has(d.id)) return false;
      if (selectedGroup !== "Semua Grup" && d.grup !== selectedGroup) {
        return false;
      }
      if (!q) return true;
      return (
        d.nama.toLowerCase().includes(q) ||
        d.grup.toLowerCase().includes(q) ||
        d.idn.toLowerCase().includes(q) ||
        d.tr.toLowerCase().includes(q) ||
        d.tag.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [doas, onlyFavorites, favoriteIds, selectedGroup, query]);

  const visibleDoas = filteredDoas.slice(0, visibleLimit);

  const filteredSituationalDoas = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_SITUATIONAL_DOAS.filter((item) => {
      if (
        selectedSituation !== "all" &&
        item.categoryId !== selectedSituation
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.categoryTitle.toLowerCase().includes(q) ||
        item.kapanDibaca.toLowerCase().includes(q) ||
        item.latin.toLowerCase().includes(q) ||
        item.translation.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q)
      );
    });
  }, [selectedSituation, query]);

  const completedCount = dhikrItems.filter(
    (item) => (counts[item.id] ?? 0) >= item.targetCount
  ).length;

  const handleTap = async (itemId: string, targetCount: number) => {
    const todayKey = getTodayKey();
    const current = countsRef.current[itemId] ?? 0;
    const nextValue = Math.min(targetCount, current + 1);
    const updatedCounts = { ...countsRef.current, [itemId]: nextValue };
    countsRef.current = updatedCounts;
    setCounts(updatedCounts);

    void triggerHaptic("light");

    try {
      await db.dhikrProgress.put({
        id: `${todayKey}:${itemId}`,
        date: todayKey,
        itemId,
        count: nextValue,
        completed: nextValue >= targetCount,
      });
    } catch {
      // Ignore DB write errors
    }
  };

  const handleResetItem = async (itemId: string) => {
    const todayKey = getTodayKey();
    const updatedCounts = { ...countsRef.current, [itemId]: 0 };
    countsRef.current = updatedCounts;
    setCounts(updatedCounts);
    await db.dhikrProgress.delete(`${todayKey}:${itemId}`).catch(() => {});
  };

  const handleToggleFavoriteDoa = async (doa: DoaItem) => {
    if (isFallbackDoas) return;
    const wasFavorite = favoriteIdsRef.current.has(doa.id);
    const next = new Set(favoriteIdsRef.current);
    if (wasFavorite) {
      next.delete(doa.id);
    } else {
      next.add(doa.id);
    }
    favoriteIdsRef.current = next;
    setFavoriteIds(next);

    try {
      if (wasFavorite) {
        await db.favoriteDoas.delete(doa.id);
      } else {
        await db.favoriteDoas.put({
          id: doa.id,
          nama: doa.nama,
          grup: doa.grup,
          createdAt: Date.now(),
        });
      }
    } catch {
      // Ignore DB error
    }
  };

  const handleCopyDoa = async (doa: DoaItem) => {
    const ok = await copyTextSafe(
      `${doa.nama}\n${doa.ar}\n${doa.tr}\n"${doa.idn}"`
    );
    if (ok) {
      setCopiedDoaId(doa.id);
      setTimeout(() => setCopiedDoaId(null), 1800);
    }
  };

  const handleCopySituational = async (
    item: (typeof ALL_SITUATIONAL_DOAS)[number]
  ) => {
    const ok = await copyTextSafe(
      `${item.title}\n${item.arabic}\n${item.latin}\n"${item.translation}"`
    );
    if (ok) {
      setCopiedSitId(item.id);
      setTimeout(() => setCopiedSitId(null), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <Suspense fallback={null}>
        <DhikrQuerySync onSync={handleQuerySync} />
      </Suspense>
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Dzikir &amp; 227 Doa Lengkap
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Dzikir pagi/petang, setelah sholat, dan kumpulan lengkap doa harian Hisnul Muslim.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/tasbih"
            className="inline-flex w-fit items-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--accent)]"
          >
            <Sparkles className="h-4 w-4" />
            <span>Buka Tasbih Digital</span>
          </Link>
        </div>
      </header>

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            category === "doa"
              ? "Cari 227 doa (contoh: tidur, makan, safar, hujan, jenazah, sakit)..."
              : category === "pilihan"
              ? "Cari doa perjalanan, hujan, makan, kerja, tidur, sakit..."
              : "Cari bacaan dzikir..."
          }
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] py-3 pl-10 pr-4 text-sm focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      {/* Category Tabs */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              category === cat.id
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {category === "pilihan" ? (
        <div className="space-y-4">
          {/* Banner Offline Info + Filter Situasi */}
          <div className="surface-card space-y-3 rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-[var(--accent)]" />
                <span className="text-xs font-bold text-[var(--text)]">
                  Rekomendasi Doa Situasional &amp; Safar
                </span>
                <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                  100% Offline
                </span>
              </div>
              <span className="tabular-nums text-xs font-semibold text-[var(--text-muted)]">
                {filteredSituationalDoas.length} doa
              </span>
            </div>

            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => setSelectedSituation("all")}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  selectedSituation === "all"
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
                }`}
              >
                Semua ({ALL_SITUATIONAL_DOAS.length})
              </button>
              {SITUATIONAL_DOA_CATEGORIES.map((cat) => {
                const Icon = SITUATION_ICONS[cat.id];
                const active = selectedSituation === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedSituation(cat.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                        : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>
                      {cat.shortTitle} ({cat.items.length})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {filteredSituationalDoas.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
              Tidak ada doa pilihan yang cocok dengan pencarian Anda.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSituationalDoas.map((item) => {
                const isSitActive =
                  speechActiveId === `sit-${item.id}` && speechIsPlaying;
                return (
                  <article
                    key={item.id}
                    className={`surface-card relative overflow-hidden rounded-2xl p-5 transition-all duration-300 ${
                      isSitActive
                        ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/25 animate-active-aura"
                        : ""
                    }`}
                  >
                    {isSitActive && (
                      <div className="absolute inset-x-0 top-0 h-1 bg-[var(--accent-soft)]">
                        <div
                          className="h-full bg-[var(--accent)] transition-[width] duration-150 ease-linear"
                          style={{
                            width: `${Math.round(speechProgress * 100)}%`,
                          }}
                        />
                      </div>
                    )}

                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                            {item.categoryTitle}
                          </span>
                          {isSitActive && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--gold)]">
                              <AudioWaveBars active size="xs" tone="gold" />
                              <span>Pelafalan Arab</span>
                            </span>
                          )}
                        </div>
                        <h2 className="mt-1.5 text-base font-bold text-[var(--text)]">
                          {item.title}
                        </h2>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <SpeakButton
                          compact
                          item={{
                            id: `sit-${item.id}`,
                            label: item.title,
                            arabicText: item.arabic,
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => handleCopySituational(item)}
                          aria-label={`Salin ${item.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                        >
                          {copiedSitId === item.id ? (
                            <Check className="h-4 w-4 text-[var(--accent)]" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <p className="font-arabic mt-4 text-right text-2xl leading-loose text-[var(--text)]">
                      <SyncedText
                        text={item.arabic}
                        progress={speechProgress}
                        active={isSitActive}
                        isArabic
                      />
                    </p>

                    <p className="mt-3 text-xs italic leading-relaxed text-[var(--accent)] sm:text-sm">
                      <SyncedText
                        text={item.latin}
                        progress={speechProgress}
                        active={isSitActive}
                      />
                    </p>

                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                      {item.translation}
                    </p>

                    <div className="mt-3 space-y-2 border-t border-[var(--border)]/60 pt-3">
                      <p className="rounded-xl bg-[var(--surface-muted)] px-3 py-2 text-xs leading-relaxed text-[var(--text)]">
                        <span className="font-semibold text-[var(--gold)]">
                          Waktu &amp; Adab:
                        </span>{" "}
                        {item.kapanDibaca}
                      </p>
                      <span className="inline-block rounded-full bg-[var(--gold-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--gold)]">
                        Sumber: {item.source}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : category === "doa" ? (
        <div className="space-y-4">
          {/* Group & Favorite Filters */}
          <div className="surface-card flex flex-col gap-3 rounded-2xl p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 items-center gap-2">
              <label
                htmlFor="doa-group-select"
                className="shrink-0 text-xs font-semibold text-[var(--text-muted)]"
              >
                Kategori:
              </label>
              <select
                id="doa-group-select"
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              >
                {doaGroups.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <button
                type="button"
                onClick={() => setOnlyFavorites((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  onlyFavorites
                    ? "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--gold)]"
                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)]"
                }`}
              >
                <Star
                  className={`h-3.5 w-3.5 ${
                    onlyFavorites ? "fill-current" : ""
                  }`}
                />
                <span>Favorit ({favoriteIds.size})</span>
              </button>

              <span className="tabular-nums text-xs font-semibold text-[var(--text-muted)]">
                {filteredDoas.length} doa
              </span>
            </div>
          </div>

          {doaError && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--gold-soft)] px-4 py-3 text-xs font-medium text-[var(--gold)]">
              <span>{doaError}</span>
              <button
                type="button"
                onClick={() => setDoaRetryNonce((n) => n + 1)}
                className="rounded-xl bg-[var(--surface)] px-3 py-1.5 font-semibold text-[var(--text)] shadow-xs hover:opacity-90"
              >
                Muat Ulang
              </button>
            </div>
          )}

          {doaLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="surface-card h-36 animate-pulse rounded-2xl bg-[var(--surface-muted)]"
                />
              ))}
            </div>
          ) : visibleDoas.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
              Tidak ada doa yang cocok dengan pencarian atau filter Anda.
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {visibleDoas.map((doa) => {
                  const isFav = favoriteIds.has(doa.id);
                  const isOpen = Boolean(expandedAbout[doa.id]);
                  const isDoaActive =
                    speechActiveId === `doa-${doa.id}` && speechIsPlaying;
                  return (
                    <article
                      key={doa.id}
                      className={`surface-card relative overflow-hidden rounded-2xl p-5 transition-all duration-300 ${
                        isDoaActive
                          ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/25 animate-active-aura"
                          : ""
                      }`}
                    >
                      {isDoaActive && (
                        <div className="absolute inset-x-0 top-0 h-1 bg-[var(--accent-soft)]">
                          <div
                            className="h-full bg-[var(--accent)] transition-[width] duration-150 ease-linear"
                            style={{
                              width: `${Math.round(speechProgress * 100)}%`,
                            }}
                          />
                        </div>
                      )}
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                              {doa.grup}
                            </span>
                            {isDoaActive && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--gold)]">
                                <AudioWaveBars active size="xs" tone="gold" />
                                <span>Arab</span>
                              </span>
                            )}
                          </div>
                          <h2 className="mt-1.5 text-base font-bold text-[var(--text)]">
                            {doa.nama}
                          </h2>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          {hasArabicChars(doa.ar) && (
                            <SpeakButton
                              compact
                              item={{
                                id: `doa-${doa.id}`,
                                label: doa.nama,
                                arabicText: doa.ar,
                              }}
                            />
                          )}

                          {!isFallbackDoas && (
                            <button
                              type="button"
                              onClick={() => handleToggleFavoriteDoa(doa)}
                              aria-label={`Favoritkan ${doa.nama}`}
                              className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                                isFav
                                  ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                                  : "text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                              }`}
                            >
                              <Star
                                className={`h-4 w-4 ${isFav ? "fill-current" : ""}`}
                              />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleCopyDoa(doa)}
                            aria-label={`Salin ${doa.nama}`}
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                          >
                            {copiedDoaId === doa.id ? (
                              <Check className="h-4 w-4 text-[var(--accent)]" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <p className="font-arabic mt-4 text-right text-2xl leading-loose text-[var(--text)]">
                        <SyncedText
                          text={doa.ar}
                          progress={speechProgress}
                          active={isDoaActive}
                          isArabic
                        />
                      </p>

                      <p className="mt-3 text-xs italic leading-relaxed text-[var(--accent)] sm:text-sm">
                        {doa.tr}
                      </p>

                      <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                        {doa.idn}
                      </p>

                      {doa.tentang && (
                        <div className="mt-3 border-t border-[var(--border)]/60 pt-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedAbout((prev) => ({
                                ...prev,
                                [doa.id]: !isOpen,
                              }))
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--gold)] hover:underline"
                          >
                            <span>
                              {isOpen
                                ? "Sembunyikan Dalil & Penjelasan"
                                : "Lihat Dalil & Penjelasan"}
                            </span>
                            {isOpen ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )}
                          </button>
                          {isOpen && (
                            <p className="mt-2 whitespace-pre-line rounded-xl bg-[var(--surface-muted)] p-3 text-xs leading-relaxed text-[var(--text)]">
                              {doa.tentang.trim()}
                            </p>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              {visibleLimit < filteredDoas.length && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((v) => v + PAGE_SIZE)}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)]"
                  >
                    Tampilkan Lebih Banyak ({filteredDoas.length - visibleLimit} tersisa)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <>
          {/* Progress Banner */}
          <div className="surface-card flex items-center justify-between rounded-2xl px-4 py-3">
            <span className="text-xs font-semibold text-[var(--text-muted)]">
              Progres Kategori Hari Ini
            </span>
            <span className="tabular-nums text-xs font-bold text-[var(--accent)]">
              {completedCount} / {dhikrItems.length} Selesai
            </span>
          </div>

          {/* Dhikr Cards */}
          <div className="space-y-4">
            {dhikrItems.map((item) => {
              const count = counts[item.id] ?? 0;
              const done = count >= item.targetCount;
              const isDhikrActive =
                speechActiveId === `dhikr-${item.id}` && speechIsPlaying;
              return (
                <article
                  key={item.id}
                  className={`surface-card relative overflow-hidden rounded-2xl p-5 transition-all duration-300 ${
                    isDhikrActive
                      ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/25 animate-active-aura"
                      : done
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]/30"
                      : ""
                  }`}
                >
                  {isDhikrActive && (
                    <div className="absolute inset-x-0 top-0 h-1 bg-[var(--accent-soft)]">
                      <div
                        className="h-full bg-[var(--accent)] transition-[width] duration-150 ease-linear"
                        style={{
                          width: `${Math.round(speechProgress * 100)}%`,
                        }}
                      />
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-[var(--text)]">
                          {item.title}
                        </h2>
                        {isDhikrActive && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--gold)]">
                            <AudioWaveBars active size="xs" tone="gold" />
                            <span>Pelafalan Arab</span>
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--gold)]">
                        {item.source} · Dibaca {item.targetCount}x
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <SpeakButton
                        item={{
                          id: `dhikr-${item.id}`,
                          label: item.title,
                          arabicText: item.arabic,
                          ...(item.id === "pagi-1" || item.id === "petang-1"
                            ? {
                                directAudioUrl: getQariAyahAudioUrl(
                                  qariId,
                                  2,
                                  255
                                ),
                              }
                            : item.surahNomor
                            ? {
                                directAudioUrl:
                                  surahCache[item.surahNomor]?.audioFull?.[
                                    qariId
                                  ] ||
                                  getQariFullAudioUrl(qariId, item.surahNomor),
                              }
                            : {}),
                        }}
                      />

                      {count > 0 && (
                        <button
                          type="button"
                          onClick={() => handleResetItem(item.id)}
                          aria-label={`Reset hitungan ${item.title}`}
                          className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="font-arabic mt-4 text-right text-2xl leading-loose text-[var(--text)]">
                    <SyncedText
                      text={item.arabic}
                      progress={speechProgress}
                      active={isDhikrActive}
                      isArabic
                    />
                  </p>

                  <p className="mt-3 text-xs italic leading-relaxed text-[var(--accent)] sm:text-sm">
                    <SyncedText
                      text={item.latin}
                      progress={speechProgress}
                      active={isDhikrActive}
                    />
                  </p>

                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                    {item.translation}
                  </p>

                  {item.benefit && (
                    <p className="mt-3 rounded-xl bg-[var(--surface-muted)] px-3 py-2 text-xs text-[var(--text)]">
                      Keutamaan: {item.benefit}
                    </p>
                  )}

                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleTap(item.id, item.targetCount)}
                      disabled={done}
                      className={`tabular-nums inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                        done
                          ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                          : "border border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]"
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>
                        {done
                          ? `Selesai (${item.targetCount}/${item.targetCount})`
                          : `Hitung: ${count} / ${item.targetCount}`}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

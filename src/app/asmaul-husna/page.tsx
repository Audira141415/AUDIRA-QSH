"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  Play,
  Search,
  Sparkles,
  Square,
} from "lucide-react";
import { SpeakButton } from "@/components/SpeakButton";
import { AudioWaveBars, SyncedText } from "@/components/RecitationVisuals";
import { ASMAUL_HUSNA } from "@/data/asmaul-husna";
import { copyTextSafe } from "@/lib/native-bridge";
import { useSpeechStore } from "@/stores/speechStore";

export default function AsmaulHusnaPage() {
  const [query, setQuery] = useState("");
  const [copiedNum, setCopiedNum] = useState<number | null>(null);
  const [todayIdx, setTodayIdx] = useState(0);
  const { activeId, isPlaying, segmentProgress, speakQueue, stop } =
    useSpeechStore();

  useEffect(() => {
    const epochDay = Math.floor(Date.now() / 86_400_000);
    setTodayIdx(epochDay % ASMAUL_HUSNA.length);
  }, []);

  const featured = ASMAUL_HUSNA[todayIdx];

  const isPlayingQueue =
    isPlaying && Boolean(activeId?.startsWith("asmaul-"));

  useEffect(() => {
    if (activeId?.startsWith("asmaul-") && isPlaying) {
      document
        .getElementById(activeId)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeId, isPlaying]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ASMAUL_HUSNA;
    return ASMAUL_HUSNA.filter(
      (item) =>
        item.latin.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        String(item.number) === q
    );
  }, [query]);

  const handleCopy = async (
    num: number,
    arab: string,
    latin: string,
    meaning: string
  ) => {
    const ok = await copyTextSafe(`${arab} — ${latin} (${meaning})`);
    if (ok) {
      setCopiedNum(num);
      setTimeout(() => setCopiedNum(null), 1600);
    }
  };

  const handlePlayAll = () => {
    if (isPlayingQueue) {
      stop();
      return;
    }
    if (filtered.length === 0) return;
    speakQueue(
      filtered.map((item) => ({
        id: `asmaul-${item.number}`,
        label: `#${item.number} ${item.latin} — ${item.meaning}`,
        arabicText: item.arab,
      }))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/dzikir"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Dzikir &amp; Doa</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={filtered.length === 0 && !isPlayingQueue}
            onClick={handlePlayAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-foreground)] transition hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            {isPlayingQueue ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>Hentikan</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>Putar Semua ({filtered.length} nama)</span>
              </>
            )}
          </button>
        </div>
      </div>

      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Asmaul Husna
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Mengenal, mendengarkan pelafalan, dan merenungi 99 nama Allah yang indah.
        </p>
      </header>

      {/* Sorotan Hari Ini */}
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--accent)] p-5 text-[var(--accent-foreground)] shadow-md sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Renungan Nama Hari Ini (#{featured.number})</span>
          </span>
          <SpeakButton
            item={{
              id: `featured-asmaul-${featured.number}`,
              label: `${featured.latin} (${featured.meaning})`,
              arabicText: featured.arab,
            }}
            label="Dengar Lafaz"
            className="border-[var(--accent-foreground)]/25 bg-[var(--accent-foreground)]/15 text-[var(--accent-foreground)] hover:border-[var(--accent-foreground)] hover:bg-[var(--accent-foreground)]/25 hover:text-[var(--accent-foreground)]"
          />
        </div>
        <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-2xl font-bold">{featured.latin}</p>
            <p className="mt-0.5 text-sm opacity-90">{featured.meaning}</p>
          </div>
          <p className="font-arabic text-4xl font-bold sm:text-5xl">
            {featured.arab}
          </p>
        </div>
      </section>

      {/* Pencarian */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama, nomor (1–99), atau arti..."
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] py-3 pl-10 pr-4 text-sm focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      {/* Grid 99 Nama */}
      {filtered.length === 0 ? (
        <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
          Tidak ditemukan Asmaul Husna yang cocok dengan pencarian Anda.
        </div>
      ) : (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => {
          const cardId = `asmaul-${item.number}`;
          const isCurrent = activeId === cardId && isPlaying;
          return (
            <article
              key={item.number}
              id={cardId}
              className={`surface-card relative flex flex-col justify-between overflow-hidden rounded-2xl p-4 transition-all duration-300 hover:border-[var(--accent)] ${
                isCurrent
                  ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/25 animate-active-aura"
                  : ""
              }`}
            >
              {isCurrent && (
                <div className="absolute inset-x-0 top-0 h-1 bg-[var(--accent-soft)]">
                  <div
                    className="h-full bg-[var(--accent)] transition-[width] duration-150 ease-linear"
                    style={{
                      width: `${Math.round(segmentProgress * 100)}%`,
                    }}
                  />
                </div>
              )}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="tabular-nums flex h-7 min-w-7 items-center justify-center rounded-lg bg-[var(--accent-soft)] px-2 text-xs font-bold text-[var(--accent)]">
                    {item.number}
                  </span>
                  {isCurrent && (
                    <AudioWaveBars active size="xs" tone="accent" />
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <SpeakButton
                    compact
                    item={{
                      id: cardId,
                      label: `#${item.number} ${item.latin}`,
                      arabicText: item.arab,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(item.number, item.arab, item.latin, item.meaning)
                    }
                    aria-label={`Salin ${item.latin}`}
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                  >
                    {copiedNum === item.number ? (
                      <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <p className="font-arabic my-3 text-center text-3xl font-bold text-[var(--text)]">
                <SyncedText
                  text={item.arab}
                  progress={segmentProgress}
                  active={isCurrent}
                  isArabic
                />
              </p>

              <div className="text-center">
                <p className="text-sm font-bold text-[var(--accent)]">
                  {item.latin}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {item.meaning}
                </p>
              </div>
            </article>
          );
        })}
      </div>
      )}
    </div>
  );
}

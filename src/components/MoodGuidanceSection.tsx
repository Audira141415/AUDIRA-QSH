"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, HandHeart, HeartHandshake } from "lucide-react";
import { MOOD_GUIDANCES, type MoodGuidanceItem } from "@/data/mood-guidance";
import { SpeakButton } from "@/components/SpeakButton";
import { useSettingsStore } from "@/stores/settingsStore";
import { getQariAyahAudioUrl } from "@/types/quran";

export function MoodGuidanceSection() {
  const [selectedId, setSelectedId] =
    useState<MoodGuidanceItem["id"]>("gelisah");
  const qariId = useSettingsStore((s) => s.qariId);

  const current =
    MOOD_GUIDANCES.find((m) => m.id === selectedId) ?? MOOD_GUIDANCES[0];

  return (
    <section className="space-y-3.5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
            <HeartHandshake className="h-3.5 w-3.5" />
            Pendamping Kondisi Hati
          </span>
          <h2 className="mt-0.5 text-lg font-bold tracking-tight text-[var(--text)]">
            Ayat &amp; Doa Sesuai Suasana Hati
          </h2>
        </div>
        <p className="text-xs text-[var(--text-muted)]">{current.tagline}</p>
      </div>

      {/* Mood Pills */}
      <div
        role="tablist"
        aria-label="Pilih kondisi hati"
        className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5"
      >
        {MOOD_GUIDANCES.map((mood) => {
          const active = mood.id === selectedId;
          return (
            <button
              key={mood.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedId(mood.id)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
              }`}
            >
              {mood.label}
            </button>
          );
        })}
      </div>

      {/* Paired Ayah + Doa Cards */}
      <div className="grid gap-3 md:grid-cols-2">
        {/* Ayat Penguat */}
        <article className="surface-card flex flex-col justify-between rounded-2xl p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                <BookOpen className="h-3 w-3" />
                QS. {current.ayah.surahName}: {current.ayah.ayat}
              </span>
              <SpeakButton
                item={{
                  id: `mood-ayah-${current.id}`,
                  label: `QS. ${current.ayah.surahName}: ${current.ayah.ayat}`,
                  arabicText: current.ayah.arab,
                  directAudioUrl: getQariAyahAudioUrl(
                    qariId,
                    current.ayah.surah,
                    current.ayah.ayat
                  ),
                }}
              />
            </div>

            <p className="font-arabic mt-4 text-right text-2xl leading-loose text-[var(--text)]">
              {current.ayah.arab}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
              &ldquo;{current.ayah.arti}&rdquo;
            </p>
          </div>

          <div className="mt-4 flex justify-end border-t border-[var(--border)]/60 pt-3">
            <Link
              href={`/quran/${current.ayah.surah}#ayat-${current.ayah.ayat}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              <span>Baca Ayat &amp; Tafsir Lengkap</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </article>

        {/* Doa Pendamping */}
        <article className="surface-card flex flex-col justify-between rounded-2xl p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--gold-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--gold)]">
                <HandHeart className="h-3 w-3" />
                {current.doa.title}
              </span>
              <SpeakButton
                item={{
                  id: `mood-doa-${current.id}`,
                  label: current.doa.title,
                  arabicText: current.doa.arab,
                }}
              />
            </div>

            <p className="font-arabic mt-4 text-right text-2xl leading-loose text-[var(--text)]">
              {current.doa.arab}
            </p>
            <p className="mt-2 text-xs italic leading-relaxed text-[var(--accent)]">
              {current.doa.latin}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
              &ldquo;{current.doa.arti}&rdquo;
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[var(--border)]/60 pt-3 text-xs">
            <span className="text-[var(--text-muted)]">
              Sumber: {current.doa.source}
            </span>
            <Link
              href="/dzikir?tab=doa"
              className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
            >
              <span>227 Doa Lainnya</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </article>
      </div>

      <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
        Refleksi spiritual ini bukan layanan medis atau konseling psikologis. Bila mengalami krisis kesehatan jiwa, hubungi tenaga profesional atau layanan darurat 119.{" "}
        <Link href="/penafian" className="font-semibold text-[var(--accent)] hover:underline">
          Baca Penafian
        </Link>
      </p>
    </section>
  );
}

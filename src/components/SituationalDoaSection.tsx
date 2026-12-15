"use client";

import { useState, type ComponentType } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Check,
  CloudRain,
  Compass,
  Copy,
  HeartPulse,
  Home,
  Moon,
  Plane,
  Users,
  Utensils,
} from "lucide-react";
import {
  ALL_SITUATIONAL_DOAS,
  SITUATIONAL_DOA_CATEGORIES,
  type SituationalCategoryId,
} from "@/data/situational-doa";
import { SpeakButton } from "@/components/SpeakButton";
import { copyTextSafe } from "@/lib/native-bridge";

const CATEGORY_ICONS: Record<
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

export function SituationalDoaSection() {
  const [selectedId, setSelectedId] =
    useState<SituationalCategoryId>("perjalanan");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const current =
    SITUATIONAL_DOA_CATEGORIES.find((cat) => cat.id === selectedId) ??
    SITUATIONAL_DOA_CATEGORIES[0];

  const featuredItems = current.items.filter((i) => i.featured);
  const previewItems =
    featuredItems.length > 0 ? featuredItems : current.items.slice(0, 2);

  const handleCopy = async (itemId: string, title: string, arabic: string, latin: string, translation: string) => {
    const ok = await copyTextSafe(
      `${title}\n${arabic}\n${latin}\n"${translation}"`
    );
    if (ok) {
      setCopiedId(itemId);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  return (
    <section className="space-y-3.5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              <Compass className="h-3.5 w-3.5" />
              Rekomendasi Doa Aktivitas
            </span>
            <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
              100% Offline
            </span>
          </div>
          <h2 className="mt-0.5 text-lg font-bold tracking-tight text-[var(--text)]">
            Doa Perjalanan &amp; Aktivitas Harian
          </h2>
          <p className="text-xs text-[var(--text-muted)]">{current.subtitle}</p>
        </div>

        <Link
          href="/dzikir?tab=pilihan"
          className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
        >
          <span>Semua {ALL_SITUATIONAL_DOAS.length} Doa Pilihan</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Category Pills */}
      <div
        role="tablist"
        aria-label="Pilih kategori doa aktivitas"
        className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5"
      >
        {SITUATIONAL_DOA_CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.id];
          const active = cat.id === selectedId;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedId(cat.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{cat.shortTitle}</span>
            </button>
          );
        })}
      </div>

      {/* Preview Cards (2 featured items) */}
      <div className="grid gap-3 md:grid-cols-2">
        {previewItems.map((doa) => (
          <article
            key={doa.id}
            className="surface-card flex flex-col justify-between rounded-2xl p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      current.accent === "gold"
                        ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                        : "bg-[var(--accent-soft)] text-[var(--accent)]"
                    }`}
                  >
                    {current.shortTitle}
                  </span>
                  <h3 className="mt-1.5 text-sm font-bold text-[var(--text)] sm:text-base">
                    {doa.title}
                  </h3>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <SpeakButton
                    compact
                    item={{
                      id: `home-sit-${doa.id}`,
                      label: doa.title,
                      arabicText: doa.arabic,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        doa.id,
                        doa.title,
                        doa.arabic,
                        doa.latin,
                        doa.translation
                      )
                    }
                    aria-label={`Salin ${doa.title}`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] transition hover:bg-[var(--surface-muted)]"
                  >
                    {copiedId === doa.id ? (
                      <Check className="h-4 w-4 text-[var(--accent)]" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <p className="font-arabic mt-4 text-right text-2xl leading-loose text-[var(--text)]">
                {doa.arabic}
              </p>
              <p className="mt-2 text-xs italic leading-relaxed text-[var(--accent)]">
                {doa.latin}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                &ldquo;{doa.translation}&rdquo;
              </p>
            </div>

            <div className="mt-4 space-y-2 border-t border-[var(--border)]/60 pt-3 text-xs">
              <p className="rounded-xl bg-[var(--surface-muted)] px-3 py-2 text-[11px] leading-relaxed text-[var(--text)]">
                <span className="font-semibold text-[var(--gold)]">
                  Adab / Kapan dibaca:
                </span>{" "}
                {doa.kapanDibaca}
              </p>
              <div className="flex items-center justify-between gap-2 text-[var(--text-muted)]">
                <span>Sumber: {doa.source}</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Category Footer CTA */}
      <div className="flex justify-end">
        <Link
          href={`/dzikir?tab=pilihan&situasi=${current.id}`}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--accent)] transition hover:opacity-90"
        >
          <span>
            Lihat semua {current.items.length} doa {current.title}
          </span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}

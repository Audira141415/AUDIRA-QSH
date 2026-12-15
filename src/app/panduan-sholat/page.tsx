"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Droplets,
  ListChecks,
  Play,
  Search,
  Sparkles,
  Square,
} from "lucide-react";
import { SpeakButton } from "@/components/SpeakButton";
import { AudioWaveBars, SyncedText } from "@/components/RecitationVisuals";
import { copyTextSafe } from "@/lib/native-bridge";
import { getSurahDetail } from "@/lib/quran-api";
import { useSettingsStore } from "@/stores/settingsStore";
import { useSpeechStore } from "@/stores/speechStore";
import { getQariFullAudioUrl } from "@/types/quran";
import {
  PRAYER_STEPS,
  SYARAT_SAH_SHOLAT,
  TAYAMUM_STEPS,
  WUDHU_AFTER_PRAYER,
  WUDHU_STEPS,
} from "@/data/prayer-steps";
import {
  PRAYER_GUIDE_CATEGORIES,
  PRAYER_TYPES,
  type PrayerGuideCategory,
} from "@/data/prayer-types";

type MainTab = "jenis" | "gerakan" | "bersuci";

export default function PanduanSholatPage() {
  const [tab, setTab] = useState<MainTab>("jenis");
  const [category, setCategory] = useState<"all" | PrayerGuideCategory>("all");
  const [query, setQuery] = useState("");
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    subuh: true,
    jumat: true,
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [alFatihahTranslation, setAlFatihahTranslation] = useState<
    string | null
  >(null);
  const qariId = useSettingsStore((s) => s.qariId);
  const { activeId, isPlaying, segmentProgress, speakQueue, stop } =
    useSpeechStore();

  useEffect(() => {
    let active = true;
    getSurahDetail(1)
      .then((surah) => {
        if (active && surah?.ayat?.length) {
          setAlFatihahTranslation(
            surah.ayat.map((a) => a.teksIndonesia).join(" ")
          );
        }
      })
      .catch(() => {
        // Pertahankan terjemahan fallback bawaan jika offline
      });
    return () => {
      active = false;
    };
  }, []);

  const isPlayingStepsQueue =
    isPlaying && Boolean(activeId?.startsWith("step-"));

  useEffect(() => {
    if (tab === "gerakan" && activeId?.startsWith("step-") && isPlaying) {
      document
        .getElementById(activeId)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [tab, activeId, isPlaying]);

  const filteredPrayers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRAYER_TYPES.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.timing.toLowerCase().includes(q) ||
        item.law.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const filteredSteps = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRAYER_STEPS;
    return PRAYER_STEPS.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.posture.toLowerCase().includes(q) ||
        s.translation.toLowerCase().includes(q)
    );
  }, [query]);

  const handleCopy = async (key: string, text: string) => {
    const ok = await copyTextSafe(text);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    }
  };

  const toggleCard = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/sholat"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Jadwal Sholat</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[var(--text-muted)]">
            {PRAYER_TYPES.length} Panduan Sholat
          </span>
        </div>
      </div>

      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Tata Cara Sholat Lengkap
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Panduan lengkap sholat wajib, Jumat, berjamaah, sunnah harian &amp; khusus, jamak/qashar, jenazah, hingga gerakan &amp; bersuci.
        </p>
      </header>

      {/* Search (hidden on bersuci tab where static guides are shown) */}
      {tab !== "bersuci" && (
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari tata cara sholat (contoh: jumat, tahajud, dhuha, jenazah, jamak, ruku)..."
            className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] py-3 pl-10 pr-4 text-sm focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      )}

      {/* Main Tabs */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-[var(--border)] pb-3">
        <button
          type="button"
          onClick={() => setTab("jenis")}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
            tab === "jenis"
              ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
              : "bg-[var(--surface)] text-[var(--text-muted)]"
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <span>Jenis Sholat ({PRAYER_TYPES.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("gerakan")}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
            tab === "gerakan"
              ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
              : "bg-[var(--surface)] text-[var(--text-muted)]"
          }`}
        >
          <ListChecks className="h-4 w-4" />
          <span>Gerakan &amp; Bacaan ({PRAYER_STEPS.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("bersuci")}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
            tab === "bersuci"
              ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
              : "bg-[var(--surface)] text-[var(--text-muted)]"
          }`}
        >
          <Droplets className="h-4 w-4" />
          <span>Wudhu &amp; Syarat</span>
        </button>
      </div>

      {tab === "jenis" ? (
        <div className="space-y-4">
          {/* Category Chips */}
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {PRAYER_GUIDE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  category === cat.id
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]"
                }`}
              >
                {cat.id === "all"
                  ? `Semua (${PRAYER_TYPES.length})`
                  : cat.label}
              </button>
            ))}
          </div>

          {filteredPrayers.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
              Tidak ditemukan panduan sholat untuk pencarian tersebut.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPrayers.map((item) => {
                const isOpen = Boolean(openIds[item.id]);
                return (
                  <article
                    key={item.id}
                    className="surface-card overflow-hidden rounded-2xl"
                  >
                    <button
                      type="button"
                      onClick={() => toggleCard(item.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-start justify-between gap-3 p-4 text-left transition hover:bg-[var(--surface-muted)]/40 sm:p-5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)]">
                            {item.law}
                          </span>
                          <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--gold)]">
                            {item.rakaat}
                          </span>
                        </div>
                        <h2 className="mt-2 text-base font-bold text-[var(--text)] sm:text-lg">
                          {item.title}
                        </h2>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                          {item.summary}
                        </p>
                      </div>

                      <span className="mt-1 shrink-0 rounded-xl bg-[var(--surface-muted)] p-2 text-[var(--text-muted)]">
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="space-y-4 border-t border-[var(--border)] bg-[var(--bg)]/50 p-4 sm:p-5">
                        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs">
                          <span className="font-bold text-[var(--accent)]">
                            Waktu Pelaksanaan:{" "}
                          </span>
                          <span className="text-[var(--text-muted)]">
                            {item.timing}
                          </span>
                        </div>

                        {/* Niat Box */}
                        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
                              Lafaz Niat / Ketentuan Niat
                            </span>
                            <div className="flex items-center gap-1.5">
                              <SpeakButton
                                item={{
                                  id: `niat-${item.id}`,
                                  label: `Niat ${item.title}`,
                                  arabicText:
                                    item.niat.speechArabic || item.niat.arabic,
                                }}
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopy(
                                    `niat-${item.id}`,
                                    `${item.niat.arabic}\n${item.niat.latin}\n"${item.niat.translation}"`
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                              >
                              {copiedKey === `niat-${item.id}` ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                                  <span>Tersalin</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" />
                                  <span>Salin</span>
                                </>
                              )}
                              </button>
                            </div>
                          </div>
                          <p className="font-arabic mt-3 text-right text-2xl leading-loose text-[var(--text)]">
                            {item.niat.arabic}
                          </p>
                          <p className="mt-2 text-xs italic text-[var(--accent)]">
                            {item.niat.latin}
                          </p>
                          <p className="mt-1 text-xs text-[var(--text-muted)]">
                            &ldquo;{item.niat.translation}&rdquo;
                          </p>
                        </div>

                        {/* Ordered Steps */}
                        <div>
                          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            Tata Cara Pelaksanaan
                          </p>
                          <ol className="space-y-2">
                            {item.steps.map((stepText, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text)] sm:text-sm"
                              >
                                <span className="tabular-nums mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[11px] font-bold text-[var(--accent)]">
                                  {idx + 1}
                                </span>
                                <span>{stepText}</span>
                              </li>
                            ))}
                          </ol>
                        </div>

                        {/* Extra Prayer / Doa Khusus */}
                        {item.extraPrayer && (
                          <div className="rounded-2xl border border-[var(--gold)]/40 bg-[var(--gold-soft)]/50 p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[var(--gold)]">
                                {item.extraPrayer.title}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <SpeakButton
                                  item={{
                                    id: `extra-${item.id}`,
                                    label: item.extraPrayer.title,
                                    arabicText: item.extraPrayer.arabic,
                                  }}
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopy(
                                      `extra-${item.id}`,
                                      `${item.extraPrayer!.arabic}\n${item.extraPrayer!.latin}\n"${item.extraPrayer!.translation}"`
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[var(--text-muted)] hover:bg-[var(--surface)]"
                                >
                                  {copiedKey === `extra-${item.id}` ? (
                                    <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                                  ) : (
                                    <Copy className="h-3.5 w-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>
                            <p className="font-arabic mt-3 text-right text-2xl leading-loose text-[var(--text)]">
                              {item.extraPrayer.arabic}
                            </p>
                            <p className="mt-2 text-xs italic text-[var(--accent)]">
                              {item.extraPrayer.latin}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                              {item.extraPrayer.translation}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : tab === "gerakan" ? (
        <div className="space-y-4">
          <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Putar pelafalan seluruh bacaan sholat secara berurutan ({filteredSteps.length} bacaan).
            </span>
            <button
              type="button"
              disabled={filteredSteps.length === 0 && !isPlayingStepsQueue}
              onClick={() => {
                if (isPlayingStepsQueue) {
                  stop();
                } else {
                  if (filteredSteps.length === 0) return;
                  speakQueue(
                    filteredSteps.map((s) => ({
                      id: `step-${s.step}`,
                      label: `Langkah ${s.step}: ${s.title}`,
                      arabicText: s.arabic,
                      ...(s.step === 4
                        ? { directAudioUrl: getQariFullAudioUrl(qariId, 1) }
                        : {}),
                    }))
                  );
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-foreground)] disabled:opacity-50"
            >
              {isPlayingStepsQueue ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>Hentikan</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>Putar Semua Bacaan</span>
                </>
              )}
            </button>
          </div>

          {filteredSteps.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
              Tidak ditemukan gerakan atau bacaan sholat untuk pencarian tersebut.
            </div>
          ) : (
            filteredSteps.map((step) => {
            const isStepActive = activeId === `step-${step.step}` && isPlaying;
            return (
              <article
                key={step.step}
                id={`step-${step.step}`}
                className={`surface-card relative overflow-hidden rounded-2xl p-5 transition-all duration-300 ${
                  isStepActive
                    ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/25 animate-active-aura"
                    : ""
                }`}
              >
                {isStepActive && (
                  <div className="absolute inset-x-0 top-0 h-1 bg-[var(--accent-soft)]">
                    <div
                      className="h-full bg-[var(--accent)] transition-[width] duration-150 ease-linear"
                      style={{
                        width: `${Math.round(segmentProgress * 100)}%`,
                      }}
                    />
                  </div>
                )}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="tabular-nums flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-sm font-bold text-[var(--accent-foreground)]">
                      {step.step}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-[var(--text)]">
                          {step.title}
                        </h2>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            step.status === "Rukun"
                              ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                              : "bg-[var(--gold-soft)] text-[var(--gold)]"
                          }`}
                        >
                          {step.status}
                        </span>
                        {isStepActive && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                            <AudioWaveBars active size="xs" tone="accent" />
                            <span>Pelafalan Arab</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <SpeakButton
                      item={{
                        id: `step-${step.step}`,
                        label: `Langkah ${step.step}: ${step.title}`,
                        arabicText: step.arabic,
                        ...(step.step === 4
                          ? { directAudioUrl: getQariFullAudioUrl(qariId, 1) }
                          : {}),
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          `step-${step.step}`,
                          `${step.title}\n${step.arabic}\n${step.latin}\n"${step.translation}"`
                        )
                      }
                      aria-label={`Salin bacaan ${step.title}`}
                      className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                    >
                      {copiedKey === `step-${step.step}` ? (
                        <Check className="h-4 w-4 text-[var(--accent)]" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

              <p className="mt-3 rounded-xl bg-[var(--surface-muted)]/70 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text)] sm:text-sm">
                <strong>Gerakan:</strong> {step.posture}
              </p>

              <p className="font-arabic mt-4 text-right text-2xl leading-loose text-[var(--text)]">
                <SyncedText
                  text={step.arabic}
                  progress={segmentProgress}
                  active={isStepActive}
                  isArabic
                />
              </p>

              <p className="mt-2 text-xs italic leading-relaxed text-[var(--accent)] sm:text-sm">
                <SyncedText
                  text={step.latin}
                  progress={segmentProgress}
                  active={isStepActive}
                />
              </p>

              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                &ldquo;
                {step.step === 4 && alFatihahTranslation
                  ? alFatihahTranslation
                  : step.translation}
                &rdquo;
              </p>

              {(step.tip || step.quranLink) && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)]/60 pt-3">
                  {step.tip && (
                    <p className="text-xs text-[var(--text-muted)]">{step.tip}</p>
                  )}
                  {step.quranLink && (
                    <Link
                      href={step.quranLink}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)]"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Buka Surah Al-Fatihah Lengkap</span>
                    </Link>
                  )}
                </div>
              )}
            </article>
          );
          })
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Syarat Sah Sholat */}
          <section className="surface-card rounded-2xl p-5">
            <h2 className="text-base font-bold text-[var(--text)]">
              6 Syarat Sah Sholat
            </h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {SYARAT_SAH_SHOLAT.map((syarat, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-xs leading-relaxed sm:text-sm"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <span>{syarat}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Tata Cara Wudhu */}
          <section className="surface-card space-y-4 rounded-2xl p-5">
            <div>
              <h2 className="text-base font-bold text-[var(--text)]">
                Tata Cara Wudhu (9 Langkah)
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Urutan bersuci dari hadats kecil sebelum melaksanakan sholat.
              </p>
            </div>

            <ol className="space-y-2">
              {WUDHU_STEPS.map((text, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-xs leading-relaxed sm:text-sm"
                >
                  <span className="tabular-nums flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[11px] font-bold text-[var(--accent)]">
                    {idx + 1}
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ol>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
                  Doa Setelah Wudhu
                </span>
                <div className="flex items-center gap-2">
                  <SpeakButton
                    item={{
                      id: "wudhu-doa",
                      label: "Doa Setelah Wudhu",
                      arabicText: WUDHU_AFTER_PRAYER.arabic,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        "wudhu-doa",
                        `${WUDHU_AFTER_PRAYER.arabic}\n${WUDHU_AFTER_PRAYER.latin}\n"${WUDHU_AFTER_PRAYER.translation}"`
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
                  >
                    {copiedKey === "wudhu-doa" ? (
                      <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>Salin</span>
                  </button>
                </div>
              </div>
              <p className="font-arabic mt-3 text-right text-2xl leading-loose">
                {WUDHU_AFTER_PRAYER.arabic}
              </p>
              <p className="mt-2 text-xs italic text-[var(--accent)]">
                {WUDHU_AFTER_PRAYER.latin}
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                {WUDHU_AFTER_PRAYER.translation}
              </p>
            </div>
          </section>

          {/* Tayamum */}
          <section className="surface-card space-y-3 rounded-2xl p-5">
            <div>
              <h2 className="text-base font-bold text-[var(--text)]">
                Tata Cara Tayamum (Pengganti Wudhu)
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Digunakan saat tidak menemukan air atau memiliki udzur medis tidak boleh terkena air.
              </p>
            </div>
            <ol className="space-y-2">
              {TAYAMUM_STEPS.map((text, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-xs leading-relaxed sm:text-sm"
                >
                  <span className="tabular-nums flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--gold-soft)] text-[11px] font-bold text-[var(--gold)]">
                    {idx + 1}
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}
    </div>
  );
}

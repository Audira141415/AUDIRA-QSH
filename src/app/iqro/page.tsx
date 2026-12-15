"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  GraduationCap,
  HelpCircle,
  Lock,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import { AudioWaveBars, SyncedText } from "@/components/RecitationVisuals";
import { SpeakButton } from "@/components/SpeakButton";
import {
  CelebrationBurst,
  HijaiyahWritingBoard,
  LetterJoinAnimator,
  MadMetronomeWidget,
  MakhrajDiagramCard,
} from "@/features/iqro/IqroAnimations";
import {
  ALL_IQRO_LESSONS,
  HARAKAT_SIGNS,
  HIJAIYAH_LETTERS,
  IQRO_VOLUMES,
  WAQAF_MARKS,
  type HijaiyahLetter,
  type MakhrajGroup,
} from "@/data/iqro-data";
import { db, recordReadingActivity } from "@/lib/db";
import { isIqroVolumeFree } from "@/lib/entitlements";
import { triggerHaptic } from "@/lib/native-bridge";
import { useHydrated } from "@/lib/use-hydrated";
import { isProActive, useAuthStore } from "@/stores/authStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { useSpeechStore } from "@/stores/speechStore";

type MainTab = "iqro" | "hijaiyah" | "harakat" | "kuis";
type QuizMode = "letter" | "harakat" | "form";

interface QuizQuestion {
  promptLabel: string;
  arabicPrompt: string;
  speechText: string;
  options: Array<{ id: string; label: string; sub?: string }>;
  correctId: string;
  explanation: string;
}

const MAKHRAJ_FILTERS: Array<"all" | MakhrajGroup> = [
  "all",
  "Al-Jauf (Rongga Mulut)",
  "Al-Halq (Tenggorokan)",
  "Al-Lisan (Lidah)",
  "Asy-Syafatan (Dua Bibir)",
];

const SIMULATOR_LETTERS = HIJAIYAH_LETTERS.filter(
  (l) => l.id !== "alif" && l.id !== "lam-alif" && l.id !== "hamzah"
);

function pickRandomDistinct<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function buildQuizQuestion(mode: QuizMode): QuizQuestion {
  if (mode === "letter") {
    const picked = pickRandomDistinct(HIJAIYAH_LETTERS, 4);
    const target = picked[0];
    const shuffled = pickRandomDistinct(picked, 4);
    return {
      promptLabel: "Huruf Hijaiyah apakah ini?",
      arabicPrompt: target.letter,
      speechText: target.speechText,
      options: shuffled.map((item) => ({
        id: item.id,
        label: item.name,
        sub: item.makhrajGroup,
      })),
      correctId: target.id,
      explanation: `Huruf ${target.letter} adalah ${target.name} (${target.arabicName}). ${target.makhrajTip}`,
    };
  }

  if (mode === "harakat") {
    const pool = HIJAIYAH_LETTERS.filter(
      (l) => l.id !== "lam-alif" && l.id !== "alif"
    );
    const picked = pickRandomDistinct(pool, 4);
    const target = picked[0];
    const vowels = [
      { key: "fathah" as const, title: "Fathah (a)" },
      { key: "kasrah" as const, title: "Kasrah (i)" },
      { key: "dhammah" as const, title: "Dhammah (u)" },
    ];
    const chosenVowel = vowels[Math.floor(Math.random() * vowels.length)];
    const targetData = target[chosenVowel.key];

    const distractorSet = new Map<string, { id: string; label: string; sub?: string }>();
    distractorSet.set(targetData.latin, {
      id: targetData.latin,
      label: targetData.latin,
      sub: `${target.name} · ${chosenVowel.title}`,
    });

    for (const v of vowels) {
      if (v.key !== chosenVowel.key) {
        const alt = target[v.key];
        distractorSet.set(alt.latin, {
          id: alt.latin,
          label: alt.latin,
          sub: `${target.name} · ${v.title}`,
        });
      }
    }
    for (const other of picked.slice(1)) {
      if (distractorSet.size >= 4) break;
      const alt = other[chosenVowel.key];
      if (!distractorSet.has(alt.latin)) {
        distractorSet.set(alt.latin, {
          id: alt.latin,
          label: alt.latin,
          sub: `${other.name} · ${chosenVowel.title}`,
        });
      }
    }

    const options = pickRandomDistinct(Array.from(distractorSet.values()), 4);
    return {
      promptLabel: "Bagaimana cara membaca huruf berharakat ini?",
      arabicPrompt: targetData.arabic,
      speechText: targetData.arabic,
      options,
      correctId: targetData.latin,
      explanation: `${targetData.arabic} adalah huruf ${target.name} berharakat ${chosenVowel.title}, dibaca "${targetData.latin}".`,
    };
  }

  const connectable = HIJAIYAH_LETTERS.filter(
    (l) => l.id !== "hamzah" && l.id !== "lam-alif"
  );
  const picked = pickRandomDistinct(connectable, 4);
  const target = picked[0];
  const positions = [
    { key: "initial" as const, label: "Awal Kata" },
    { key: "medial" as const, label: "Tengah Kata" },
    { key: "final" as const, label: "Akhir Kata" },
  ];
  const pos = positions[Math.floor(Math.random() * positions.length)];
  const shuffled = pickRandomDistinct(picked, 4);
  return {
    promptLabel: `Huruf apakah bentuk sambung (${pos.label}) ini?`,
    arabicPrompt: target.forms[pos.key],
    speechText: target.speechText,
    options: shuffled.map((item) => ({
      id: item.id,
      label: `${item.name} (${item.letter})`,
    })),
    correctId: target.id,
    explanation: `Bentuk ${target.forms[pos.key]} merupakan huruf ${target.name} (${target.letter}) pada posisi ${pos.label.toLowerCase()}.`,
  };
}

export default function IqroPage() {
  const hydrated = useHydrated();
  const subscription = useAuthStore((s) => s.subscription);
  const openPaywall = useAuthStore((s) => s.openPaywall);
  const activeIsPro = hydrated && isProActive(subscription);
  const arabicFontFamily = useSettingsStore((s) => s.arabicFontFamily);
  const {
    activeId: speechActiveId,
    isPlaying: speechIsPlaying,
    segmentProgress: speechProgress,
    speakItem,
    speakQueue,
    stop: stopSpeech,
  } = useSpeechStore();

  const arabicClass =
    arabicFontFamily === "amiri" ? "font-arabic-amiri" : "font-arabic";

  const [tab, setTab] = useState<MainTab>("iqro");

  // Iqro 1-6 state
  const [selectedVolume, setSelectedVolume] = useState(1);
  const [selectedLessonId, setSelectedLessonId] = useState("iqro-1-1");
  const [showLessonLatin, setShowLessonLatin] = useState(true);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});

  // Hijaiyah state
  const [letterQuery, setLetterQuery] = useState("");
  const [makhrajFilter, setMakhrajFilter] = useState<"all" | MakhrajGroup>("all");
  const [selectedLetter, setSelectedLetter] = useState<HijaiyahLetter>(
    HIJAIYAH_LETTERS[0]
  );

  // Harakat simulator state
  const [simLetter, setSimLetter] = useState<HijaiyahLetter>(
    SIMULATOR_LETTERS[0]
  );

  // Quiz state
  const [quizMode, setQuizMode] = useState<QuizMode>("letter");
  const [quizQuestion, setQuizQuestion] = useState<QuizQuestion | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizTotal, setQuizTotal] = useState(0);
  const [quizStreak, setQuizStreak] = useState(0);
  const [lessonBurstKey, setLessonBurstKey] = useState(0);
  const [quizBurstKey, setQuizBurstKey] = useState(0);

  // Load saved Iqro progress
  useEffect(() => {
    db.iqroProgress
      .toArray()
      .then((rows) => {
        const map: Record<string, boolean> = {};
        for (const r of rows) {
          if (r.completed) map[r.id] = true;
        }
        setCompletedMap(map);
      })
      .catch(() => {});
  }, []);

  // Client-only quiz initialization (avoids hydration mismatch)
  useEffect(() => {
    setQuizQuestion(buildQuizQuestion(quizMode));
    setSelectedAnswer(null);
    setQuizBurstKey(0);
  }, [quizMode]);

  const completedTotal = useMemo(
    () =>
      ALL_IQRO_LESSONS.filter((lesson) => Boolean(completedMap[lesson.id])).length,
    [completedMap]
  );

  const nextIncompleteLesson = useMemo(
    () =>
      ALL_IQRO_LESSONS.find((lesson) => !completedMap[lesson.id]) ??
      ALL_IQRO_LESSONS[0],
    [completedMap]
  );

  const activeVolume =
    IQRO_VOLUMES.find((v) => v.volume === selectedVolume) ?? IQRO_VOLUMES[0];
  const activeLesson =
    ALL_IQRO_LESSONS.find((l) => l.id === selectedLessonId) ??
    activeVolume.lessons[0];

  const activeLessonIndex = ALL_IQRO_LESSONS.findIndex(
    (l) => l.id === activeLesson.id
  );
  const prevLesson =
    activeLessonIndex > 0 ? ALL_IQRO_LESSONS[activeLessonIndex - 1] : null;
  const nextLesson =
    activeLessonIndex >= 0 && activeLessonIndex + 1 < ALL_IQRO_LESSONS.length
      ? ALL_IQRO_LESSONS[activeLessonIndex + 1]
      : null;

  const isPlayingLessonQueue =
    speechIsPlaying &&
    Boolean(speechActiveId?.startsWith(`iqro-drill-${activeLesson.id}-`));

  const handleSelectVolume = (volNum: number) => {
    if (!isIqroVolumeFree(volNum) && !activeIsPro) {
      openPaywall("iqro_advanced");
      return;
    }
    setSelectedVolume(volNum);
    setLessonBurstKey(0);
    const vol = IQRO_VOLUMES.find((v) => v.volume === volNum);
    if (vol?.lessons[0]) {
      setSelectedLessonId(vol.lessons[0].id);
    }
  };

  const handleSelectLesson = (lessonId: string, volume: number) => {
    if (!isIqroVolumeFree(volume) && !activeIsPro) {
      openPaywall("iqro_advanced");
      return;
    }
    setSelectedVolume(volume);
    setSelectedLessonId(lessonId);
    setLessonBurstKey(0);
  };

  const handleToggleLessonComplete = async () => {
    const nextDone = !completedMap[activeLesson.id];
    setCompletedMap((prev) => ({ ...prev, [activeLesson.id]: nextDone }));
    if (nextDone) {
      setLessonBurstKey((k) => k + 1);
    }
    void triggerHaptic(nextDone ? "medium" : "light");
    try {
      await db.iqroProgress.put({
        id: activeLesson.id,
        volume: activeLesson.volume,
        completed: nextDone,
        updatedAt: Date.now(),
      });
      if (nextDone) {
        await recordReadingActivity();
      }
    } catch {
      // Ignore DB failure
    }
  };

  const handlePlayAllDrills = () => {
    if (isPlayingLessonQueue) {
      stopSpeech();
      return;
    }
    speakQueue(
      activeLesson.drills.map((d, idx) => ({
        id: `iqro-drill-${activeLesson.id}-${d.id}`,
        label: `Iqro ${activeLesson.volume} · Baris ${idx + 1}`,
        arabicText: d.arabic,
      }))
    );
  };

  const filteredLetters = useMemo(() => {
    const q = letterQuery.trim().toLowerCase();
    return HIJAIYAH_LETTERS.filter((item) => {
      if (makhrajFilter !== "all" && item.makhrajGroup !== makhrajFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.makhrajGroup.toLowerCase().includes(q) ||
        item.fathah.latin.toLowerCase().includes(q) ||
        item.letter.includes(q)
      );
    });
  }, [letterQuery, makhrajFilter]);

  const simulatorCards = useMemo(() => {
    const base = simLetter.letter;
    const latinBase = simLetter.fathah.latin.replace(/a$/, "");
    return [
      { id: "fathah", label: "Fathah (a)", arabic: `${base}\u064E`, latin: `${latinBase}a` },
      { id: "kasrah", label: "Kasrah (i)", arabic: `${base}\u0650`, latin: `${latinBase}i` },
      { id: "dhammah", label: "Dhammah (u)", arabic: `${base}\u064F`, latin: `${latinBase}u` },
      { id: "fathatain", label: "Fathatain (-an)", arabic: `${base}\u064B\u0627`, latin: `${latinBase}an` },
      { id: "kasratain", label: "Kasratain (-in)", arabic: `${base}\u064D`, latin: `${latinBase}in` },
      { id: "dhammatain", label: "Dhammatain (-un)", arabic: `${base}\u064C`, latin: `${latinBase}un` },
      { id: "sukun", label: "Sukun (mati)", arabic: `أَ${base}\u0652`, latin: `a${latinBase || base}` },
      { id: "tasydid", label: "Tasydid (ganda)", arabic: `أَ${base}\u0651\u064E`, latin: `a${latinBase}-${latinBase}a` },
      { id: "mad", label: "Mad 2 Harakat", arabic: `${base}\u064Eا · ${base}\u0650يْ · ${base}\u064Fوْ`, latin: `${latinBase}ā · ${latinBase}ī · ${latinBase}ū` },
    ];
  }, [simLetter]);

  const handleAnswerQuiz = useCallback(
    (optionId: string) => {
      if (!quizQuestion || selectedAnswer !== null) return;
      setSelectedAnswer(optionId);
      const isCorrect = optionId === quizQuestion.correctId;
      setQuizTotal((t) => t + 1);
      if (isCorrect) {
        setQuizScore((s) => s + 1);
        setQuizStreak((st) => st + 1);
        setQuizBurstKey((k) => k + 1);
        void triggerHaptic("medium");
      } else {
        setQuizStreak(0);
        setQuizBurstKey(0);
        void triggerHaptic("light");
      }
    },
    [quizQuestion, selectedAnswer]
  );

  const handleNextQuestion = () => {
    setQuizQuestion(buildQuizQuestion(quizMode));
    setSelectedAnswer(null);
    setQuizBurstKey(0);
  };

  const progressPct = Math.round(
    (completedTotal / ALL_IQRO_LESSONS.length) * 100
  );

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/quran"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Al-Qur&apos;an &amp; Tafsir</span>
        </Link>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--gold-soft)] px-3 py-1 text-xs font-bold text-[var(--gold)]">
          <GraduationCap className="h-3.5 w-3.5" />
          <span>{completedTotal}/{ALL_IQRO_LESSONS.length} Pelajaran Selesai</span>
        </span>
      </div>

      {/* Hero Progress Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-gradient-to-br from-[#1b5e4b] via-[#154c3d] to-[#0d352a] p-5 text-white shadow-md sm:p-6">
        <div
          aria-hidden="true"
          className="islamic-pattern-bg pointer-events-none absolute inset-0 opacity-10"
        />
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-200">
              Panduan Baca Al-Qur&apos;an Dari Nol
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Belajar Iqro &amp; Huruf Hijaiyah
            </h1>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-white/85 sm:text-sm">
              Pelajari 30 huruf Hijaiyah, makhraj, bentuk sambung, seluruh tanda baca harakat &amp; waqaf, hingga latihan bertahap Iqro Jilid 1–6 lengkap dengan suara pelafalan.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setTab("iqro");
              handleSelectLesson(
                nextIncompleteLesson.id,
                nextIncompleteLesson.volume
              );
            }}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-2xl bg-amber-300 px-4 py-2.5 text-xs font-bold text-[#0b231c] shadow-md transition hover:bg-amber-200 sm:self-center"
          >
            <span>
              {completedTotal === 0
                ? "Mulai Iqro 1"
                : completedTotal === ALL_IQRO_LESSONS.length
                ? "Ulangi Dari Awal"
                : `Lanjut Jilid ${nextIncompleteLesson.volume}`}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="relative z-10 mt-4">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-white/85">
            <span>Progres Kurikulum Iqro 1–6</span>
            <span className="tabular-nums">{progressPct}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-amber-300 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Primary Module Tabs */}
      <div
        role="tablist"
        aria-label="Bagian Belajar Iqro"
        className="no-scrollbar flex gap-2 overflow-x-auto border-b border-[var(--border)] pb-3"
      >
        {[
          { id: "iqro" as const, label: "Iqro Jilid 1–6" },
          { id: "hijaiyah" as const, label: "Huruf Hijaiyah (30)" },
          { id: "harakat" as const, label: "Harakat & Tanda Baca" },
          { id: "kuis" as const, label: "Kuis Latihan" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              tab === item.id
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: IQRO JILID 1-6 */}
      {tab === "iqro" && (
        <div className="space-y-5">
          {/* Volume Selector Pills */}
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {IQRO_VOLUMES.map((vol) => {
              const doneInVol = vol.lessons.filter(
                (l) => completedMap[l.id]
              ).length;
              const active = selectedVolume === vol.volume;
              const locked = !isIqroVolumeFree(vol.volume) && !activeIsPro;
              return (
                <button
                  key={vol.volume}
                  type="button"
                  onClick={() => handleSelectVolume(vol.volume)}
                  className={`flex flex-col items-center rounded-2xl border px-2 py-2.5 text-center transition ${
                    active
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : locked
                      ? "border-[var(--gold)]/35 bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--gold)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--accent)]"
                  }`}
                >
                  <span className="inline-flex items-center gap-1 text-xs font-bold">
                    {locked && <Lock className="h-3 w-3 text-[var(--gold)]" />}
                    <span>Jilid {vol.volume}</span>
                  </span>
                  <span className="tabular-nums mt-0.5 text-[10px] font-semibold opacity-85">
                    {locked ? "QSH Pro" : `${doneInVol}/${vol.lessons.length} selesai`}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Volume Overview + Lesson Switcher */}
          <section className="surface-card space-y-4 rounded-2xl p-4 sm:p-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
                {activeVolume.title}
              </p>
              <h2 className="mt-0.5 text-lg font-bold text-[var(--text)]">
                {activeVolume.subtitle}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                {activeVolume.goal}
              </p>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {activeVolume.lessons.map((lesson) => {
                const isSelected = lesson.id === activeLesson.id;
                const isDone = Boolean(completedMap[lesson.id]);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() =>
                      handleSelectLesson(lesson.id, activeVolume.volume)
                    }
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition ${
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:border-[var(--accent)]"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold">
                        Materi {lesson.lessonNumber}
                      </p>
                      <p className="truncate text-xs opacity-90">
                        {lesson.title}
                      </p>
                    </div>
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        isDone
                          ? "text-[var(--accent)]"
                          : "text-[var(--border)]"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </section>

          {/* Active Lesson Card */}
          <section
            key={activeLesson.id}
            className="animate-panel-enter surface-card space-y-4 rounded-3xl p-5 sm:p-6"
          >
            <CelebrationBurst
              burstKey={lessonBurstKey}
              label={`MasyaAllah! Materi ${activeLesson.volume}.${activeLesson.lessonNumber} Dikuasai`}
            />
            <div className="flex flex-col justify-between gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)]">
                    Jilid {activeLesson.volume} · Materi {activeLesson.lessonNumber}
                  </span>
                  {activeLesson.useTajwid && (
                    <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--gold)]">
                      Tajwid Berwarna Aktif
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-lg font-bold text-[var(--text)] sm:text-xl">
                  {activeLesson.title}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-[var(--accent)]">
                  Fokus: {activeLesson.focusRule}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowLessonLatin((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)]"
                >
                  {showLessonLatin ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Sembunyikan Latin</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>Tampilkan Latin</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handlePlayAllDrills}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]"
                >
                  {isPlayingLessonQueue ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" />
                      <span>Hentikan</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>Putar Semua</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleToggleLessonComplete}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                    completedMap[activeLesson.id]
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>
                    {completedMap[activeLesson.id]
                      ? "Sudah Dikuasai"
                      : "Tandai Selesai"}
                  </span>
                </button>
              </div>
            </div>

            {/* Teacher Tip */}
            <div className="rounded-2xl border border-[var(--gold)]/35 bg-[var(--gold-soft)]/50 px-4 py-3 text-xs leading-relaxed text-[var(--text)]">
              <strong className="text-[var(--gold)]">Tips Ustadz/Pembimbing:</strong>{" "}
              {activeLesson.teacherTip}
            </div>

            {/* Drills Grid */}
            <div className="grid gap-3 sm:grid-cols-2">
              {activeLesson.drills.map((drill, idx) => {
                const drillSpeechId = `iqro-drill-${activeLesson.id}-${drill.id}`;
                const isDrillActive =
                  speechActiveId === drillSpeechId && speechIsPlaying;
                return (
                  <article
                    key={drill.id}
                    className={`relative overflow-hidden rounded-2xl border p-4 transition-all ${
                      isDrillActive
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]/40 ring-2 ring-[var(--accent)]/25 animate-active-aura"
                        : "border-[var(--border)] bg-[var(--bg)]"
                    }`}
                  >
                    {isDrillActive && (
                      <div className="absolute inset-x-0 top-0 h-1 bg-[var(--accent-soft)]">
                        <div
                          className="h-full bg-[var(--accent)] transition-[width] duration-150 ease-linear"
                          style={{
                            width: `${Math.round(speechProgress * 100)}%`,
                          }}
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="tabular-nums flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--surface)] text-[11px] font-bold text-[var(--accent)]">
                          {idx + 1}
                        </span>
                        {isDrillActive && (
                          <AudioWaveBars active size="xs" tone="accent" />
                        )}
                      </div>

                      <SpeakButton
                        compact
                        item={{
                          id: drillSpeechId,
                          label: `Iqro ${activeLesson.volume} · Baris ${idx + 1}`,
                          arabicText: drill.arabic,
                        }}
                      />
                    </div>

                    <p
                      className={`${arabicClass} my-3 text-center text-3xl leading-[2.1] text-[var(--text)] sm:text-4xl`}
                    >
                      <SyncedText
                        text={drill.arabic}
                        progress={speechProgress}
                        active={isDrillActive}
                        isArabic
                        tajwidEnabled={Boolean(activeLesson.useTajwid)}
                      />
                    </p>

                    <div className="space-y-0.5 border-t border-[var(--border)]/60 pt-2.5 text-center">
                      {showLessonLatin ? (
                        <p className="text-xs font-bold text-[var(--accent)] sm:text-sm">
                          {drill.latin}
                        </p>
                      ) : (
                        <p className="text-[11px] italic text-[var(--text-muted)]">
                          Latin disembunyikan — baca huruf Arab secara langsung
                        </p>
                      )}
                      {drill.note && (
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {drill.note}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Lesson Navigation */}
            <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-4">
              <button
                type="button"
                disabled={!prevLesson}
                onClick={() =>
                  prevLesson &&
                  handleSelectLesson(prevLesson.id, prevLesson.volume)
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>
                  {prevLesson
                    ? `Jilid ${prevLesson.volume} · Materi ${prevLesson.lessonNumber}`
                    : "Awal"}
                </span>
              </button>

              {nextLesson ? (
                <button
                  type="button"
                  onClick={() =>
                    handleSelectLesson(nextLesson.id, nextLesson.volume)
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]"
                >
                  <span>
                    Lanjut Jilid {nextLesson.volume} · Materi {nextLesson.lessonNumber}
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <Link
                  href="/quran/1"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)]"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Mulai Baca Al-Qur&apos;an</span>
                </Link>
              )}
            </div>
          </section>

          {(activeLesson.volume === 2 ||
            activeLesson.volume === 3 ||
            activeLesson.volume === 6) && (
            <MadMetronomeWidget arabicClass={arabicClass} />
          )}
        </div>
      )}

      {/* TAB 2: HURUF HIJAIYAH (30) */}
      {tab === "hijaiyah" && (
        <div className="space-y-5">
          {/* Inspector Card for Selected Letter */}
          <section className="surface-card rounded-3xl p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--accent-soft)]">
                  <span
                    className={`${arabicClass} text-5xl font-bold text-[var(--accent)]`}
                  >
                    {selectedLetter.letter}
                  </span>
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--gold)]">
                      #{selectedLetter.order} · {selectedLetter.makhrajGroup}
                    </span>
                  </div>
                  <h2 className="mt-1 text-xl font-bold text-[var(--text)]">
                    {selectedLetter.name}{" "}
                    <span className={`${arabicClass} ml-1 text-xl text-[var(--accent)]`}>
                      ({selectedLetter.arabicName})
                    </span>
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                    {selectedLetter.makhrajTip}
                  </p>
                </div>
              </div>

              <SpeakButton
                item={{
                  id: `hijaiyah-main-${selectedLetter.id}`,
                  label: `Huruf ${selectedLetter.name}`,
                  arabicText: selectedLetter.speechText,
                }}
                label="Dengar A · I · U"
                className="self-start sm:self-center"
              />
            </div>

            {/* 3 Basic Vowels */}
            <div className="mt-5">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Bunyi Harakat Dasar (Ketuk untuk mendengar)
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  {
                    key: "fathah",
                    title: "Fathah (A)",
                    item: selectedLetter.fathah,
                  },
                  {
                    key: "kasrah",
                    title: "Kasrah (I)",
                    item: selectedLetter.kasrah,
                  },
                  {
                    key: "dhammah",
                    title: "Dhammah (U)",
                    item: selectedLetter.dhammah,
                  },
                ].map((v) => (
                  <button
                    key={v.key}
                    type="button"
                    onClick={() =>
                      speakItem({
                        id: `hijaiyah-${selectedLetter.id}-${v.key}`,
                        label: `${selectedLetter.name} ${v.title}`,
                        arabicText: v.item.arabic,
                      })
                    }
                    className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3 text-center transition hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/40"
                  >
                    <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                      {v.title}
                    </p>
                    <p
                      className={`${arabicClass} my-1 text-3xl text-[var(--text)]`}
                    >
                      {v.item.arabic}
                    </p>
                    <p className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)]">
                      <Volume2 className="h-3 w-3" />
                      <span>{v.item.latin}</span>
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* 4 Connecting Forms */}
            <div className="mt-5 border-t border-[var(--border)] pt-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Bentuk Sambung Huruf
                </p>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    selectedLetter.forms.canConnectLeft
                      ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "bg-[var(--gold-soft)] text-[var(--gold)]"
                  }`}
                >
                  {selectedLetter.forms.canConnectLeft
                    ? "Bisa Disambung Kiri & Kanan"
                    : "Putus di Sebelah Kiri"}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { label: "Tunggal", glyph: selectedLetter.forms.isolated },
                  { label: "Awal", glyph: selectedLetter.forms.initial },
                  { label: "Tengah", glyph: selectedLetter.forms.medial },
                  { label: "Akhir", glyph: selectedLetter.forms.final },
                ].map((pos) => (
                  <div
                    key={pos.label}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2 py-2.5"
                  >
                    <p className="text-[10px] font-semibold text-[var(--text-muted)]">
                      {pos.label}
                    </p>
                    <p
                      className={`${arabicClass} mt-1 text-2xl text-[var(--text)]`}
                    >
                      {pos.glyph}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Interactive Writing Animation + Makhraj Diagram + Join Animator */}
          <div className="grid gap-4 lg:grid-cols-2">
            <HijaiyahWritingBoard
              letter={selectedLetter}
              arabicClass={arabicClass}
            />
            <MakhrajDiagramCard letter={selectedLetter} />
          </div>

          <LetterJoinAnimator
            letter={selectedLetter}
            arabicClass={arabicClass}
          />

          {/* Search & Makhraj Filter */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={letterQuery}
                onChange={(e) => setLetterQuery(e.target.value)}
                placeholder="Cari nama huruf hijaiyah atau makhraj (contoh: ba, qaf, tenggorokan)..."
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] py-3 pl-10 pr-4 text-sm focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {MAKHRAJ_FILTERS.map((group) => (
                <button
                  key={group}
                  type="button"
                  onClick={() => setMakhrajFilter(group)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    makhrajFilter === group
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--accent)]"
                  }`}
                >
                  {group === "all" ? "Semua Makhraj (30)" : group}
                </button>
              ))}
            </div>
          </div>

          {/* 30 Hijaiyah Grid (RTL flow so Alif starts from right) */}
          <div
            dir="rtl"
            className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-6"
          >
            {filteredLetters.map((item) => {
              const isSelected = selectedLetter.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  dir="ltr"
                  onClick={() => {
                    setSelectedLetter(item);
                    speakItem({
                      id: `hijaiyah-grid-${item.id}`,
                      label: `Huruf ${item.name}`,
                      arabicText: item.speechText,
                    });
                  }}
                  className={`surface-card flex flex-col items-center justify-between rounded-2xl p-3 text-center transition ${
                    isSelected
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] ring-2 ring-[var(--accent)]/25"
                      : "hover:border-[var(--accent)]"
                  }`}
                >
                  <span className="self-start text-[10px] font-bold text-[var(--text-muted)]">
                    {item.order}
                  </span>
                  <span
                    className={`${arabicClass} my-1 text-3xl font-bold text-[var(--text)]`}
                  >
                    {item.letter}
                  </span>
                  <span className="text-xs font-bold text-[var(--accent)]">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: HARAKAT, TANDA BACA & WAQAF */}
      {tab === "harakat" && (
        <div className="space-y-6">
          {/* Interactive Harakat Simulator */}
          <section className="surface-card space-y-4 rounded-3xl p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Simulator Tanda Baca</span>
                </span>
                <h2 className="mt-0.5 text-lg font-bold text-[var(--text)]">
                  Coba Semua Harakat pada Huruf Pilihan
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="sim-letter-select"
                  className="text-xs font-semibold text-[var(--text-muted)]"
                >
                  Pilih Huruf:
                </label>
                <select
                  id="sim-letter-select"
                  value={simLetter.id}
                  onChange={(e) => {
                    const found = SIMULATOR_LETTERS.find(
                      (l) => l.id === e.target.value
                    );
                    if (found) setSimLetter(found);
                  }}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {SIMULATOR_LETTERS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.letter} — {l.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {simulatorCards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() =>
                    speakItem({
                      id: `sim-${simLetter.id}-${card.id}`,
                      label: `${simLetter.name} · ${card.label}`,
                      arabicText: card.arabic,
                    })
                  }
                  className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-center transition hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/35"
                >
                  <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                    {card.label}
                  </p>
                  <p
                    className={`${arabicClass} my-1.5 text-3xl text-[var(--text)]`}
                  >
                    {card.arabic}
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)]">
                    <Volume2 className="h-3 w-3" />
                    <span>{card.latin}</span>
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* Interactive Mad Beat Metronome */}
          <MadMetronomeWidget arabicClass={arabicClass} />

          {/* 10 Harakat & Tanda Baca Cards */}
          <section className="space-y-3">
            <div>
              <h2 className="text-lg font-bold text-[var(--text)]">
                10 Tanda Baca (Harakat) Wajib Diketahui
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Ketuk contoh kata untuk mendengarkan pelafalannya secara langsung.
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {HARAKAT_SIGNS.map((sign) => (
                <article
                  key={sign.id}
                  className="surface-card flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)]">
                          {sign.soundRule}
                        </span>
                        <h3 className="mt-2 text-base font-bold text-[var(--text)]">
                          {sign.name}{" "}
                          <span className={`${arabicClass} ml-1 text-base text-[var(--gold)]`}>
                            ({sign.arabicName})
                          </span>
                        </h3>
                        <p className="mt-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                          Letak: {sign.position}
                        </p>
                      </div>

                      <div className="flex h-14 min-w-14 shrink-0 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-2.5">
                        <span
                          className={`${arabicClass} text-2xl font-bold text-[var(--accent)]`}
                        >
                          {sign.symbol}
                        </span>
                      </div>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
                      {sign.explanation}
                    </p>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-[var(--border)]/70 pt-3">
                    {sign.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[var(--accent)]">
                            {ex.latin}
                          </p>
                          <p className="truncate text-[11px] text-[var(--text-muted)]">
                            {ex.note}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className={`${arabicClass} text-xl text-[var(--text)]`}>
                            {ex.arabic}
                          </span>
                          <SpeakButton
                            compact
                            item={{
                              id: `harakat-${sign.id}-${i}`,
                              label: `${sign.name}: ${ex.latin}`,
                              arabicText: ex.arabic,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Waqaf Marks Reference */}
          <section className="surface-card space-y-4 rounded-3xl p-5 sm:p-6">
            <div>
              <h2 className="text-lg font-bold text-[var(--text)]">
                Tanda Waqaf (Berhenti &amp; Lanjut) di Mushaf Al-Qur&apos;an
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Kenali simbol kecil di atas ayat yang mengatur kapan harus berhenti atau meneruskan bacaan.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
              {WAQAF_MARKS.map((w) => (
                <div
                  key={w.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[var(--text)]">
                        {w.name}
                      </p>
                      <p className="text-[11px] font-bold text-[var(--gold)]">
                        {w.meaning}
                      </p>
                    </div>
                    <span
                      className={`${arabicClass} flex h-11 min-w-11 items-center justify-center rounded-xl bg-[var(--accent-soft)] px-2 text-2xl font-bold text-[var(--accent)]`}
                    >
                      {w.symbol}
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-muted)]">
                    {w.rule}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: KUIS LATIHAN INTERAKTIF */}
      {tab === "kuis" && (
        <div className="space-y-5">
          {/* Quiz Mode & Stats */}
          <div className="surface-card flex flex-col justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "letter" as const, label: "Tebak Huruf Hijaiyah" },
                { id: "harakat" as const, label: "Tebak Bunyi Harakat" },
                { id: "form" as const, label: "Tebak Bentuk Sambung" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setQuizMode(m.id)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    quizMode === m.id
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="tabular-nums rounded-xl bg-[var(--accent-soft)] px-3 py-1.5 text-[var(--accent)]">
                Skor: {quizScore}/{quizTotal}
              </span>
              <span className="tabular-nums rounded-xl bg-[var(--gold-soft)] px-3 py-1.5 text-[var(--gold)]">
                Beruntun: {quizStreak}
              </span>
            </div>
          </div>

          {quizQuestion && (
            <section className="surface-card rounded-3xl p-6 text-center sm:p-8">
              <CelebrationBurst
                burstKey={quizBurstKey}
                label={`Benar! +1 (Beruntun ${quizStreak})`}
              />
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
                  <HelpCircle className="h-4 w-4" />
                  <span>{quizQuestion.promptLabel}</span>
                </span>

                <SpeakButton
                  item={{
                    id: `quiz-${quizMode}-${quizQuestion.arabicPrompt}`,
                    label: "Petunjuk Suara",
                    arabicText: quizQuestion.speechText,
                  }}
                  label="Petunjuk Suara"
                />
              </div>

              <div className="my-6 flex justify-center">
                <div className="flex h-32 min-w-36 items-center justify-center rounded-3xl border border-[var(--border)] bg-[var(--bg)] px-6 shadow-xs">
                  <span
                    className={`${arabicClass} text-6xl font-bold text-[var(--text)]`}
                  >
                    {quizQuestion.arabicPrompt}
                  </span>
                </div>
              </div>

              <div className="mx-auto grid max-w-lg gap-2.5 sm:grid-cols-2">
                {quizQuestion.options.map((opt) => {
                  const answered = selectedAnswer !== null;
                  const isCorrectOpt = opt.id === quizQuestion.correctId;
                  const isChosen = selectedAnswer === opt.id;

                  let style =
                    "border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:border-[var(--accent)]";
                  if (answered) {
                    if (isCorrectOpt) {
                      style =
                        "border-emerald-600 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
                    } else if (isChosen) {
                      style =
                        "border-red-500 bg-red-500/10 text-red-600";
                    } else {
                      style = "border-[var(--border)] bg-[var(--bg)] opacity-55";
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={answered}
                      onClick={() => handleAnswerQuiz(opt.id)}
                      className={`rounded-2xl border p-3.5 text-left transition ${style}`}
                    >
                      <p className="text-sm font-bold">{opt.label}</p>
                      {opt.sub && (
                        <p className="mt-0.5 text-[11px] opacity-80">
                          {opt.sub}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedAnswer !== null && (
                <div className="mx-auto mt-6 max-w-lg space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-4 text-left">
                  <p
                    className={`text-xs font-bold uppercase tracking-wider ${
                      selectedAnswer === quizQuestion.correctId
                        ? "text-[var(--accent)]"
                        : "text-red-600"
                    }`}
                  >
                    {selectedAnswer === quizQuestion.correctId
                      ? "Alhamdulillah, Jawaban Benar!"
                      : "Kurang Tepat — Mari Pelajari:"}
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--text)]">
                    {quizQuestion.explanation}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Soal Berikutnya</span>
                  </button>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { db, getTodayKey } from "@/lib/db";
import { triggerHaptic } from "@/lib/native-bridge";
import { hasArabicChars } from "@/lib/text-chunks";
import { SpeakButton } from "@/components/SpeakButton";

const PRESET_PHRASES = [
  { id: "subhanallah", label: "Subhanallah", arab: "سُبْحَانَ اللّٰهِ", meaning: "Mahasuci Allah" },
  { id: "alhamdulillah", label: "Alhamdulillah", arab: "اَلْحَمْدُ لِلّٰهِ", meaning: "Segala puji bagi Allah" },
  { id: "allahuakbar", label: "Allahu Akbar", arab: "اَللّٰهُ أَكْبَرُ", meaning: "Allah Mahabesar" },
  { id: "astaghfirullah", label: "Astaghfirullah", arab: "أَسْتَغْفِرُ اللّٰهَ", meaning: "Aku memohon ampun kepada Allah" },
  { id: "tahlil", label: "La ilaha illallah", arab: "لَا إِلٰهَ إِلَّا اللّٰهُ", meaning: "Tidak ada tuhan selain Allah" },
  { id: "shalawat", label: "Shalawat", arab: "اَللّٰهُمَّ صَلِّ عَلَى مُحَمَّدٍ", meaning: "Ya Allah, limpahkanlah rahmat kepada Nabi Muhammad" },
];

const TARGET_OPTIONS = [33, 99, 100, 0] as const; // 0 = unlimited

export default function TasbihPage() {
  const [selectedPhrase, setSelectedPhrase] = useState(PRESET_PHRASES[0]);
  const [customPhrase, setCustomPhrase] = useState("");
  const [target, setTarget] = useState<number>(33);
  const [count, setCount] = useState(0);
  const [todayTotal, setTodayTotal] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const countRef = useRef(0);
  const todayTotalRef = useRef(0);
  const loadedDateRef = useRef("");
  const hydratedRef = useRef(false);
  const preHydrationTapsRef = useRef(0);

  useEffect(() => {
    const todayKey = getTodayKey();
    loadedDateRef.current = todayKey;
    db.tasbihLogs
      .get(todayKey)
      .then((rec) => {
        hydratedRef.current = true;
        const merged = (rec?.totalCount ?? 0) + preHydrationTapsRef.current;
        todayTotalRef.current = merged;
        setTodayTotal(merged);
        if (preHydrationTapsRef.current > 0) {
          preHydrationTapsRef.current = 0;
          void db.tasbihLogs
            .put({
              id: todayKey,
              totalCount: merged,
              updatedAt: Date.now(),
            })
            .catch(() => {});
        }
      })
      .catch(() => {
        hydratedRef.current = true;
      });

    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        void audioCtxRef.current.close().catch(() => {});
      }
      audioCtxRef.current = null;
    };
  }, []);

  const playSoftClick = useCallback(
    async (isTargetReached: boolean) => {
      if (!soundEnabled || typeof window === "undefined") return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") {
          await ctx.resume();
        }
        if (ctx.state !== "running") return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(
          isTargetReached ? 880 : 520,
          ctx.currentTime
        );
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.onended = () => {
          osc.disconnect();
          gain.disconnect();
        };
        osc.start();
        osc.stop(ctx.currentTime + 0.09);
      } catch {
        // Ignore Web Audio restriction
      }
    },
    [soundEnabled]
  );

  const handleTap = useCallback(async () => {
    const todayKey = getTodayKey();
    if (loadedDateRef.current !== todayKey) {
      loadedDateRef.current = todayKey;
      todayTotalRef.current = 0;
      preHydrationTapsRef.current = 0;
      hydratedRef.current = true;
    }

    const nextCount =
      target > 0 && countRef.current >= target ? 1 : countRef.current + 1;
    const reachedTarget = target > 0 && nextCount === target;
    const nextTodayTotal = todayTotalRef.current + 1;

    if (!hydratedRef.current) {
      preHydrationTapsRef.current += 1;
    }

    countRef.current = nextCount;
    todayTotalRef.current = nextTodayTotal;
    setCount(nextCount);
    setTodayTotal(nextTodayTotal);
    void playSoftClick(reachedTarget);
    void triggerHaptic(reachedTarget ? "heavy" : "light");

    if (!hydratedRef.current) return;

    try {
      await db.tasbihLogs.put({
        id: todayKey,
        totalCount: nextTodayTotal,
        updatedAt: Date.now(),
      });
    } catch {
      // Ignore DB error
    }
  }, [target, playSoftClick]);

  // Keyboard Space shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.code === "Space" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        handleTap();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleTap]);

  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const progressRatio =
    target > 0 ? Math.min(1, count / target) : (count % 33) / 33;
  const strokeDashoffset = circumference * (1 - progressRatio);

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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSoundEnabled((v) => !v)}
            aria-label="Toggle suara klik"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-[var(--accent)]" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              countRef.current = 0;
              setCount(0);
            }}
            aria-label="Reset hitungan"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Phrase selector */}
      <section className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {PRESET_PHRASES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedPhrase(item);
                setCustomPhrase("");
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                selectedPhrase.id === item.id && !customPhrase.trim()
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={customPhrase}
          onChange={(e) => setCustomPhrase(e.target.value)}
          placeholder="Atau tulis bacaan dzikir custom Anda..."
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
        />
      </section>

      {/* Main Tap Ring */}
      <section className="surface-card flex flex-col items-center rounded-3xl p-6 sm:p-8">
        <p className="font-arabic text-center text-3xl text-[var(--accent)]">
          {customPhrase.trim() ? customPhrase : selectedPhrase.arab}
        </p>
        {!customPhrase.trim() && (
          <p className="mt-1 text-xs font-semibold text-[var(--text-muted)]">
            {selectedPhrase.label}
          </p>
        )}
        {(!customPhrase.trim() || hasArabicChars(customPhrase)) && (
          <div className="mt-3">
            <SpeakButton
              item={{
                id: `tasbih-${customPhrase.trim() || selectedPhrase.id}`,
                label: customPhrase.trim() || selectedPhrase.label,
                arabicText: customPhrase.trim() || selectedPhrase.arab,
              }}
              label="Dengar Lafaz"
            />
          </div>
        )}

        <button
          type="button"
          onClick={handleTap}
          aria-label="Ketuk untuk menghitung tasbih"
          className="group relative mt-6 flex h-64 w-64 select-none items-center justify-center rounded-full transition active:scale-95"
        >
          <svg viewBox="0 0 240 240" className="h-full w-full -rotate-90">
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="var(--surface-muted)"
              stroke="var(--border)"
              strokeWidth="12"
            />
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-150"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="tabular-nums text-5xl font-bold text-[var(--text)]">
              {count}
            </span>
            <span className="mt-1 text-xs font-medium text-[var(--text-muted)]">
              {target > 0 ? `Target ${target}` : "Tanpa Batas"}
            </span>
            <span className="mt-3 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[11px] font-semibold text-[var(--accent)]">
              Ketuk / Spasi
            </span>
          </div>
        </button>

        {/* Target Switcher */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {TARGET_OPTIONS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTarget(t);
                countRef.current = 0;
                setCount(0);
              }}
              className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                target === t
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)]"
              }`}
            >
              {t === 0 ? "Bebas" : `${t}x`}
            </button>
          ))}
        </div>

        <p className="mt-5 text-xs text-[var(--text-muted)]">
          Total dzikir tasbih Anda hari ini:{" "}
          <span className="tabular-nums font-bold text-[var(--accent)]">
            {todayTotal.toLocaleString("id-ID")}
          </span>
        </p>
      </section>
    </div>
  );
}

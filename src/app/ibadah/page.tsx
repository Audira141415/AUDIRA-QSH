"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  Flame,
  RotateCcw,
  Target,
} from "lucide-react";
import {
  db,
  getTodayKey,
  recordReadingActivity,
  type IbadahLogRecord,
  type KhatamConfigRecord,
} from "@/lib/db";
import { JUZ_MAP } from "@/data/juz-map";

type TabId = "khatam" | "tracker";

const TOTAL_QURAN_AYAHS = 6236;
const TARGET_DAYS_OPTIONS = [15, 30, 60, 90];

const IBADAH_CHECKLIST_ITEMS: Array<{
  key: keyof Omit<IbadahLogRecord, "id" | "updatedAt">;
  label: string;
  group: "fardhu" | "sunnah";
}> = [
  { key: "subuh", label: "Sholat Subuh", group: "fardhu" },
  { key: "dzuhur", label: "Sholat Dzuhur", group: "fardhu" },
  { key: "ashar", label: "Sholat Ashar", group: "fardhu" },
  { key: "maghrib", label: "Sholat Maghrib", group: "fardhu" },
  { key: "isya", label: "Sholat Isya", group: "fardhu" },
  { key: "dhuha", label: "Sholat Dhuha", group: "sunnah" },
  { key: "tahajud", label: "Qiyamul Lail / Tahajud", group: "sunnah" },
  { key: "tilawah", label: "Tilawah Al-Qur'an", group: "sunnah" },
  { key: "dzikirPagi", label: "Dzikir Pagi", group: "sunnah" },
  { key: "dzikirPetang", label: "Dzikir Petang", group: "sunnah" },
];

function createEmptyIbadahLog(dateKey: string): IbadahLogRecord {
  return {
    id: dateKey,
    subuh: false,
    dzuhur: false,
    ashar: false,
    maghrib: false,
    isya: false,
    dhuha: false,
    tahajud: false,
    tilawah: false,
    dzikirPagi: false,
    dzikirPetang: false,
    updatedAt: Date.now(),
  };
}

function countIbadahScore(log: IbadahLogRecord): number {
  return IBADAH_CHECKLIST_ITEMS.reduce(
    (acc, item) => acc + (log[item.key] ? 1 : 0),
    0
  );
}

function computeConsecutiveStreak(streaks: Array<{ id: string }>): number {
  const dateSet = new Set(streaks.map((s) => s.id));
  let streak = 0;
  const cursor = new Date();
  if (!dateSet.has(getTodayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (dateSet.has(getTodayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export default function IbadahPage() {
  const [today, setToday] = useState("");
  const [tab, setTab] = useState<TabId>("khatam");
  const [confirmReset, setConfirmReset] = useState(false);
  const [khatam, setKhatam] = useState<KhatamConfigRecord>({
    id: "default",
    targetDays: 30,
    startDate: "",
    completedJuz: [],
    updatedAt: 0,
  });
  const [todayLog, setTodayLog] = useState<IbadahLogRecord>(() =>
    createEmptyIbadahLog("")
  );
  const [weeklyLogs, setWeeklyLogs] = useState<
    Array<{ dateKey: string; label: string; score: number }>
  >([]);
  const [streakDays, setStreakDays] = useState(0);

  useEffect(() => {
    let active = true;

    const load = async () => {
      const currentToday = getTodayKey();
      if (!active) return;
      setToday(currentToday);
      setKhatam((prev) =>
        prev.startDate ? prev : { ...prev, startDate: currentToday }
      );

      try {
        const [kRec, iRec, streaks] = await Promise.all([
          db.khatamConfig.get("default"),
          db.ibadahLogs.get(currentToday),
          db.readingStreak.toArray(),
        ]);

        if (!active) return;

        if (kRec) {
          setKhatam({
            ...kRec,
            targetDays: Math.max(1, kRec.targetDays || 30),
            completedJuz: Array.isArray(kRec.completedJuz)
              ? kRec.completedJuz
              : [],
          });
        }
        setTodayLog(iRec ?? createEmptyIbadahLog(currentToday));
        setStreakDays(computeConsecutiveStreak(streaks));

        // Build 7-day ibadah consistency summary
        const days: Array<{ dateKey: string; label: string; score: number }> = [];
        for (let offset = 6; offset >= 0; offset--) {
          const d = new Date();
          d.setDate(d.getDate() - offset);
          const key = getTodayKey(d);
          const log = await db.ibadahLogs.get(key);
          days.push({
            dateKey: key,
            label: d.toLocaleDateString("id-ID", { weekday: "short" }),
            score: log ? countIbadahScore(log) : 0,
          });
        }
        if (active) {
          setWeeklyLogs(days);
        }
      } catch {
        // Ignore DB error
      }
    };

    void load();

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void load();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      active = false;
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const safeTargetDays = Math.max(1, khatam.targetDays || 30);
  const safeCompletedJuz = Array.isArray(khatam.completedJuz)
    ? khatam.completedJuz
    : [];

  const handleChangeTargetDays = async (days: number) => {
    const safeDays = Math.max(1, days || 30);
    const updated: KhatamConfigRecord = {
      ...khatam,
      targetDays: safeDays,
      completedJuz: safeCompletedJuz,
      updatedAt: Date.now(),
    };
    setKhatam(updated);
    await db.khatamConfig.put(updated).catch(() => {});
  };

  const handleToggleJuz = async (juzNum: number) => {
    const exists = safeCompletedJuz.includes(juzNum);
    const nextList = exists
      ? safeCompletedJuz.filter((j) => j !== juzNum)
      : [...safeCompletedJuz, juzNum].sort((a, b) => a - b);

    const updated: KhatamConfigRecord = {
      ...khatam,
      targetDays: safeTargetDays,
      completedJuz: nextList,
      updatedAt: Date.now(),
    };
    setKhatam(updated);
    await db.khatamConfig.put(updated).catch(() => {});

    if (!exists) {
      await recordReadingActivity();
      const streaks = await db.readingStreak.toArray().catch(() => []);
      setStreakDays(computeConsecutiveStreak(streaks));
    }
  };

  const handleResetKhatam = async () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    const reset: KhatamConfigRecord = {
      id: "default",
      targetDays: safeTargetDays,
      startDate: getTodayKey(),
      completedJuz: [],
      updatedAt: Date.now(),
    };
    setKhatam(reset);
    setConfirmReset(false);
    await db.khatamConfig.put(reset).catch(() => {});
  };

  const handleToggleIbadah = async (
    key: keyof Omit<IbadahLogRecord, "id" | "updatedAt">
  ) => {
    const activeDay = getTodayKey();
    if (activeDay !== today) {
      setToday(activeDay);
    }
    const baseLog =
      todayLog.id === activeDay ? todayLog : createEmptyIbadahLog(activeDay);
    const updated: IbadahLogRecord = {
      ...baseLog,
      id: activeDay,
      [key]: !baseLog[key],
      updatedAt: Date.now(),
    };
    setTodayLog(updated);
    await db.ibadahLogs.put(updated).catch(() => {});

    const newScore = countIbadahScore(updated);
    setWeeklyLogs((prev) =>
      prev.map((d) => (d.dateKey === activeDay ? { ...d, score: newScore } : d))
    );
  };

  const remainingJuz = Math.max(0, 30 - safeCompletedJuz.length);
  const progressPct = Math.round((safeCompletedJuz.length / 30) * 100);
  const ayahsPerDay = Math.ceil(TOTAL_QURAN_AYAHS / safeTargetDays);
  const juzPerDay = (30 / safeTargetDays).toFixed(1);

  const todayScore = useMemo(() => countIbadahScore(todayLog), [todayLog]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Khatam &amp; Tracker Ibadah
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Rencanakan target khatam Al-Qur&apos;an dan pantau konsistensi ibadah harian secara privat.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--gold-soft)] px-3.5 py-1.5 text-xs font-bold text-[var(--gold)]">
          <Flame className="h-4 w-4" />
          <span>Streak Tilawah: {streakDays} Hari</span>
        </div>
      </header>

      {/* Tabs */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-[var(--border)] pb-3">
        <button
          type="button"
          onClick={() => setTab("khatam")}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === "khatam"
              ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
              : "bg-[var(--surface)] text-[var(--text-muted)]"
          }`}
        >
          <Target className="h-4 w-4" />
          <span>Khatam Planner</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("tracker")}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === "tracker"
              ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
              : "bg-[var(--surface)] text-[var(--text-muted)]"
          }`}
        >
          <CalendarCheck2 className="h-4 w-4" />
          <span>Tracker Harian ({todayScore}/10)</span>
        </button>
      </div>

      {tab === "khatam" ? (
        <div className="space-y-5">
          {/* Summary Card */}
          <section className="rounded-3xl border border-[var(--border)] bg-[var(--accent)] p-5 text-[var(--accent-foreground)] shadow-md sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider opacity-85">
                  Progres Khatam Anda
                </p>
                <p className="tabular-nums mt-1 text-3xl font-bold">
                  {safeCompletedJuz.length} / 30 Juz ({progressPct}%)
                </p>
                <p className="mt-1 text-xs opacity-90">
                  Target {safeTargetDays} hari · ±{juzPerDay} Juz/hari (±{ayahsPerDay} ayat/hari) · Sisa {remainingJuz} Juz
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetKhatam}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold backdrop-blur-xs transition ${
                    confirmReset
                      ? "bg-red-600 text-white hover:bg-red-700"
                      : "bg-white/15 hover:bg-white/25"
                  }`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{confirmReset ? "Konfirmasi Reset?" : "Mulai Ulang"}</span>
                </button>
                {confirmReset && (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold hover:bg-white/25"
                  >
                    Batal
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-white transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </section>

          {/* Target Days Selector */}
          <section className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <span className="text-sm font-semibold">Target Durasi Khatam</span>
            <div className="flex flex-wrap gap-2">
              {TARGET_DAYS_OPTIONS.map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => handleChangeTargetDays(days)}
                  className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                    safeTargetDays === days
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border)] text-[var(--text-muted)]"
                  }`}
                >
                  {days} Hari
                </button>
              ))}
            </div>
          </section>

          {/* 30 Juz Interactive Checklist Grid */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Checklist 30 Juz</h2>
              <span className="text-xs text-[var(--text-muted)]">
                Ketuk Juz untuk menandai selesai
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
              {JUZ_MAP.map((item) => {
                const done = safeCompletedJuz.includes(item.juz);
                return (
                  <div
                    key={item.juz}
                    className={`surface-card flex flex-col justify-between rounded-2xl p-3 transition ${
                      done
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]/60"
                        : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => handleToggleJuz(item.juz)}
                        className="flex flex-1 items-center gap-2 text-left"
                      >
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${
                            done
                              ? "text-[var(--accent)]"
                              : "text-[var(--border)]"
                          }`}
                        />
                        <span className="text-sm font-bold">Juz {item.juz}</span>
                      </button>
                      <Link
                        href={`/quran/${item.startSurah}#ayat-${item.startAyah}`}
                        title={`Baca Juz ${item.juz}`}
                        className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--accent)]"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                    <p className="mt-1.5 truncate text-[11px] text-[var(--text-muted)]">
                      {item.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Today Score */}
          <section className="surface-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--gold)]">
                  Evaluasi Hari Ini
                </p>
                <p className="tabular-nums mt-1 text-2xl font-bold">
                  {todayScore} / 10 Amalan Tercatat
                </p>
              </div>
              <span className="tabular-nums rounded-2xl bg-[var(--accent-soft)] px-3.5 py-2 text-sm font-bold text-[var(--accent)]">
                {Math.round((todayScore / 10) * 100)}%
              </span>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Sholat Fardhu (5 Waktu)
                </p>
                {IBADAH_CHECKLIST_ITEMS.filter((i) => i.group === "fardhu").map(
                  (item) => {
                    const checked = todayLog[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => handleToggleIbadah(item.key)}
                        className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium transition ${
                          checked
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold"
                            : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
                        }`}
                      >
                        <span>{item.label}</span>
                        <CheckCircle2
                          className={`h-4 w-4 ${
                            checked
                              ? "text-[var(--accent)]"
                              : "text-[var(--border)]"
                          }`}
                        />
                      </button>
                    );
                  }
                )}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Amalan Sunnah &amp; Harian
                </p>
                {IBADAH_CHECKLIST_ITEMS.filter((i) => i.group === "sunnah").map(
                  (item) => {
                    const checked = todayLog[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => handleToggleIbadah(item.key)}
                        className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium transition ${
                          checked
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold"
                            : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
                        }`}
                      >
                        <span>{item.label}</span>
                        <CheckCircle2
                          className={`h-4 w-4 ${
                            checked
                              ? "text-[var(--accent)]"
                              : "text-[var(--border)]"
                          }`}
                        />
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          </section>

          {/* 7-Day Consistency Chart */}
          <section className="surface-card rounded-2xl p-5">
            <h2 className="text-sm font-bold">Konsistensi 7 Hari Terakhir</h2>
            <div className="mt-4 grid grid-cols-7 gap-2">
              {weeklyLogs.map((day) => {
                const heightPct = Math.max(8, Math.round((day.score / 10) * 100));
                const isToday = day.dateKey === today;
                return (
                  <div
                    key={day.dateKey}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <span className="tabular-nums text-[11px] font-semibold text-[var(--text-muted)]">
                      {day.score}/10
                    </span>
                    <div className="flex h-24 w-full max-w-8 items-end overflow-hidden rounded-xl bg-[var(--surface-muted)] p-1">
                      <div
                        className={`w-full rounded-lg transition-all ${
                          isToday ? "bg-[var(--gold)]" : "bg-[var(--accent)]"
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span
                      className={`text-[11px] font-semibold ${
                        isToday ? "text-[var(--accent)]" : "text-[var(--text-muted)]"
                      }`}
                    >
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

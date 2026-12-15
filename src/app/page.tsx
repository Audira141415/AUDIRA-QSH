"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Copy,
  MapPin,
  Share2,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { NAV_CATEGORIES, type NavCategoryId } from "@/data/navigation";
import { db, type LastReadRecord } from "@/lib/db";
import { copyTextSafe, isNativePlatform } from "@/lib/native-bridge";
import { useHydrated } from "@/lib/use-hydrated";
import { ShareAyahModal } from "@/features/quran/ShareAyahModal";
import { MoodGuidanceSection } from "@/components/MoodGuidanceSection";
import { SituationalDoaSection } from "@/components/SituationalDoaSection";
import { SpeakButton } from "@/components/SpeakButton";
import { getPrayerAtmosphere } from "@/lib/atmosphere";
import { getQariAyahAudioUrl } from "@/types/quran";
import {
  calculateDailySchedule,
  formatGregorianDate,
  formatPrayerTime,
  getHijriDate,
  getNextPrayer,
  getTzLabel,
  scheduleToRows,
} from "@/lib/prayer-calc";
import { useLocationStore } from "@/stores/locationStore";
import { useSettingsStore } from "@/stores/settingsStore";

const DAILY_VERSES = [
  {
    surah: 2,
    ayat: 286,
    surahName: "Al-Baqarah",
    arab: "لَا يُكَلِّفُ اللّٰهُ نَفْسًا اِلَّا وُسْعَهَا",
    arti: "Allah tidak membebani seseorang, kecuali menurut kesanggupannya.",
  },
  {
    surah: 94,
    ayat: 5,
    surahName: "Al-Insyirah",
    arab: "فَاِنَّ مَعَ الْعُسْرِ يُسْرًاۙ",
    arti: "Maka, sesungguhnya beserta kesulitan ada kemudahan.",
  },
  {
    surah: 13,
    ayat: 28,
    surahName: "Ar-Ra'd",
    arab: "اَلَا بِذِكْرِ اللّٰهِ تَطْمَىِٕنُّ الْقُلُوْبُ",
    arti: "Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram.",
  },
  {
    surah: 2,
    ayat: 152,
    surahName: "Al-Baqarah",
    arab: "فَاذْكُرُوْنِيْٓ اَذْكُرْكُمْ وَاشْكُرُوْا لِيْ وَلَا تَكْفُرُوْنِ",
    arti: "Maka, ingatlah kepada-Ku, Aku pun akan ingat kepadamu. Bersyukurlah kepada-Ku dan janganlah kamu kufur kepada-Ku.",
  },
  {
    surah: 3,
    ayat: 139,
    surahName: "Ali 'Imran",
    arab: "وَلَا تَهِنُوْا وَلَا تَحْزَنُوْا وَاَنْتُمُ الْاَعْلَوْنَ اِنْ كُنْتُمْ مُّؤْمِنِيْنَ",
    arti: "Janganlah kamu (merasa) lemah dan jangan (pula) bersedih hati, padahal kamu paling tinggi (derajatnya) jika kamu orang-orang mukmin.",
  },
  {
    surah: 65,
    ayat: 3,
    surahName: "At-Talaq",
    arab: "وَمَنْ يَّتَوَكَّلْ عَلَى اللّٰهِ فَهُوَ حَسْبُهٗ",
    arti: "Siapa yang bertawakal kepada Allah, niscaya Allah akan mencukupkan (keperluan)-nya.",
  },
  {
    surah: 16,
    ayat: 97,
    surahName: "An-Nahl",
    arab: "مَنْ عَمِلَ صَالِحًا مِّنْ ذَكَرٍ اَوْ اُنْثٰى وَهُوَ مُؤْمِنٌ فَلَنُحْيِيَنَّهٗ حَيٰوةً طَيِّبَةً",
    arti: "Siapa yang mengerjakan kebajikan, baik laki-laki maupun perempuan, sedangkan dia seorang mukmin, sungguh Kami pasti akan berikan kepadanya kehidupan yang baik.",
  },
];

export default function HomePage() {
  const hydrated = useHydrated();
  const { cityName, lat, lng, tz } = useLocationStore();
  const qariId = useSettingsStore((s) => s.qariId);
  const prayerMethod = useSettingsStore((s) => s.prayerMethod);
  const prayerMadhab = useSettingsStore((s) => s.prayerMadhab);
  const hijriOffsetDays = useSettingsStore((s) => s.hijriOffsetDays);
  const [now, setNow] = useState<Date | null>(null);
  const [lastRead, setLastRead] = useState<LastReadRecord | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<"all" | NavCategoryId>(
    "all"
  );

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    db.lastRead
      .get("current")
      .then((rec) => {
        if (rec) setLastRead(rec);
      })
      .catch(() => {});
    return () => {
      clearInterval(timer);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const activePrayerMethod = hydrated ? prayerMethod : "kemenag";
  const activePrayerMadhab = hydrated ? prayerMadhab : "shafi";
  const activeHijriOffset = hydrated ? hijriOffsetDays : 0;
  const hijri = now ? getHijriDate(now, activeHijriOffset) : null;
  const gregorian = now ? formatGregorianDate(now) : "Memuat tanggal...";
  const schedule = now
    ? calculateDailySchedule(lat, lng, now, tz, {
        method: activePrayerMethod,
        madhab: activePrayerMadhab,
      })
    : null;
  const nextPrayer = now
    ? getNextPrayer(lat, lng, now, tz, {
        method: activePrayerMethod,
        madhab: activePrayerMadhab,
      })
    : null;
  const fardhuRows = schedule
    ? scheduleToRows(schedule).filter((r) => r.isFardhu)
    : [];
  const displayCity = hydrated ? cityName : "Jakarta Pusat";
  const tzLabel = hydrated ? getTzLabel(tz) : "WIB";
  const atmosphere =
    schedule && now ? getPrayerAtmosphere(schedule, now) : null;

  const verseIndex = now
    ? (now.getDate() + now.getMonth()) % DAILY_VERSES.length
    : 0;
  const dailyVerse = DAILY_VERSES[verseIndex];
  const visibleCategories =
    activeCategory === "all"
      ? NAV_CATEGORIES
      : NAV_CATEGORIES.filter((cat) => cat.id === activeCategory);

  const handleCopyVerse = async () => {
    const ok = await copyTextSafe(
      `${dailyVerse.arab}\n"${dailyVerse.arti}"\n(QS. ${dailyVerse.surahName}: ${dailyVerse.ayat})`
    );
    if (!ok) return;
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Tanggal & Sapaan */}
      <section className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--gold)]">
            Assalamu&apos;alaikum
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
            Pendamping Ibadah Harian
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {gregorian}
            {hijri && (
              <>
                {" "}
                ·{" "}
                <span className="font-medium text-[var(--text)]">
                  {hijri.formatted}
                </span>
              </>
            )}
          </p>
        </div>

        {hijri && hijri.sunnahBadges.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {hijri.sunnahBadges.map((badge) => (
              <span
                key={badge}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--gold-soft)] px-3 py-1 text-xs font-semibold text-[var(--gold)]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {badge}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Hero Jadwal Sholat Berikutnya dengan Suasana Waktu Dinamis */}
      <section
        className={`relative overflow-hidden rounded-3xl border border-[var(--border)] bg-gradient-to-br ${
          atmosphere?.heroGradient ?? "from-[#1b5e4b] via-[#165242] to-[#0f3d31]"
        } p-5 text-white shadow-md sm:p-6`}
      >
        <div
          aria-hidden="true"
          className="islamic-pattern-bg pointer-events-none absolute inset-0 opacity-[0.09]"
        />
        {atmosphere?.showStars && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(255,255,255,0.22)_1px,transparent_1px),radial-gradient(circle_at_82%_20%,rgba(255,255,255,0.18)_1px,transparent_1px),radial-gradient(circle_at_70%_75%,rgba(255,255,255,0.14)_1px,transparent_1px)] bg-[length:140px_140px] opacity-60"
          />
        )}

        <div className="relative z-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/sholat"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-xs transition hover:bg-white/25"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{displayCity}</span>
                </Link>
                {atmosphere && (
                  <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/90">
                    {atmosphere.label}
                  </span>
                )}
              </div>
              <p className="mt-4 text-xs font-medium uppercase tracking-wider opacity-80">
                {nextPrayer
                  ? `Menuju Waktu ${nextPrayer.label} ${
                      nextPrayer.isTomorrow ? "(Besok)" : ""
                    }`
                  : "Memuat Jadwal Sholat"}
              </p>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="tabular-nums text-3xl font-bold tracking-tight sm:text-4xl">
                  {nextPrayer ? nextPrayer.formattedCountdown : "--:--:--"}
                </span>
                <span className="tabular-nums text-sm font-semibold opacity-90">
                  {nextPrayer
                    ? `pukul ${formatPrayerTime(nextPrayer.time, tz)} ${tzLabel}`
                    : tzLabel}
                </span>
              </div>
            </div>

            <Link
              href="/sholat"
              className="inline-flex items-center justify-center gap-2 self-start rounded-2xl bg-white/15 px-4 py-2.5 text-sm font-semibold backdrop-blur-xs transition hover:bg-white/25 sm:self-center"
            >
              <span>Jadwal Lengkap</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Ringkasan 5 Waktu Sholat */}
          <div className="mt-6 grid grid-cols-5 gap-1.5 border-t border-white/15 pt-4 sm:gap-2">
            {(fardhuRows.length > 0
              ? fardhuRows
              : [
                  { key: "subuh", label: "Subuh", time: null },
                  { key: "dzuhur", label: "Dzuhur", time: null },
                  { key: "ashar", label: "Ashar", time: null },
                  { key: "maghrib", label: "Maghrib", time: null },
                  { key: "isya", label: "Isya", time: null },
                ]
            ).map((row) => {
              const isNext =
                nextPrayer?.key === row.key && !nextPrayer?.isTomorrow;
              return (
                <div
                  key={row.key}
                  className={`rounded-xl px-1 py-2 text-center transition sm:px-2 ${
                    isNext ? "bg-white/20 ring-1 ring-white/40" : "bg-white/5"
                  }`}
                >
                  <p className="truncate text-[10px] font-medium opacity-85 sm:text-[11px]">
                    {row.label}
                  </p>
                  <p className="tabular-nums mt-0.5 text-xs font-bold sm:text-sm">
                    {row.time ? formatPrayerTime(row.time, tz) : "--:--"}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Banner Terakhir Dibaca */}
      <Link
        href={
          lastRead
            ? `/quran/${lastRead.surahNomor}#ayat-${lastRead.ayahNomor}`
            : "/quran/1"
        }
        className="surface-card group flex flex-col justify-between gap-4 rounded-2xl p-4 transition hover:border-[var(--accent)] sm:flex-row sm:items-center sm:p-5"
      >
        <div className="flex items-start gap-3.5 sm:items-center">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <span className="inline-flex items-center rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
              {lastRead ? "Terakhir Dibaca" : "Mulai Membaca"}
            </span>
            <p className="mt-1 text-base font-bold text-[var(--text)] sm:text-lg">
              {lastRead ? `QS. ${lastRead.surahNama}` : "QS. Al-Fatihah"}
              <span className="ml-2 text-sm font-normal text-[var(--text-muted)]">
                ·{" "}
                {lastRead
                  ? `Ayat ${lastRead.ayahNomor}`
                  : "Pembukaan · 7 Ayat"}
              </span>
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 self-end rounded-xl bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--accent)] transition group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-foreground)] sm:self-center">
          <span>{lastRead ? "Lanjutkan" : "Baca Sekarang"}</span>
          <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
        </span>
      </Link>

      {/* Menu Ibadah Berkategori */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[var(--text)]">
              Menu Ibadah
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Pilih kategori fitur agar lebih cepat menemukan amalan harian
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter kategori menu"
            className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === "all"}
              onClick={() => setActiveCategory("all")}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                activeCategory === "all"
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
              }`}
            >
              Semua
            </button>
            {NAV_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  activeCategory === cat.id
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
                }`}
              >
                {cat.shortTitle}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          {visibleCategories.map((cat) => (
            <div key={cat.id} className="space-y-2.5">
              <div className="flex flex-col gap-0.5 px-0.5 sm:flex-row sm:items-baseline sm:justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                  {cat.title}
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  {cat.subtitle}
                </p>
              </div>

              {activeCategory !== "all" ? (
                <div className="surface-card divide-y divide-[var(--border)]/70 overflow-hidden rounded-2xl">
                  {cat.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="group flex items-center gap-3.5 px-4 py-3.5 transition hover:bg-[var(--surface-muted)]/50"
                      >
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            item.accent === "gold"
                              ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                              : "bg-[var(--accent-soft)] text-[var(--accent)]"
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
                            {item.label}
                          </p>
                          <p className="truncate text-xs text-[var(--text-muted)]">
                            {item.description}
                          </p>
                        </div>
                        {item.badge && (
                          <span className="shrink-0 rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                            {item.badge}
                          </span>
                        )}
                        <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                      </Link>
                    );
                  })}
                </div>
              ) : cat.items.length === 1 ? (
                <Link
                  href={cat.items[0].href}
                  className="surface-card group flex items-center gap-3.5 rounded-2xl p-3.5 transition hover:border-[var(--accent)] sm:p-4"
                >
                  {(() => {
                    const single = cat.items[0];
                    const Icon = single.icon;
                    return (
                      <>
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            single.accent === "gold"
                              ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                              : "bg-[var(--accent-soft)] text-[var(--accent)]"
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
                            {single.label}
                          </p>
                          <p className="truncate text-xs text-[var(--text-muted)]">
                            {single.description}
                          </p>
                        </div>
                        {single.badge && (
                          <span className="shrink-0 rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                            {single.badge}
                          </span>
                        )}
                        <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                      </>
                    );
                  })()}
                </Link>
              ) : (
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  {cat.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="surface-card group flex flex-col items-center rounded-2xl p-3 text-center transition hover:border-[var(--accent)] sm:items-start sm:justify-between sm:p-4 sm:text-left"
                      >
                        <div className="flex w-full items-center justify-center sm:justify-between sm:gap-2">
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                              item.accent === "gold"
                                ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                                : "bg-[var(--accent-soft)] text-[var(--accent)]"
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          {item.badge && (
                            <span className="hidden rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-muted)] sm:inline-flex">
                              {item.badge}
                            </span>
                          )}
                        </div>

                        <div className="mt-2 w-full sm:mt-3">
                          <p className="text-xs font-bold leading-tight text-[var(--text)] group-hover:text-[var(--accent)] sm:hidden">
                            {item.shortLabel}
                          </p>
                          {item.badge && (
                            <p className="mt-0.5 text-[10px] font-medium text-[var(--text-muted)] sm:hidden">
                              {item.badge}
                            </p>
                          )}
                          <p className="hidden text-sm font-semibold text-[var(--text)] group-hover:text-[var(--accent)] sm:block">
                            {item.label}
                          </p>
                          <p className="mt-0.5 hidden text-xs leading-snug text-[var(--text-muted)] sm:block">
                            {item.description}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Ayat Pilihan Harian */}
      <section className="surface-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--gold)]">
            Renungan Ayat Hari Ini
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <SpeakButton
              item={{
                id: `daily-verse-${dailyVerse.surah}-${dailyVerse.ayat}`,
                label: `QS. ${dailyVerse.surahName}: ${dailyVerse.ayat}`,
                arabicText: dailyVerse.arab,
                directAudioUrl: getQariAyahAudioUrl(
                  qariId,
                  dailyVerse.surah,
                  dailyVerse.ayat
                ),
              }}
              label="Dengar"
            />
            <button
              type="button"
              onClick={handleCopyVerse}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
            >
              {copied ? (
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
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Kartu PNG</span>
            </button>
            <Link
              href={`/quran/${dailyVerse.surah}#ayat-${dailyVerse.ayat}`}
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)] transition hover:opacity-90"
            >
              <span>Buka QS. {dailyVerse.surahName}: {dailyVerse.ayat}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <p className="font-arabic mt-4 text-right text-2xl leading-loose text-[var(--text)] sm:text-3xl">
          {dailyVerse.arab}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
          &ldquo;{dailyVerse.arti}&rdquo;
        </p>
      </section>

      <MoodGuidanceSection />

      <SituationalDoaSection />

      {hydrated && !isNativePlatform() && (
        <section className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border-amber-500/30 p-4 sm:p-5">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-[var(--gold)]">
              <Smartphone className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[var(--text)]">
                Tersedia Aplikasi Android APK Resmi AUDIRA QSH
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Nikmati pengalaman ibadah offline-first, adzan otomatis, dan getar tasbih dengan verifikasi SHA-256 &amp; lisensi resmi.
              </p>
            </div>
          </div>
          <Link
            href="/unduh"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-foreground)] transition hover:bg-[var(--accent-hover)]"
          >
            <span>Unduh APK &amp; Lisensi</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>
      )}

      <ShareAyahModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        surahName={dailyVerse.surahName}
        surahNumber={dailyVerse.surah}
        ayahNumber={dailyVerse.ayat}
        arabicText={dailyVerse.arab}
        translationText={dailyVerse.arti}
      />
    </div>
  );
}

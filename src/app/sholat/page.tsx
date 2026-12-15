"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  BellOff,
  BookMarked,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Loader2,
  MapPin,
  MoonStar,
  Navigation,
  Play,
  Radio,
  Search,
  SlidersHorizontal,
  Square,
  Volume2,
} from "lucide-react";
import {
  ADZAN_LINES,
  ADZAN_MUADZIN_LIST,
  DOA_SETELAH_ADZAN,
  FAJR_ADZAN_TRACK,
  getAdzanAudioTrack,
  type FardhuPrayerKey,
} from "@/data/adzan-data";
import { INDONESIA_CITIES } from "@/data/indonesia-cities";
import { AudioWaveBars } from "@/components/RecitationVisuals";
import { SpeakButton } from "@/components/SpeakButton";
import {
  cancelNativePrayerNotifications,
  getCurrentPositionNative,
  isNativePlatform,
  syncNativePrayerNotifications,
} from "@/lib/native-bridge";
import { isMuadzinFree } from "@/lib/entitlements";
import { useHydrated } from "@/lib/use-hydrated";
import {
  playPrayerReminderSound,
  type ReminderSoundMode,
} from "@/lib/adzan-sound";
import {
  PRAYER_METHOD_OPTIONS,
  calculateDailySchedule,
  formatGregorianDate,
  formatPrayerTime,
  getHijriDate,
  getMonthlyPrayerTimes,
  getNextPrayer,
  getTzLabel,
  scheduleToRows,
  type PrayerMadhabId,
  type PrayerMethodId,
} from "@/lib/prayer-calc";
import { useAdzanStore } from "@/stores/adzanStore";
import { isProActive, useAuthStore } from "@/stores/authStore";
import { useLocationStore } from "@/stores/locationStore";
import { useSettingsStore } from "@/stores/settingsStore";

type TabView = "harian" | "bulanan" | "hijriah" | "adzan";

const ISLAMIC_MAJOR_EVENTS = [
  { date: "1 Muharram", name: "Tahun Baru Islam" },
  { date: "10 Muharram", name: "Hari Asyura (Puasa Sunnah)" },
  { date: "12 Rabiul Awal", name: "Maulid Nabi Muhammad SAW" },
  { date: "27 Rajab", name: "Isra Mi'raj" },
  { date: "1 Ramadhan", name: "Awal Puasa Ramadhan" },
  { date: "17 Ramadhan", name: "Nuzulul Qur'an" },
  { date: "1 Syawal", name: "Hari Raya Idul Fitri" },
  { date: "9 Dzulhijjah", name: "Puasa Arafah" },
  { date: "10 Dzulhijjah", name: "Hari Raya Idul Adha" },
];

export default function PrayerSchedulePage() {
  const hydrated = useHydrated();
  const subscription = useAuthStore((s) => s.subscription);
  const openPaywall = useAuthStore((s) => s.openPaywall);
  const activeIsPro = hydrated && isProActive(subscription);
  const {
    cityId,
    cityName,
    province,
    lat,
    lng,
    tz,
    isAutoGps,
    setCity,
    setGpsLocation,
  } = useLocationStore();
  const {
    prayerNotificationEnabled,
    reminderSound,
    adzanMuadzin,
    useFajrAdzan,
    playDuaAfterAdzan,
    prayerAlerts,
    prayerMethod,
    prayerMadhab,
    hijriOffsetDays,
    setPrayerNotificationEnabled,
    setReminderSound,
    setAdzanMuadzin,
    setUseFajrAdzan,
    setPlayDuaAfterAdzan,
    togglePrayerAlert,
    setPrayerMethod,
    setPrayerMadhab,
    setHijriOffsetDays,
  } = useSettingsStore();

  const activeCityId = hydrated ? cityId : "jakarta";
  const activeCityName = hydrated ? cityName : "Jakarta Pusat";
  const activeProvince = hydrated ? province : "DKI Jakarta";
  const activeLat = hydrated ? lat : -6.1754;
  const activeLng = hydrated ? lng : 106.8272;
  const activeTz = hydrated ? tz : "Asia/Jakarta";
  const activeIsAutoGps = hydrated ? isAutoGps : false;
  const activePrayerNotificationEnabled = hydrated
    ? prayerNotificationEnabled
    : false;
  const activeReminderSound = hydrated ? reminderSound : "adzan";
  const activeAdzanMuadzin = hydrated ? adzanMuadzin : "makkah";
  const activeUseFajrAdzan = hydrated ? useFajrAdzan : true;
  const activePlayDuaAfterAdzan = hydrated ? playDuaAfterAdzan : true;
  const activePrayerAlerts = hydrated ? prayerAlerts : undefined;
  const activePrayerMethod: PrayerMethodId = hydrated ? prayerMethod : "kemenag";
  const activePrayerMadhab: PrayerMadhabId = hydrated ? prayerMadhab : "shafi";
  const activeHijriOffset = hydrated ? hijriOffsetDays : 0;
  const activeMethodMeta =
    PRAYER_METHOD_OPTIONS.find((m) => m.id === activePrayerMethod) ??
    PRAYER_METHOD_OPTIONS[0];

  const {
    isPlaying: adzanIsPlaying,
    audioUrl: adzanAudioUrl,
    prayerKey: adzanPrayerKey,
    stage: adzanStage,
    startAdzan,
    startDoaAdzan,
    stopAdzan,
  } = useAdzanStore();

  const [now, setNow] = useState<Date | null>(null);
  const [tab, setTab] = useState<TabView>("harian");
  const [cityQuery, setCityQuery] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [audioSettingsOpen, setAudioSettingsOpen] = useState(false);
  const [hisabSettingsOpen, setHisabSettingsOpen] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Month cursor for Hijri/Monthly calendar
  const [calendarOffset, setCalendarOffset] = useState(0);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const currentYear = now ? now.getFullYear() : 2026;
  const currentMonth = now ? now.getMonth() : 0;
  const currentDay = now ? now.getDate() : 1;
  const isMounted = now !== null;
  const tzLabel = getTzLabel(activeTz);

  const schedule = now
    ? calculateDailySchedule(activeLat, activeLng, now, activeTz, {
        method: activePrayerMethod,
        madhab: activePrayerMadhab,
      })
    : null;
  const rows = schedule ? scheduleToRows(schedule) : [];
  const nextPrayer = now
    ? getNextPrayer(activeLat, activeLng, now, activeTz, {
        method: activePrayerMethod,
        madhab: activePrayerMadhab,
      })
    : null;
  const hijri = now ? getHijriDate(now, activeHijriOffset) : null;

  const monthlyList = useMemo(() => {
    if (!isMounted) return [];
    return getMonthlyPrayerTimes(
      activeLat,
      activeLng,
      currentYear,
      currentMonth,
      { method: activePrayerMethod, madhab: activePrayerMadhab }
    ).map((dayItem) => {
      const dayHijri = getHijriDate(dayItem.date, activeHijriOffset);
      return {
        dayNum: dayItem.date.getDate(),
        dateLabel: dayItem.date.toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
        }),
        sunnahBadge:
          dayHijri.sunnahBadges.length > 0
            ? dayHijri.sunnahBadges[0].replace("Puasa Sunnah ", "")
            : null,
        imsak: formatPrayerTime(dayItem.imsak, activeTz),
        subuh: formatPrayerTime(dayItem.subuh, activeTz),
        dzuhur: formatPrayerTime(dayItem.dzuhur, activeTz),
        ashar: formatPrayerTime(dayItem.ashar, activeTz),
        maghrib: formatPrayerTime(dayItem.maghrib, activeTz),
        isya: formatPrayerTime(dayItem.isya, activeTz),
      };
    });
  }, [
    isMounted,
    activeLat,
    activeLng,
    activeTz,
    currentYear,
    currentMonth,
    activePrayerMethod,
    activePrayerMadhab,
    activeHijriOffset,
  ]);

  // Calendar grid cells for selected month offset
  const calendarData = useMemo(() => {
    if (!isMounted) {
      return { title: "Memuat kalender...", hijriSubtitle: "", cells: [] };
    }
    const viewDate = new Date(currentYear, currentMonth + calendarOffset, 1);
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // Monday = 0 .. Sunday = 6
    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;

    const cells: Array<{
      day: number;
      date: Date;
      hijriDay: number;
      hijriMonth: string;
      sunnahBadges: string[];
      isToday: boolean;
    } | null> = [];

    for (let i = 0; i < firstWeekday; i++) {
      cells.push(null);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(year, month, d, 12, 0, 0);
      const h = getHijriDate(dateObj, activeHijriOffset);
      const isToday =
        year === currentYear &&
        month === currentMonth &&
        d === currentDay;
      cells.push({
        day: d,
        date: dateObj,
        hijriDay: h.day,
        hijriMonth: h.monthName,
        sunnahBadges: h.sunnahBadges,
        isToday,
      });
    }

    const title = new Intl.DateTimeFormat("id-ID", {
      month: "long",
      year: "numeric",
    }).format(viewDate);

    const midHijri = getHijriDate(
      new Date(year, month, 15, 12, 0, 0),
      activeHijriOffset
    );

    return { title, hijriSubtitle: `${midHijri.monthName} ${midHijri.year} H`, cells };
  }, [
    isMounted,
    currentYear,
    currentMonth,
    currentDay,
    calendarOffset,
    activeHijriOffset,
  ]);

  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return INDONESIA_CITIES;
    return INDONESIA_CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.province.toLowerCase().includes(q)
    );
  }, [cityQuery]);

  const handleUseGps = async () => {
    setGpsLoading(true);
    setStatusMessage(null);
    try {
      const coords = await getCurrentPositionNative();
      setGpsLocation(coords.lat, coords.lng, "Lokasi GPS Saat Ini");
      setPickerOpen(false);
    } catch (err) {
      setStatusMessage(
        err instanceof Error && err.message
          ? err.message
          : "Izin lokasi ditolak atau gagal mendapatkan koordinat."
      );
    } finally {
      setGpsLoading(false);
    }
  };

  const handleToggleNotification = async () => {
    if (activePrayerNotificationEnabled) {
      setPrayerNotificationEnabled(false);
      await cancelNativePrayerNotifications();
      setStatusMessage("Pengingat jadwal sholat dinonaktifkan.");
      return;
    }

    if (isNativePlatform()) {
      const ok = await syncNativePrayerNotifications({
        lat,
        lng,
        tz,
        cityName,
        prayerAlerts,
        reminderSound,
        adzanMuadzin,
        useFajrAdzan,
        proUnlocked: activeIsPro,
        prayerMethod,
        prayerMadhab,
      });
      if (ok) {
        setPrayerNotificationEnabled(true);
        setStatusMessage(
          "Notifikasi sholat native Android aktif untuk jadwal 14 hari ke depan."
        );
      } else {
        setPrayerNotificationEnabled(false);
        setStatusMessage(
          "Izin notifikasi Android belum diberikan. Aktifkan izin notifikasi di Setelan Android untuk notifikasi latar belakang."
        );
      }
      return;
    }

    setPrayerNotificationEnabled(true);
    if (typeof window !== "undefined" && "Notification" in window) {
      try {
        if (Notification.permission === "default") {
          const perm = await Promise.resolve(Notification.requestPermission());
          if (perm === "granted") {
            setStatusMessage(
              "Pengingat Adzan & notifikasi browser aktif selama tab terbuka."
            );
            return;
          }
        } else if (Notification.permission === "granted") {
          setStatusMessage(
            "Pengingat Adzan & notifikasi browser aktif selama tab terbuka."
          );
          return;
        }
      } catch {
        // Ignore browser Notification API error
      }
    }
    setStatusMessage(
      "Pengingat suara Adzan dalam aplikasi aktif (izin pop-up notifikasi browser opsional)."
    );
  };

  const handlePlayPrayerAdzan = (
    key: FardhuPrayerKey | "preview",
    label: string,
    forceFajr?: boolean
  ): boolean => {
    if (adzanIsPlaying && adzanPrayerKey === key) {
      stopAdzan();
      return false;
    }
    const isSubuh = forceFajr ?? key === "subuh";
    const resolvedMuadzin = activeIsPro ? adzanMuadzin : "makkah";
    const resolvedFajr = activeIsPro && useFajrAdzan;
    const track = getAdzanAudioTrack(resolvedMuadzin, isSubuh, resolvedFajr);
    startAdzan({
      prayerKey: key,
      prayerLabel: label,
      cityName,
      muadzinName: track.name,
      audioUrl: track.audioUrl,
      isFajr: track.isFajr,
      autoDuaAfter: playDuaAfterAdzan,
      openOverlay: true,
    });
    return true;
  };

  const handleTestReminder = () => {
    if (activeReminderSound === "adzan") {
      const started = handlePlayPrayerAdzan(
        "preview",
        "Uji Kumandang Adzan",
        false
      );
      setStatusMessage(
        started
          ? "Memutar kumandang Adzan Muadzin sungguhan..."
          : "Kumandang Adzan dihentikan."
      );
      return;
    }

    playPrayerReminderSound(activeReminderSound);
    if (
      nextPrayer &&
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      try {
        new Notification(`Tes Pengingat Sholat — ${activeCityName}`, {
          body: `Berikutnya: ${nextPrayer.label} pukul ${formatPrayerTime(
            nextPrayer.time,
            activeTz
          )} ${tzLabel}.`,
          icon: "/icons/icon-192.svg",
        });
      } catch {
        // Ignore on Android WebView where Notification constructor is disallowed
      }
    }
    setStatusMessage(
      activeReminderSound === "silent"
        ? "Mode suara saat ini Hening. Pilih Adzan Sungguhan atau Melodi Lembut untuk uji suara."
        : "Suara pengingat melodi lembut diputar."
    );
  };

  const monthName = now
    ? new Intl.DateTimeFormat("id-ID", {
        month: "long",
        year: "numeric",
      }).format(now)
    : "Bulan Ini";

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Jadwal Sholat
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {now ? formatGregorianDate(now) : "Memuat tanggal..."}
            {hijri ? ` · ${hijri.formatted}` : ""}
          </p>
        </div>

        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={handleToggleNotification}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              activePrayerNotificationEnabled
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]"
            }`}
          >
            {activePrayerNotificationEnabled ? (
              <>
                <Bell className="h-3.5 w-3.5" />
                <span>Pengingat Aktif</span>
              </>
            ) : (
              <>
                <BellOff className="h-3.5 w-3.5" />
                <span>Aktifkan Pengingat</span>
              </>
            )}
          </button>

          <Link
            href="/panduan-sholat"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)]"
          >
            <BookMarked className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Tata Cara Sholat</span>
          </Link>

          <Link
            href="/kiblat"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)]"
          >
            <Compass className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Kompas Kiblat</span>
          </Link>
        </div>
      </header>

      {statusMessage && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-xs font-medium text-[var(--text)]">
          {statusMessage}
        </div>
      )}

      {/* Countdown Banner (above the fold) */}
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--accent)] p-5 text-[var(--accent-foreground)] shadow-md">
        <p className="text-xs font-semibold uppercase tracking-wider opacity-85">
          Waktu Sholat Berikutnya
        </p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <span className="text-2xl font-bold">
              {nextPrayer ? nextPrayer.label : "--"}
            </span>
            <span className="ml-2 text-sm opacity-85">
              {nextPrayer
                ? `${formatPrayerTime(nextPrayer.time, activeTz)} ${tzLabel} ${
                    nextPrayer.isTomorrow ? "(Besok)" : ""
                  }`
                : tzLabel}
            </span>
          </div>
          <span className="tabular-nums text-3xl font-bold tracking-tight">
            {nextPrayer ? nextPrayer.formattedCountdown : "--:--:--"}
          </span>
        </div>
      </section>

      {/* Compact Location & Audio Control Card */}
      <section className="surface-card space-y-3.5 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <MapPin className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-bold text-[var(--text)]">
                  {activeCityName} {activeIsAutoGps ? "(GPS)" : ""}
                </p>
                <span className="shrink-0 rounded-md bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--gold)]">
                  {tzLabel}
                </span>
              </div>
              <p className="truncate text-xs text-[var(--text-muted)]">
                {activeProvince} · {activeMethodMeta.shortLabel} ({activePrayerMadhab === "hanafi" ? "Hanafi" : "Syafi'i"})
                {activeHijriOffset !== 0 ? ` · Hijriah ${activeHijriOffset > 0 ? `+${activeHijriOffset}` : activeHijriOffset}h` : ""}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleUseGps}
              disabled={gpsLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)]"
            >
              {gpsLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Navigation className="h-3.5 w-3.5 text-[var(--accent)]" />
              )}
              <span>GPS</span>
            </button>
            <button
              type="button"
              onClick={() => setPickerOpen((v) => !v)}
              className="rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-foreground)]"
            >
              {pickerOpen ? "Tutup Kota" : "Ganti Kota"}
            </button>
          </div>
        </div>

        {/* Compact 1-line Audio Summary + Toggle Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
          <div className="flex min-w-0 items-center gap-2 text-xs">
            <Volume2 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            <span className="truncate font-semibold text-[var(--text)]">
              {activeReminderSound === "adzan"
                ? `Adzan (${
                    ADZAN_MUADZIN_LIST.find((m) => m.id === activeAdzanMuadzin)
                      ?.name ?? "Muadzin"
                  })`
                : activeReminderSound === "chime"
                ? "Suara: Melodi Lembut"
                : "Suara: Hening"}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handleTestReminder}
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-foreground)] hover:opacity-90"
            >
              {adzanIsPlaying && adzanPrayerKey === "preview" ? (
                <>
                  <Square className="h-3 w-3 fill-current" />
                  <span>Hentikan</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" />
                  <span>
                    {activeReminderSound === "adzan" ? "Putar Adzan" : "Tes Suara"}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setAudioSettingsOpen((v) => !v);
                setHisabSettingsOpen(false);
              }}
              aria-expanded={audioSettingsOpen}
              className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                audioSettingsOpen
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Atur Audio</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  audioSettingsOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => {
                setHisabSettingsOpen((v) => !v);
                setAudioSettingsOpen(false);
              }}
              aria-expanded={hisabSettingsOpen}
              className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                hisabSettingsOpen
                  ? "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--gold)]"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]"
              }`}
            >
              <MoonStar className="h-3.5 w-3.5" />
              <span>Hisab &amp; Hijriah</span>
            </button>
          </div>
        </div>

        {/* Collapsible Hisab & Hijriah Panel */}
        {hisabSettingsOpen && (
          <div className="space-y-3 border-t border-[var(--border)]/70 pt-3 text-xs">
            <div className="space-y-1.5">
              <p className="font-semibold text-[var(--text-muted)]">
                Metode Hisab Jadwal Sholat:
              </p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {PRAYER_METHOD_OPTIONS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPrayerMethod(m.id)}
                    className={`rounded-xl border px-3 py-2 text-left transition ${
                      activePrayerMethod === m.id
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
                    }`}
                  >
                    <p className="font-bold">{m.label}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {m.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)]/60 pt-2.5">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[var(--text-muted)]">
                  Mazhab Ashar:
                </span>
                {(
                  [
                    { id: "shafi", label: "Syafi'i / Jumhur" },
                    { id: "hanafi", label: "Hanafi" },
                  ] as const
                ).map((mz) => (
                  <button
                    key={mz.id}
                    type="button"
                    onClick={() => setPrayerMadhab(mz.id)}
                    className={`rounded-lg border px-2.5 py-1 font-semibold transition ${
                      activePrayerMadhab === mz.id
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)]"
                    }`}
                  >
                    {mz.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-[var(--text-muted)]">
                  Koreksi Hijriah:
                </span>
                {[-2, -1, 0, 1, 2].map((offset) => (
                  <button
                    key={offset}
                    type="button"
                    onClick={() => setHijriOffsetDays(offset)}
                    className={`rounded-lg border px-2 py-1 font-semibold tabular-nums transition ${
                      activeHijriOffset === offset
                        ? "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--gold)]"
                        : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)]"
                    }`}
                  >
                    {offset > 0 ? `+${offset}` : offset}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Collapsible Audio Preference Panel */}
        {audioSettingsOpen && (
          <div className="space-y-3 border-t border-[var(--border)]/70 pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                Mode Pengingat:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: "adzan", label: "Adzan Sungguhan" },
                    { id: "chime", label: "Melodi Lembut" },
                    { id: "silent", label: "Hening" },
                  ] as Array<{ id: ReminderSoundMode; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setReminderSound(opt.id)}
                    className={`rounded-xl border px-2.5 py-1 text-xs font-semibold transition ${
                      activeReminderSound === opt.id
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--border)] text-[var(--text-muted)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
                {activeReminderSound === "adzan" && (
                  <button
                    type="button"
                    onClick={() =>
                      handlePlayPrayerAdzan(
                        "subuh",
                        "Simulasi Adzan Subuh",
                        true
                      )
                    }
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)]"
                  >
                    Simulasi Subuh
                  </button>
                )}
              </div>
            </div>

            {activeReminderSound === "adzan" && (
              <div className="space-y-2.5 rounded-xl bg-[var(--bg)] p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--text)]">
                    Muadzin Utama:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {ADZAN_MUADZIN_LIST.map((m) => {
                      const locked = !isMuadzinFree(m.id) && !activeIsPro;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            if (locked) {
                              openPaywall("all_muadzin");
                              return;
                            }
                            setAdzanMuadzin(m.id);
                          }}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-semibold transition ${
                            activeAdzanMuadzin === m.id
                              ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                              : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]"
                          }`}
                        >
                          <span>{m.name}</span>
                          {locked && (
                            <span className="rounded-full bg-[var(--gold)] px-1.5 py-0.2 text-[9px] font-bold text-[#171204]">
                              PRO
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 border-t border-[var(--border)]/60 pt-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[var(--text)]">
                    <input
                      type="checkbox"
                      checked={activeIsPro && activeUseFajrAdzan}
                      onChange={(e) => {
                        if (e.target.checked && !activeIsPro) {
                          openPaywall("all_muadzin");
                          return;
                        }
                        setUseFajrAdzan(e.target.checked);
                      }}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                    <span>Adzan Subuh Khusus (Mishary Alafasy · Tatswib)</span>
                    {!activeIsPro && (
                      <span className="rounded-full bg-[var(--gold)] px-1.5 py-0.5 text-[9px] font-bold text-[#171204]">
                        PRO
                      </span>
                    )}
                  </label>

                  <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[var(--text)]">
                    <input
                      type="checkbox"
                      checked={activePlayDuaAfterAdzan}
                      onChange={(e) => setPlayDuaAfterAdzan(e.target.checked)}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                    <span>Lanjut Doa Setelah Adzan otomatis</span>
                  </label>
                </div>
              </div>
            )}
          </div>
        )}

        {pickerOpen && (
          <div className="border-t border-[var(--border)] pt-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                placeholder="Cari kota atau provinsi..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2.5 pl-9 pr-3 text-sm focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="mt-3 grid max-h-60 gap-2 overflow-y-auto sm:grid-cols-2 md:grid-cols-3">
              {filteredCities.map((c) => {
                const active = !activeIsAutoGps && activeCityId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setCity(c);
                      setPickerOpen(false);
                    }}
                    className={`rounded-xl border px-3 py-2 text-left transition ${
                      active
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--border)] hover:bg-[var(--surface-muted)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-bold">{c.name}</p>
                      <span className="text-[10px] font-semibold text-[var(--text-muted)]">
                        {getTzLabel(c.tz)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {c.province}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Tabs Harian vs Bulanan vs Kalender Hijriah */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-[var(--border)] pb-3">
        <button
          type="button"
          onClick={() => setTab("harian")}
          className={`shrink-0 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === "harian"
              ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
              : "bg-[var(--surface)] text-[var(--text-muted)]"
          }`}
        >
          Jadwal Hari Ini
        </button>
        <button
          type="button"
          onClick={() => setTab("bulanan")}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === "bulanan"
              ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
              : "bg-[var(--surface)] text-[var(--text-muted)]"
          }`}
        >
          <CalendarDays className="h-4 w-4" />
          <span>Bulanan ({monthName})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("hijriah")}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === "hijriah"
              ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
              : "bg-[var(--surface)] text-[var(--text-muted)]"
          }`}
        >
          <MoonStar className="h-4 w-4" />
          <span>Kalender Hijriah</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("adzan")}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === "adzan"
              ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
              : "bg-[var(--surface)] text-[var(--text-muted)]"
          }`}
        >
          <Radio className="h-4 w-4" />
          <span>Adzan &amp; Doa</span>
        </button>
      </div>

      {tab === "harian" ? (
        <section className="surface-card overflow-hidden rounded-2xl">
          <div className="divide-y divide-[var(--border)]">
            {rows.map((row) => {
              const isNext =
                nextPrayer?.key === row.key && !nextPrayer?.isTomorrow;
              const fardhuKey = row.isFardhu
                ? (row.key as FardhuPrayerKey)
                : null;
              const alertEnabled = fardhuKey
                ? activePrayerAlerts?.[fardhuKey] !== false
                : false;
              const isRowPlayingAdzan =
                fardhuKey !== null &&
                adzanIsPlaying &&
                adzanPrayerKey === fardhuKey;
              return (
                <div
                  key={row.key}
                  className={`flex items-center justify-between gap-2 px-4 py-3.5 sm:px-5 sm:py-4 ${
                    isNext ? "bg-[var(--accent-soft)]" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        isNext
                          ? "bg-[var(--accent)]"
                          : row.isFardhu
                          ? "bg-[var(--gold)]"
                          : "bg-[var(--border)]"
                      }`}
                    />
                    <div>
                      <p
                        className={`text-sm font-bold ${
                          isNext ? "text-[var(--accent)]" : "text-[var(--text)]"
                        }`}
                      >
                        {row.label}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {!row.isFardhu
                          ? "Waktu pendamping"
                          : !alertEnabled
                          ? "Alarm dimatikan"
                          : fardhuKey === "subuh" && activeUseFajrAdzan
                          ? "Adzan Subuh Tatswib"
                          : "Alarm adzan aktif"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3">
                    <span
                      className={`tabular-nums text-base font-bold ${
                        isNext ? "text-[var(--accent)]" : "text-[var(--text)]"
                      }`}
                    >
                      {formatPrayerTime(row.time, activeTz)}{" "}
                      <span className="text-xs font-medium text-[var(--text-muted)]">
                        {tzLabel}
                      </span>
                    </span>

                    {fardhuKey && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            handlePlayPrayerAdzan(
                              fardhuKey,
                              `Adzan ${row.label}`
                            )
                          }
                          aria-label={`${
                            isRowPlayingAdzan ? "Hentikan" : "Putar"
                          } Adzan ${row.label}`}
                          title={`Putar Adzan ${row.label}`}
                          className={`flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                            isRowPlayingAdzan
                              ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                              : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          }`}
                        >
                          {isRowPlayingAdzan ? (
                            <AudioWaveBars active size="xs" tone="light" />
                          ) : (
                            <Play className="h-3.5 w-3.5 translate-x-0.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => togglePrayerAlert(fardhuKey)}
                          aria-pressed={alertEnabled}
                          aria-label={`${
                            alertEnabled ? "Matikan" : "Nyalakan"
                          } pengingat ${row.label}`}
                          title={
                            alertEnabled
                              ? `Matikan pengingat ${row.label}`
                              : `Nyalakan pengingat ${row.label}`
                          }
                          className={`flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                            alertEnabled
                              ? "border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]"
                              : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] opacity-60"
                          }`}
                        >
                          {alertEnabled ? (
                            <Bell className="h-3.5 w-3.5" />
                          ) : (
                            <BellOff className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : tab === "bulanan" ? (
        <section className="surface-card overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)]">
              <tr>
                <th className="px-3 py-3 font-semibold">Tanggal</th>
                <th className="px-3 py-3 font-semibold">Imsak ({tzLabel})</th>
                <th className="px-3 py-3 font-semibold">Subuh</th>
                <th className="px-3 py-3 font-semibold">Dzuhur</th>
                <th className="px-3 py-3 font-semibold">Ashar</th>
                <th className="px-3 py-3 font-semibold">Maghrib</th>
                <th className="px-3 py-3 font-semibold">Isya</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] tabular-nums">
              {monthlyList.map((dayItem) => {
                const isToday = now ? dayItem.dayNum === currentDay : false;
                return (
                  <tr
                    key={dayItem.dayNum}
                    className={
                      isToday
                        ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                        : "hover:bg-[var(--surface-muted)]/60"
                    }
                  >
                    <td className="px-3 py-2.5">
                      <div>
                        <span>{dayItem.dateLabel}</span>
                        {dayItem.sunnahBadge && (
                          <span className="ml-1.5 rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--gold)]">
                            {dayItem.sunnahBadge}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2.5">{dayItem.imsak}</td>
                    <td className="px-3 py-2.5">{dayItem.subuh}</td>
                    <td className="px-3 py-2.5">{dayItem.dzuhur}</td>
                    <td className="px-3 py-2.5">{dayItem.ashar}</td>
                    <td className="px-3 py-2.5">{dayItem.maghrib}</td>
                    <td className="px-3 py-2.5">{dayItem.isya}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ) : tab === "hijriah" ? (
        <div className="space-y-5">
          {/* Hijri Calendar Grid */}
          <section className="surface-card rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 pb-4">
              <div>
                <h2 className="text-base font-bold">{calendarData.title}</h2>
                <p className="text-xs font-medium text-[var(--gold)]">
                  {calendarData.hijriSubtitle}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCalendarOffset((v) => v - 1)}
                  aria-label="Bulan sebelumnya"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] hover:bg-[var(--surface-muted)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarOffset(0)}
                  className="rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--surface-muted)]"
                >
                  Hari Ini
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarOffset((v) => v + 1)}
                  aria-label="Bulan berikutnya"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] hover:bg-[var(--surface-muted)]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[var(--text-muted)] sm:gap-1.5">
              {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => (
                <div key={d} className="py-1.5">
                  {d}
                </div>
              ))}
            </div>

            <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-1.5">
              {calendarData.cells.map((cell, idx) => {
                if (!cell) {
                  return <div key={`empty-${idx}`} className="min-h-14 sm:min-h-16" />;
                }
                const isAyyamulBidh = cell.hijriDay >= 13 && cell.hijriDay <= 15;
                const isMonThu =
                  cell.date.getDay() === 1 || cell.date.getDay() === 4;
                return (
                  <div
                    key={cell.day}
                    className={`flex min-h-14 flex-col justify-between rounded-xl border p-1 text-left sm:min-h-16 sm:p-2 ${
                      cell.isToday
                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                        : isAyyamulBidh
                        ? "border-[var(--gold)] bg-[var(--gold-soft)]/70"
                        : "border-[var(--border)] bg-[var(--bg)]"
                    }`}
                  >
                    <span className="tabular-nums text-xs font-bold">
                      {cell.day}
                    </span>
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`tabular-nums text-[10px] font-semibold ${
                          cell.isToday
                            ? "opacity-90"
                            : "text-[var(--text-muted)]"
                        }`}
                      >
                        {cell.hijriDay}
                        <span className="hidden sm:inline"> H</span>
                      </span>
                      {(isAyyamulBidh || isMonThu) && !cell.isToday && (
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isAyyamulBidh
                              ? "bg-[var(--gold)]"
                              : "bg-[var(--accent)]"
                          }`}
                          title={
                            isAyyamulBidh
                              ? "Ayyamul Bidh"
                              : "Puasa Sunnah Senin/Kamis"
                          }
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap gap-4 border-t border-[var(--border)] pt-3 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--gold)]" />
                Ayyamul Bidh (13–15 H)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
                Puasa Sunnah Senin / Kamis
              </span>
            </div>
          </section>

          {/* Islamic Major Dates */}
          <section className="surface-card rounded-2xl p-5">
            <h3 className="text-sm font-bold">Hari Besar Islam (Kalender Hijriah)</h3>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {ISLAMIC_MAJOR_EVENTS.map((ev) => (
                <div
                  key={ev.date}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-xs"
                >
                  <span className="font-semibold text-[var(--text)]">
                    {ev.name}
                  </span>
                  <span className="font-bold text-[var(--gold)]">{ev.date}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Pilihan Suara Muadzin Asli */}
          <section className="space-y-3">
            <div>
              <h2 className="text-base font-bold text-[var(--text)]">
                Pilihan Suara Adzan Muadzin
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Audio MP3 asli tersimpan lokal sehingga langsung berbunyi jernih saat diputar.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {ADZAN_MUADZIN_LIST.map((m) => {
                const isSelected = activeAdzanMuadzin === m.id;
                const isPlayingTrack =
                  adzanIsPlaying && adzanAudioUrl === m.audioUrl;
                return (
                  <article
                    key={m.id}
                    className={`surface-card flex flex-col justify-between rounded-2xl p-4 transition ${
                      isSelected
                        ? "border-[var(--accent)] ring-1 ring-[var(--accent)]/30"
                        : ""
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-[var(--text)]">
                            {m.name}
                          </p>
                          <p className="text-[11px] font-medium text-[var(--gold)]">
                            {m.origin}
                          </p>
                        </div>
                        {isSelected && (
                          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                        {m.description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (isPlayingTrack) {
                            stopAdzan();
                          } else {
                            startAdzan({
                              prayerKey: "preview",
                              prayerLabel: `Pratinjau ${m.name}`,
                              cityName,
                              muadzinName: m.name,
                              audioUrl: m.audioUrl,
                              isFajr: false,
                              autoDuaAfter: false,
                              openOverlay: false,
                            });
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-foreground)]"
                      >
                        {isPlayingTrack ? (
                          <>
                            <AudioWaveBars active size="xs" tone="light" />
                            <span>Hentikan</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" />
                            <span>Dengar</span>
                          </>
                        )}
                      </button>

                      {!isSelected && (
                        <button
                          type="button"
                          onClick={() => {
                            setAdzanMuadzin(m.id);
                            setReminderSound("adzan");
                          }}
                          className="rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          Jadikan Default
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}

              {/* Kartu Khusus Adzan Subuh */}
              <article className="surface-card flex flex-col justify-between rounded-2xl border-[var(--gold)]/40 p-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[var(--text)]">
                        {FAJR_ADZAN_TRACK.name}
                      </p>
                      <p className="text-[11px] font-medium text-[var(--gold)]">
                        {FAJR_ADZAN_TRACK.origin}
                      </p>
                    </div>
                    <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--gold)]">
                      {activeUseFajrAdzan ? "Otomatis Saat Subuh" : "Opsional"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                    {FAJR_ADZAN_TRACK.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        adzanIsPlaying &&
                        adzanAudioUrl === FAJR_ADZAN_TRACK.audioUrl
                      ) {
                        stopAdzan();
                      } else {
                        startAdzan({
                          prayerKey: "subuh",
                          prayerLabel: "Pratinjau Adzan Subuh",
                          cityName,
                          muadzinName: FAJR_ADZAN_TRACK.name,
                          audioUrl: FAJR_ADZAN_TRACK.audioUrl,
                          isFajr: true,
                          autoDuaAfter: false,
                          openOverlay: false,
                        });
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-foreground)]"
                  >
                    {adzanIsPlaying &&
                    adzanAudioUrl === FAJR_ADZAN_TRACK.audioUrl ? (
                      <>
                        <AudioWaveBars active size="xs" tone="light" />
                        <span>Hentikan</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" />
                        <span>Dengar</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setUseFajrAdzan(!activeUseFajrAdzan)}
                    className="rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {activeUseFajrAdzan ? "Nonaktifkan Subuh" : "Aktifkan Saat Subuh"}
                  </button>
                </div>
              </article>
            </div>
          </section>

          {/* Doa Setelah Adzan */}
          <section className="surface-card rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
              <div>
                <h2 className="text-base font-bold text-[var(--text)]">
                  {DOA_SETELAH_ADZAN.title}
                </h2>
                <p className="text-xs text-[var(--gold)]">
                  {DOA_SETELAH_ADZAN.source}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (
                      adzanIsPlaying &&
                      adzanStage === "doa" &&
                      adzanAudioUrl === DOA_SETELAH_ADZAN.audioUrl
                    ) {
                      stopAdzan();
                    } else {
                      startDoaAdzan();
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-foreground)]"
                >
                  {adzanIsPlaying &&
                  adzanStage === "doa" &&
                  adzanAudioUrl === DOA_SETELAH_ADZAN.audioUrl ? (
                    <>
                      <AudioWaveBars active size="xs" tone="light" />
                      <span>Hentikan Doa</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>Audio Doa Asli</span>
                    </>
                  )}
                </button>
                <SpeakButton
                  item={{
                    id: "doa-setelah-adzan",
                    label: DOA_SETELAH_ADZAN.title,
                    arabicText: DOA_SETELAH_ADZAN.arabic,
                  }}
                  label="Pelafalan Arab"
                />
              </div>
            </div>

            <p className="font-arabic mt-4 text-right text-2xl leading-loose text-[var(--text)]">
              {DOA_SETELAH_ADZAN.arabic}
            </p>
            <p className="mt-3 text-xs italic leading-relaxed text-[var(--accent)] sm:text-sm">
              {DOA_SETELAH_ADZAN.latin}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
              &ldquo;{DOA_SETELAH_ADZAN.translation}&rdquo;
            </p>
          </section>

          {/* Lafaz Adzan & Jawaban Pendengar */}
          <section className="space-y-3">
            <div>
              <h2 className="text-base font-bold text-[var(--text)]">
                Lafaz Adzan Lengkap &amp; Jawaban Pendengar
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Disunnahkan menjawab setiap kalimat muadzin, kecuali pada Hayya &apos;alaṣ-ṣalāh &amp; Hayya &apos;alal-falāḥ dijawab Lā ḥaula wa lā quwwata illā billāh.
              </p>
            </div>

            <div className="space-y-2.5">
              {ADZAN_LINES.map((line) => (
                <article
                  key={line.id}
                  className={`surface-card rounded-2xl p-4 ${
                    line.subuhOnly
                      ? "border-[var(--gold)]/50 bg-[var(--gold-soft)]/35"
                      : ""
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)]">
                      #{line.id} · {line.repeat}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      {line.translation}
                    </span>
                  </div>

                  <p className="font-arabic mt-3 text-right text-2xl leading-loose text-[var(--text)]">
                    {line.arabic}
                  </p>
                  <p className="text-xs italic text-[var(--accent)] sm:text-sm">
                    {line.latin}
                  </p>

                  <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--gold)]">
                      Jawaban Pendengar
                    </p>
                    <p className="font-arabic mt-1 text-right text-lg text-[var(--text)]">
                      {line.response.arabic}
                    </p>
                    <p className="mt-1 text-xs font-medium text-[var(--text)]">
                      {line.response.latin}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {line.response.translation}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

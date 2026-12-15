"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Crown, LayoutGrid, Search, UserCircle2, X } from "lucide-react";
import {
  HOME_NAV_ITEM,
  MOBILE_PRIMARY_TABS,
  NAV_CATEGORIES,
  isSecondaryRoute,
} from "@/data/navigation";
import { getAdzanAudioTrack, type FardhuPrayerKey } from "@/data/adzan-data";
import { useAdzanStore } from "@/stores/adzanStore";
import { isProActive, useAuthStore } from "@/stores/authStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { useLocationStore } from "@/stores/locationStore";
import { useAudioStore } from "@/stores/audioStore";
import { useSpeechStore } from "@/stores/speechStore";
import { playPrayerReminderSound } from "@/lib/adzan-sound";
import { getTodayKey } from "@/lib/db";
import { useHydrated } from "@/lib/use-hydrated";
import {
  cancelNativePrayerNotifications,
  isNativePlatform,
  onNativeAppResume,
  setupNativeBackButton,
  syncNativePrayerNotifications,
  syncStatusBarTheme,
} from "@/lib/native-bridge";
import {
  calculateDailySchedule,
  formatPrayerTime,
  getTzLabel,
} from "@/lib/prayer-calc";
import { AdzanPlayerOverlay } from "@/components/AdzanPlayerOverlay";
import { AudioPlayerBar } from "@/components/AudioPlayerBar";
import { AuthPaywallModal } from "@/components/AuthPaywallModal";
import { SpeechPlayerBar } from "@/components/SpeechPlayerBar";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";

const MENU_SHORTCUTS = NAV_CATEGORIES;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const theme = useSettingsStore((s) => s.theme);
  const prayerNotificationEnabled = useSettingsStore(
    (s) => s.prayerNotificationEnabled
  );
  const reminderSound = useSettingsStore((s) => s.reminderSound);
  const adzanMuadzin = useSettingsStore((s) => s.adzanMuadzin);
  const useFajrAdzan = useSettingsStore((s) => s.useFajrAdzan);
  const playDuaAfterAdzan = useSettingsStore((s) => s.playDuaAfterAdzan);
  const prayerAlerts = useSettingsStore((s) => s.prayerAlerts);
  const prayerMethod = useSettingsStore((s) => s.prayerMethod);
  const prayerMadhab = useSettingsStore((s) => s.prayerMadhab);
  const { lat, lng, tz, cityName } = useLocationStore();
  const hasAudio = useAudioStore((s) => s.surahNomor !== null);
  const hasSpeech = useSpeechStore((s) => s.activeId !== null);
  const hasAdzan = useAdzanStore((s) => Boolean(s.audioUrl));
  const hasAnyPlayer = hasAudio || hasSpeech || hasAdzan;
  const notifiedKeysRef = useRef<Set<string>>(new Set());
  const hydrated = useHydrated();
  const authUser = useAuthStore((s) => s.user);
  const authSubscription = useAuthStore((s) => s.subscription);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const activeAuthUser = hydrated ? authUser : null;
  const activeIsPro = hydrated && isProActive(authSubscription);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuOpenRef = useRef(false);
  menuOpenRef.current = menuOpen;
  const [menuQuery, setMenuQuery] = useState("");

  useEffect(() => {
    setMenuOpen(false);
    setMenuQuery("");
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const filteredCategories = useMemo(() => {
    const q = menuQuery.trim().toLowerCase();
    if (!q) return MENU_SHORTCUTS;
    return MENU_SHORTCUTS.map((cat) => ({
      ...cat,
      items: cat.items.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          cat.title.toLowerCase().includes(q)
      ),
    })).filter((cat) => cat.items.length > 0);
  }, [menuQuery]);

  // Initialize Supabase session listener (no-op in Local mode)
  useEffect(() => {
    const unsubscribe = useAuthStore.getState().initSession();
    return () => {
      unsubscribe();
    };
  }, []);

  // Apply theme attribute to <html> and sync native Android status bar
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    void syncStatusBarTheme(theme);
  }, [theme]);

  // Android hardware back button handling for overlays and navigation
  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | null = null;
    void setupNativeBackButton(() => {
      if (useAuthStore.getState().modalOpen) {
        useAuthStore.getState().closeModal();
        return true;
      }
      if (menuOpenRef.current) {
        setMenuOpen(false);
        return true;
      }
      if (useAudioStore.getState().immersiveOpen) {
        useAudioStore.getState().setImmersiveOpen(false);
        return true;
      }
      if (useAdzanStore.getState().isOverlayOpen) {
        useAdzanStore.getState().setOverlayOpen(false);
        return true;
      }
      return false;
    }).then((fn) => {
      if (disposed) {
        fn();
      } else {
        cleanup = fn;
      }
    });
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  // Register Service Worker for Web PWA offline readiness (skip inside Capacitor APK)
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      !isNativePlatform() &&
      "serviceWorker" in navigator &&
      process.env.NODE_ENV === "production"
    ) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  // Sync / cancel native Android scheduled prayer notifications and refresh on resume
  useEffect(() => {
    if (!isNativePlatform()) return;
    if (!prayerNotificationEnabled) {
      void cancelNativePrayerNotifications();
      return;
    }

    const syncAll = () => {
      const proUnlocked = isProActive(useAuthStore.getState().subscription);
      void syncNativePrayerNotifications({
        lat,
        lng,
        tz,
        cityName,
        prayerAlerts,
        reminderSound,
        adzanMuadzin,
        useFajrAdzan,
        proUnlocked,
        prayerMethod,
        prayerMadhab,
      });
    };

    syncAll();

    let disposed = false;
    let unlistenResume: (() => void) | null = null;
    void onNativeAppResume(syncAll).then((fn) => {
      if (disposed) fn();
      else unlistenResume = fn;
    });

    return () => {
      disposed = true;
      unlistenResume?.();
    };
  }, [
    prayerNotificationEnabled,
    lat,
    lng,
    tz,
    cityName,
    prayerAlerts,
    reminderSound,
    adzanMuadzin,
    useFajrAdzan,
    prayerMethod,
    prayerMadhab,
  ]);

  // Optional active-tab prayer reminder & Adzan trigger (only once prayer time has entered)
  useEffect(() => {
    if (!prayerNotificationEnabled) return;

    const checkPrayerTime = () => {
      const now = new Date();
      const sched = calculateDailySchedule(lat, lng, now, tz, {
        method: prayerMethod,
        madhab: prayerMadhab,
      });
      const prayers: Array<{
        key: FardhuPrayerKey;
        label: string;
        time: Date;
      }> = [
        { key: "subuh", label: "Subuh", time: sched.subuh },
        { key: "dzuhur", label: "Dzuhur", time: sched.dzuhur },
        { key: "ashar", label: "Ashar", time: sched.ashar },
        { key: "maghrib", label: "Maghrib", time: sched.maghrib },
        { key: "isya", label: "Isya", time: sched.isya },
      ];

      const dateTag = getTodayKey(now);
      for (const p of prayers) {
        if (prayerAlerts?.[p.key] === false) continue;
        const elapsed = now.getTime() - p.time.getTime();
        const notifyKey = `${dateTag}:${p.key}`;
        if (
          elapsed >= 0 &&
          elapsed <= 60_000 &&
          !notifiedKeysRef.current.has(notifyKey)
        ) {
          notifiedKeysRef.current.add(notifyKey);

          if (reminderSound === "adzan") {
            const proUnlocked = isProActive(useAuthStore.getState().subscription);
            const track = getAdzanAudioTrack(
              proUnlocked ? adzanMuadzin : "makkah",
              p.key === "subuh",
              proUnlocked && useFajrAdzan
            );
            useAdzanStore.getState().startAdzan({
              prayerKey: p.key,
              prayerLabel: `Adzan ${p.label}`,
              cityName,
              muadzinName: track.name,
              audioUrl: track.audioUrl,
              isFajr: track.isFajr,
              autoDuaAfter: playDuaAfterAdzan,
              openOverlay: true,
            });
          } else {
            playPrayerReminderSound(reminderSound);
          }

          if (
            typeof window !== "undefined" &&
            "Notification" in window &&
            Notification.permission === "granted"
          ) {
            try {
              new Notification(`Waktu Sholat ${p.label} — ${cityName}`, {
                body: `Telah masuk waktu ${p.label} (${formatPrayerTime(
                  p.time,
                  tz
                )} ${getTzLabel(tz)}).`,
                icon: "/icons/icon-192.svg",
              });
            } catch {
              // Ignore on Android WebView where Notification constructor is unsupported
            }
          }
        }
      }
    };

    checkPrayerTime();
    const timer = setInterval(checkPrayerTime, 30_000);
    return () => clearInterval(timer);
  }, [
    prayerNotificationEnabled,
    reminderSound,
    adzanMuadzin,
    useFajrAdzan,
    playDuaAfterAdzan,
    prayerAlerts,
    prayerMethod,
    prayerMadhab,
    lat,
    lng,
    tz,
    cityName,
  ]);

  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[var(--border)] bg-[var(--surface)] px-4 py-5 md:flex">
        <Link href="/" className="mb-6 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)] shadow-xs">
            <span className="text-base font-bold tracking-tight">Q</span>
          </div>
          <div>
            <p className="text-base font-bold tracking-tight text-[var(--text)]">
              AUDIRA QSH
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Qur&apos;an · Sholat · Harian
            </p>
          </div>
        </Link>

        <nav
          className="flex flex-1 flex-col gap-4 overflow-y-auto pr-1"
          aria-label="Menu Utama"
        >
          <Link
            href={HOME_NAV_ITEM.href}
            className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
              isRouteActive(HOME_NAV_ITEM.href)
                ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                : "text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
            }`}
          >
            <HOME_NAV_ITEM.icon className="h-4 w-4 shrink-0" />
            <span>{HOME_NAV_ITEM.label}</span>
          </Link>

          {NAV_CATEGORIES.map((category) => (
            <div key={category.id} className="space-y-1">
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {category.title}
              </p>
              <div className="flex flex-col gap-0.5">
                {category.items.map((item) => {
                  const Icon = item.icon;
                  const active = isRouteActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                        active
                          ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                          : "text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="mt-4 space-y-3 border-t border-[var(--border)] pt-4">
          <Link
            href="/akun"
            className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 transition hover:border-[var(--accent)]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  activeIsPro
                    ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                    : "bg-[var(--accent-soft)] text-[var(--accent)]"
                }`}
              >
                {activeIsPro ? (
                  <Crown className="h-4 w-4" />
                ) : (
                  <UserCircle2 className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[var(--text)]">
                  {activeAuthUser ? activeAuthUser.name : "Mode Tamu"}
                </p>
                <p className="truncate text-[10px] text-[var(--text-muted)]">
                  {activeIsPro
                    ? "QSH Pro Aktif"
                    : activeAuthUser
                    ? "Paket Gratis · Upgrade"
                    : "Masuk / Upgrade Pro"}
                </p>
              </div>
            </div>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                activeIsPro
                  ? "bg-[var(--gold)] text-[#171204]"
                  : "bg-[var(--accent-soft)] text-[var(--accent)]"
              }`}
            >
              {activeIsPro ? "PRO" : activeAuthUser ? "Akun" : "Masuk"}
            </span>
          </Link>

          <div>
            <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Tema Baca
            </p>
            <ThemeSwitcher fullWidth />
          </div>

          <div className="flex items-center justify-between px-1 text-[10px] text-[var(--text-muted)]">
            <span>© 2026 AUDIRA</span>
            <div className="flex items-center gap-2.5">
              <Link
                href="/unduh"
                className="font-semibold text-[var(--gold)] hover:underline"
              >
                Unduh APK
              </Link>
              <Link
                href="/lisensi"
                className="font-semibold hover:text-[var(--accent)] hover:underline"
              >
                Lisensi &amp; Legal
              </Link>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top,0px))] backdrop-blur-md md:hidden">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-sm font-bold text-[var(--accent-foreground)]">
            Q
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight">AUDIRA QSH</p>
            <p className="truncate text-[11px] leading-tight text-[var(--text-muted)]">
              {hydrated ? cityName : "Jakarta Pusat"}
            </p>
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5">
          {activeAuthUser ? (
            <Link
              href="/akun"
              aria-label="Profil akun"
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-bold transition ${
                activeIsPro
                  ? "border-[var(--gold)]/50 bg-[var(--gold-soft)] text-[var(--gold)]"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
              }`}
            >
              {activeIsPro ? (
                <Crown className="h-3.5 w-3.5" />
              ) : (
                <UserCircle2 className="h-3.5 w-3.5 text-[var(--accent)]" />
              )}
              <span>{activeIsPro ? "PRO" : activeAuthUser.name.split(" ")[0]}</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              aria-label="Masuk akun AUDIRA QSH"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--accent)] transition hover:opacity-90"
            >
              <UserCircle2 className="h-3.5 w-3.5" />
              <span>Masuk</span>
            </button>
          )}
          <ThemeSwitcher compact />
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`min-h-screen md:pl-64 ${
          hasAnyPlayer
            ? "pb-[calc(9.5rem+env(safe-area-inset-bottom,0px))] md:pb-24"
            : "pb-[calc(6rem+env(safe-area-inset-bottom,0px))] md:pb-10"
        }`}
      >
        <div className="mx-auto w-full max-w-4xl px-4 py-5 sm:px-6 md:py-8">
          {children}
        </div>
      </main>

      {/* Global Audio, Speech, Adzan Players & Auth Modal */}
      <AudioPlayerBar />
      <SpeechPlayerBar />
      <AdzanPlayerOverlay />
      <AuthPaywallModal />

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi Bawah"
        className="pb-safe fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-5">
          {MOBILE_PRIMARY_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = !menuOpen && isRouteActive(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex min-h-[58px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-medium transition ${
                  active
                    ? "font-semibold text-[var(--accent)]"
                    : "text-[var(--text-muted)]"
                }`}
              >
                <span
                  className={`flex items-center justify-center rounded-full px-3 py-0.5 transition ${
                    active ? "bg-[var(--accent-soft)]" : ""
                  }`}
                >
                  <Icon className={`h-5 w-5 ${active ? "stroke-[2.25]" : ""}`} />
                </span>
                <span>{tab.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Semua Menu"
            className={`flex min-h-[58px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-medium transition ${
              menuOpen || isSecondaryRoute(pathname)
                ? "font-semibold text-[var(--accent)]"
                : "text-[var(--text-muted)]"
            }`}
          >
            <span
              className={`flex items-center justify-center rounded-full px-3 py-0.5 transition ${
                menuOpen || isSecondaryRoute(pathname)
                  ? "bg-[var(--accent-soft)]"
                  : ""
              }`}
            >
              <LayoutGrid
                className={`h-5 w-5 ${
                  menuOpen || isSecondaryRoute(pathname) ? "stroke-[2.25]" : ""
                }`}
              />
            </span>
            <span>Menu</span>
          </button>
        </div>
      </nav>

      {/* Mobile Categorized Menu Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Semua Menu Berkategori"
        >
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />

          <div className="relative z-10 flex max-h-[84vh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-[var(--border)] bg-[var(--surface)] shadow-2xl">
            <div className="shrink-0 border-b border-[var(--border)]/70 px-4 pb-3 pt-3">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--border)]" />

              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[var(--text)]">
                    Semua Menu
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Dikelompokkan berdasarkan kategori ibadah
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Tutup drawer menu"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative mt-3">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="search"
                  value={menuQuery}
                  onChange={(e) => setMenuQuery(e.target.value)}
                  placeholder="Cari menu atau fitur..."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2 pl-9 pr-3 text-sm focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>

            <div className="no-scrollbar flex-1 space-y-5 overflow-y-auto px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] pt-4">
              {/* Account & QSH Pro Card */}
              <Link
                href="/akun"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5 transition hover:border-[var(--accent)]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      activeIsPro
                        ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                        : "bg-[var(--accent-soft)] text-[var(--accent)]"
                    }`}
                  >
                    {activeIsPro ? (
                      <Crown className="h-5 w-5" />
                    ) : (
                      <UserCircle2 className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[var(--text)]">
                      {activeAuthUser ? activeAuthUser.name : "Masuk / Daftar Akun"}
                    </p>
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {activeIsPro
                        ? "QSH Pro Aktif · Cloud Sync & Fitur Penuh"
                        : activeAuthUser
                        ? "Paket Gratis · Ketuk untuk QSH Pro"
                        : "Sinkronisasi cloud & uji coba Pro 7 hari"}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    activeIsPro
                      ? "bg-[var(--gold)] text-[#171204]"
                      : "bg-[var(--gold-soft)] text-[var(--gold)]"
                  }`}
                >
                  {activeIsPro ? "PRO" : "Upgrade"}
                </span>
              </Link>

              {filteredCategories.length === 0 ? (
                <p className="py-6 text-center text-sm text-[var(--text-muted)]">
                  Menu tidak ditemukan.
                </p>
              ) : (
                filteredCategories.map((category) => (
                  <section key={category.id} className="space-y-2">
                    <div className="flex items-baseline justify-between gap-2 px-0.5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                        {category.title}
                      </h3>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {category.items.length} fitur
                      </span>
                    </div>

                    <div className="divide-y divide-[var(--border)]/70 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)]">
                      {category.items.map((item) => {
                        const Icon = item.icon;
                        const active = isRouteActive(item.href);
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMenuOpen(false)}
                            className={`flex items-center gap-3 px-3.5 py-3 transition ${
                              active
                                ? "bg-[var(--accent-soft)]/70"
                                : "hover:bg-[var(--surface-muted)]/60"
                            }`}
                          >
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                item.accent === "gold"
                                  ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                                  : "bg-[var(--accent-soft)] text-[var(--accent)]"
                              }`}
                            >
                              <Icon className="h-4.5 w-4.5" />
                            </div>

                            <div className="min-w-0 flex-1">
                              <p
                                className={`truncate text-sm font-semibold ${
                                  active
                                    ? "text-[var(--accent)]"
                                    : "text-[var(--text)]"
                                }`}
                              >
                                {item.label}
                              </p>
                              <p className="truncate text-xs text-[var(--text-muted)]">
                                {item.description}
                              </p>
                            </div>

                            {item.badge && (
                              <span className="shrink-0 rounded-full bg-[var(--surface)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                                {item.badge}
                              </span>
                            )}

                            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                          </Link>
                        );
                      })}
                    </div>
                  </section>
                ))
              )}

              <div className="flex items-center justify-between border-t border-[var(--border)]/70 pt-3 text-[11px] text-[var(--text-muted)]">
                <span>© 2026 AUDIRA · v0.1.0</span>
                <div className="flex gap-3">
                  <Link
                    href="/unduh"
                    onClick={() => setMenuOpen(false)}
                    className="font-semibold text-[var(--gold)]"
                  >
                    Unduh APK
                  </Link>
                  <Link
                    href="/tentang"
                    onClick={() => setMenuOpen(false)}
                    className="font-semibold text-[var(--accent)]"
                  >
                    Aturan &amp; Tentang
                  </Link>
                  <Link
                    href="/lisensi"
                    onClick={() => setMenuOpen(false)}
                    className="font-semibold text-[var(--accent)]"
                  >
                    Lisensi
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

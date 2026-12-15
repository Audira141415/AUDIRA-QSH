"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  ChevronRight,
  Cloud,
  Crown,
  Download,
  FileDown,
  FileUp,
  HardDrive,
  LayoutGrid,
  MapPin,
  Scale,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Trash2,
  UserCircle2,
  X,
} from "lucide-react";
import { NAV_CATEGORIES } from "@/data/navigation";
import {
  db,
  exportUserBackupJson,
  getTodayKey,
  importUserBackupJson,
  type BookmarkRecord,
} from "@/lib/db";
import { isQariFree } from "@/lib/entitlements";
import { isNativePlatform, shareJsonBackup } from "@/lib/native-bridge";
import { useHydrated } from "@/lib/use-hydrated";
import {
  clearOfflineQuranCache,
  getOfflineCachedCount,
  getSurahDetail,
  getSurahTafsir,
} from "@/lib/quran-api";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { useAudioStore } from "@/stores/audioStore";
import { isProActive, useAuthStore } from "@/stores/authStore";
import { useLocationStore } from "@/stores/locationStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { QARI_LIST, type QariId } from "@/types/quran";

export default function LainnyaPage() {
  const hydrated = useHydrated();
  const authUser = useAuthStore((s) => s.user);
  const authSubscription = useAuthStore((s) => s.subscription);
  const openPaywall = useAuthStore((s) => s.openPaywall);
  const activeAuthUser = hydrated ? authUser : null;
  const activeIsPro = hydrated && isProActive(authSubscription);
  const { cityName, province } = useLocationStore();
  const {
    arabicFontSize,
    arabicFontFamily,
    qariId,
    setArabicFontSize,
    setArabicFontFamily,
    setQariId,
  } = useSettingsStore();

  const activeCityName = hydrated ? cityName : "Jakarta Pusat";
  const activeProvince = hydrated ? province : "DKI Jakarta";
  const activeArabicFontSize = hydrated ? arabicFontSize : 30;
  const activeArabicFontFamily = hydrated ? arabicFontFamily : "scheherazade";
  const activeQariId = hydrated ? qariId : "05";

  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>([]);
  const [bookmarkQuery, setBookmarkQuery] = useState("");
  const [cacheCount, setCacheCount] = useState({ surahs: 0, tafsirs: 0 });
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState("");
  const [includeTafsirOffline, setIncludeTafsirOffline] = useState(true);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "pengaturan" | "bookmark" | "menu"
  >("pengaturan");
  const [nativeApp, setNativeApp] = useState(false);
  const mountedRef = useRef(true);
  const cancelDownloadRef = useRef(false);
  const downloadAbortRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const refreshData = async () => {
    const [bms, counts] = await Promise.all([
      db.bookmarks.orderBy("createdAt").reverse().toArray().catch(() => []),
      getOfflineCachedCount(),
    ]);
    if (!mountedRef.current) return;
    setBookmarks(bms);
    setCacheCount(counts);
  };

  useEffect(() => {
    mountedRef.current = true;
    setNativeApp(isNativePlatform());
    void refreshData();
    return () => {
      mountedRef.current = false;
      cancelDownloadRef.current = true;
      downloadAbortRef.current?.abort();
    };
  }, []);

  const runBatchDownload = async (
    numbers: number[],
    label: string,
    includeTafsir: boolean
  ) => {
    if (downloading) return;
    cancelDownloadRef.current = false;
    downloadAbortRef.current?.abort();
    const controller = new AbortController();
    downloadAbortRef.current = controller;
    setDownloading(true);
    let done = 0;
    try {
      for (const num of numbers) {
        if (cancelDownloadRef.current || controller.signal.aborted) {
          if (mountedRef.current) {
            setDownloadProgress(
              `Unduhan dibatalkan (${done}/${numbers.length} surah tersimpan).`
            );
            await refreshData();
          }
          return;
        }
        await getSurahDetail(num, controller.signal);
        if (includeTafsir) {
          await getSurahTafsir(num, controller.signal).catch(() => null);
        }
        done += 1;
        if (mountedRef.current) {
          setDownloadProgress(
            `Menyimpan ${label}${includeTafsir ? " + Tafsir" : ""} (${done}/${numbers.length})...`
          );
        }
      }
      if (mountedRef.current) {
        setDownloadProgress(`${label}${includeTafsir ? " & Tafsir Kemenag" : ""} berhasil disimpan untuk mode offline.`);
        await refreshData();
      }
    } catch {
      if (mountedRef.current) {
        setDownloadProgress(
          cancelDownloadRef.current || controller.signal.aborted
            ? `Unduhan dibatalkan (${done}/${numbers.length} surah tersimpan).`
            : `Berhenti di ${done}/${numbers.length} surah. Periksa koneksi internet Anda.`
        );
        await refreshData();
      }
    } finally {
      if (downloadAbortRef.current === controller) {
        downloadAbortRef.current = null;
      }
      if (mountedRef.current) {
        setDownloading(false);
      }
    }
  };

  const handleDownloadJuzAmma = () => {
    const juzAmma = Array.from({ length: 37 }, (_, i) => 78 + i);
    void runBatchDownload(juzAmma, "Juz Amma", includeTafsirOffline);
  };

  const handleDownloadAllSurahs = () => {
    if (!activeIsPro) {
      openPaywall("offline_full");
      return;
    }
    const all = Array.from({ length: 114 }, (_, i) => i + 1);
    void runBatchDownload(all, "Seluruh 114 Surah", true);
  };

  const handleClearCache = async () => {
    try {
      await clearOfflineQuranCache();
      setDownloadProgress("Cache surah offline telah dibersihkan.");
      await refreshData();
    } catch {
      setDownloadProgress("Gagal membersihkan cache offline.");
    }
  };

  const handleExportBackup = async () => {
    try {
      const json = await exportUserBackupJson();
      const filename = `audira-qsh-backup-${getTodayKey()}.json`;
      const outcome = await shareJsonBackup(json, filename);
      if (outcome === "shared") {
        setBackupMessage("Backup JSON siap disimpan atau dibagikan.");
      } else if (outcome === "downloaded") {
        setBackupMessage("File backup JSON berhasil diunduh.");
      } else if (outcome === "cancelled") {
        setBackupMessage(null);
      } else {
        setBackupMessage("Gagal mengekspor data backup.");
      }
    } catch {
      setBackupMessage("Gagal mengekspor data backup.");
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setBackupMessage("Ukuran file backup melebihi batas maksimum 5 MB.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    try {
      const text = await file.text();
      const result = await importUserBackupJson(text);
      await Promise.all([
        useSettingsStore.persist.rehydrate(),
        useLocationStore.persist.rehydrate(),
      ]);
      setBackupMessage(
        `Pemulihan berhasil (${result.bookmarksRestored} bookmark dipulihkan). Tema, Qari, dan lokasi langsung diperbarui.`
      );
      await refreshData();
    } catch (err) {
      setBackupMessage(
        err instanceof Error ? err.message : "File backup tidak valid."
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDeleteBookmark = async (id: string) => {
    await db.bookmarks.delete(id).catch(() => {});
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  };

  const filteredBookmarks = bookmarks.filter((b) => {
    const q = bookmarkQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      (b.surahNama ?? "").toLowerCase().includes(q) ||
      (b.teksIndonesia ?? "").toLowerCase().includes(q) ||
      (b.note ?? "").toLowerCase().includes(q) ||
      (b.folder ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Bookmark, Offline &amp; Pengaturan
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Kelola ayat tersimpan, penyimpanan offline, backup data, dan fitur ibadah tambahan.
        </p>
      </header>

      {/* Tab Navigasi Terstruktur */}
      <div
        role="tablist"
        aria-label="Kategori Pengaturan dan Menu"
        className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
      >
        {[
          {
            id: "pengaturan" as const,
            label: "Setelan & Offline",
            icon: SlidersHorizontal,
          },
          {
            id: "bookmark" as const,
            label: `Bookmark (${bookmarks.length})`,
            icon: Bookmark,
          },
          {
            id: "menu" as const,
            label: "Semua Menu",
            icon: LayoutGrid,
          },
        ].map((tabItem) => {
          const Icon = tabItem.icon;
          const active = activeTab === tabItem.id;
          return (
            <button
              key={tabItem.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tabItem.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                active
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tabItem.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "pengaturan" && (
        <div className="space-y-6">
          {/* Akun & Cloud Sync Banner */}
          <Link
            href="/akun"
            className="surface-card flex items-center justify-between gap-3 rounded-2xl p-4 transition hover:border-[var(--accent)]"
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
                  {activeAuthUser
                    ? `${activeAuthUser.name} · ${activeIsPro ? "QSH Pro" : "Paket Gratis"}`
                    : "Masuk Akun & Cloud Sync"}
                </p>
                <p className="truncate text-xs text-[var(--text-muted)]">
                  {activeIsPro
                    ? "Kelola profil, sinkronisasi cloud & riwayat langganan"
                    : "Login untuk Cloud Sync, semua Qari, Muadzin & Iqro 3–6"}
                </p>
              </div>
            </div>

            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                activeIsPro
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "bg-[var(--gold)] text-[#171204]"
              }`}
            >
              {activeIsPro ? (
                <>
                  <Cloud className="h-3 w-3" />
                  <span>Sync</span>
                </>
              ) : (
                <>
                  <Crown className="h-3 w-3" />
                  <span>{activeAuthUser ? "Upgrade" : "Masuk"}</span>
                </>
              )}
            </span>
          </Link>

      {/* Preferensi Bacaan */}
      <section className="surface-card space-y-4 rounded-2xl p-5">
        <h2 className="text-base font-bold text-[var(--text)]">
          Preferensi Tampilan &amp; Audio
        </h2>

        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <span className="text-sm font-medium text-[var(--text)]">Tema Aplikasi</span>
          <ThemeSwitcher />
        </div>

        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <span className="text-sm font-medium text-[var(--text)]">
            Gaya Khat Arab
          </span>
          <div className="flex gap-2">
            {[
              { id: "scheherazade" as const, label: "Scheherazade New" },
              { id: "amiri" as const, label: "Amiri" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setArabicFontFamily(f.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  activeArabicFontFamily === f.id
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] text-[var(--text-muted)]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-sm font-medium text-[var(--text)]">
              Ukuran Huruf Arab
            </span>
            <span className="tabular-nums text-xs font-bold text-[var(--accent)]">
              {activeArabicFontSize}px
            </span>
          </div>
          <input
            type="range"
            min={22}
            max={44}
            step={2}
            value={activeArabicFontSize}
            onChange={(e) => setArabicFontSize(Number(e.target.value))}
            className="w-full accent-[var(--accent)]"
          />
        </div>

        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <label htmlFor="default-qari" className="text-sm font-medium">
            Qari Murottal Default
          </label>
          <select
            id="default-qari"
            value={activeQariId}
            onChange={(e) => {
              const nextQari = e.target.value as QariId;
              if (!isQariFree(nextQari) && !activeIsPro) {
                openPaywall("all_qari");
                return;
              }
              setQariId(nextQari);
              useAudioStore.getState().setActiveQariId(nextQari);
            }}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm font-medium focus:border-[var(--accent)] focus:outline-none"
          >
            {QARI_LIST.map((q) => (
              <option key={q.id} value={q.id}>
                {q.name}
                {!isQariFree(q.id) && !activeIsPro ? " (Pro)" : ""}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Manajemen Cache Offline */}
      <section className="surface-card space-y-4 rounded-2xl p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <HardDrive className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold">Penyimpanan Offline</h2>
            <p className="text-xs text-[var(--text-muted)]">
              {cacheCount.surahs}/114 Surah &amp; {cacheCount.tafsirs}/114 Tafsir tersimpan di perangkat
            </p>
          </div>
        </div>

        {downloadProgress && (
          <p className="rounded-xl bg-[var(--accent-soft)] px-3 py-2 text-xs font-semibold text-[var(--accent)]">
            {downloadProgress}
          </p>
        )}

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--text)]">
          <input
            type="checkbox"
            checked={includeTafsirOffline}
            onChange={(e) => setIncludeTafsirOffline(e.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
          <span>Sertakan Tafsir Kemenag RI saat mengunduh Juz Amma</span>
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadJuzAmma}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-foreground)] disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            <span>Simpan Juz Amma</span>
          </button>

          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadAllSurahs}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--accent)] disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            <span>Unduh Semua 114 Surah</span>
            {!activeIsPro && (
              <span className="rounded-full bg-[var(--gold)] px-1.5 py-0.5 text-[10px] font-bold text-[#171204]">
                PRO
              </span>
            )}
          </button>

          {downloading && (
            <button
              type="button"
              onClick={() => {
                cancelDownloadRef.current = true;
                downloadAbortRef.current?.abort();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 px-3.5 py-2.5 text-xs font-semibold text-red-600"
            >
              <X className="h-4 w-4" />
              <span>Hentikan</span>
            </button>
          )}

          <button
            type="button"
            disabled={
              downloading ||
              (cacheCount.surahs === 0 && cacheCount.tafsirs === 0)
            }
            onClick={handleClearCache}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-xs font-semibold text-[var(--text-muted)] hover:bg-[var(--surface-muted)] disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4" />
            <span>Bersihkan Cache</span>
          </button>
        </div>
      </section>

      {/* Backup & Pulihkan Data JSON */}
      <section className="surface-card space-y-3 rounded-2xl p-5">
        <h2 className="text-base font-bold text-[var(--text)]">
          Backup &amp; Pulihkan Data Pribadi
        </h2>
        <p className="text-xs leading-relaxed text-[var(--text-muted)]">
          Simpan salinan bookmark, catatan ayat, target khatam, streak tilawah, dan riwayat ibadah Anda dalam format JSON.
        </p>

        {backupMessage && (
          <p className="rounded-xl bg-[var(--accent-soft)] px-3 py-2 text-xs font-semibold text-[var(--accent)]">
            {backupMessage}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)]"
          >
            <FileDown className="h-4 w-4 text-[var(--accent)]" />
            <span>Export Backup JSON</span>
          </button>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)]">
            <FileUp className="h-4 w-4 text-[var(--gold)]" />
            <span>Import Backup JSON</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,text/plain,application/octet-stream,.json"
                onChange={handleImportBackup}
                className="hidden"
              />
          </label>
        </div>
      </section>

      {/* Info PWA / Android APK */}
      <section className="surface-card flex items-start gap-3 rounded-2xl p-5">
        <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
        <div className="text-xs leading-relaxed text-[var(--text-muted)]">
          <p className="font-bold text-[var(--text)]">
            {nativeApp
              ? "AUDIRA QSH Versi Android APK Aktif"
              : "Install AUDIRA QSH sebagai Aplikasi (PWA)"}
          </p>
          <p className="mt-1">
            {nativeApp
              ? "Aplikasi berjalan secara native di perangkat Android dengan dukungan penyimpanan offline IndexedDB, getar haptik, GPS, dan pengingat jadwal sholat lokal."
              : "Di Android (Chrome): buka menu ⋮ → Tambahkan ke Layar Utama / Install App. Di iOS (Safari): tekan ikon Bagikan → Tambah ke Layar Utama."}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-3 text-[11px]">
            <Link href="/unduh" className="font-semibold text-[var(--gold)] hover:underline">
              {nativeApp ? "Info Rilis & Bagikan APK" : "Unduh Android APK & SHA-256"}
            </Link>
            <Link href="/tentang" className="font-semibold text-[var(--accent)] hover:underline">
              Tentang &amp; Aturan
            </Link>
            <Link href="/lisensi" className="font-semibold text-[var(--accent)] hover:underline">
              Lisensi &amp; EULA
            </Link>
            <Link href="/privasi" className="font-semibold text-[var(--accent)] hover:underline">
              Kebijakan Privasi
            </Link>
            <Link href="/ketentuan" className="font-semibold text-[var(--accent)] hover:underline">
              Ketentuan Layanan
            </Link>
            <Link href="/penafian" className="font-semibold text-[var(--accent)] hover:underline">
              Penafian
            </Link>
            <Link href="/pengembalian-dana" className="font-semibold text-[var(--accent)] hover:underline">
              Refund &amp; Anti-Abuse
            </Link>
          </div>
        </div>
      </section>

      {/* Tentang, Aturan & Lisensi Aplikasi */}
      <section className="surface-card space-y-3 rounded-2xl p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-[var(--gold)]">
              <Scale className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--text)]">
                Tentang, Aturan &amp; Lisensi
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                AUDIRA QSH v0.1.0 · Hak Cipta © 2026 Agus Dwi Rianto (AUDIRA)
              </p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-[var(--border)]/70 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]">
          {[
            { href: "/tentang", label: "Tentang Aplikasi & Aturan Penggunaan", badge: "v0.1.0" },
            { href: "/lisensi", label: "Lisensi Komersial, EULA & Atribusi", badge: "All Rights Reserved" },
            { href: "/ketentuan", label: "Ketentuan Layanan (Terms of Service)", badge: "Aturan" },
            { href: "/privasi", label: "Kebijakan Privasi Pengguna (UU PDP)", badge: "Privasi" },
            { href: "/penafian", label: "Penafian Hukum, Keagamaan & Teknis", badge: "Liability" },
            { href: "/pengembalian-dana", label: "Kebijakan Refund & Anti-Penyalahgunaan", badge: "Refund" },
          ].map((doc) => (
            <Link
              key={doc.href}
              href={doc.href}
              className="flex items-center justify-between gap-2 px-3.5 py-3 text-xs font-semibold text-[var(--text)] transition hover:bg-[var(--surface-muted)]/60"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <span>{doc.label}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                <span>{doc.badge}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
        </div>
      )}

      {activeTab === "bookmark" && (
        <>
      {/* Daftar Bookmark */}
      <section className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Bookmark className="h-4 w-4 text-[var(--gold)]" />
            <span>Ayat Tersimpan ({bookmarks.length})</span>
          </h2>

          {bookmarks.length > 0 && (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={bookmarkQuery}
                onChange={(e) => setBookmarkQuery(e.target.value)}
                placeholder="Cari bookmark atau catatan..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2 pl-8 pr-3 text-xs focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          )}
        </div>

        {filteredBookmarks.length === 0 ? (
          <div className="surface-card rounded-2xl p-6 text-center text-sm text-[var(--text-muted)]">
            Belum ada ayat yang ditandai bookmark.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredBookmarks.map((bm) => (
              <div
                key={bm.id}
                className="surface-card flex flex-col gap-2.5 rounded-2xl p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href={`/quran/${bm.surahNomor}#ayat-${bm.ayahNomor}`}
                    className="inline-flex items-center gap-2 text-sm font-bold text-[var(--accent)] hover:underline"
                  >
                    <span>
                      QS. {bm.surahNama} · Ayat {bm.ayahNomor}
                    </span>
                    <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold">
                      {bm.folder}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDeleteBookmark(bm.id)}
                    aria-label="Hapus bookmark"
                    className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="font-arabic text-right text-xl leading-loose">
                  {bm.teksArab}
                </p>
                <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                  {bm.teksIndonesia}
                </p>
                {bm.note && (
                  <p className="rounded-xl bg-[var(--surface-muted)] px-3 py-2 text-xs">
                    Catatan: {bm.note}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
        </>
      )}

      {activeTab === "menu" && (
        <div className="space-y-6">
          <Link
            href="/sholat"
            className="surface-card flex items-center justify-between gap-3 rounded-2xl p-4 transition hover:border-[var(--accent)]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <MapPin className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[var(--text)]">
                  Lokasi Aktif: {activeCityName}
                </p>
                <p className="truncate text-xs text-[var(--text-muted)]">
                  {activeProvince} · Ketuk untuk ubah lokasi jadwal sholat &amp; kiblat
                </p>
              </div>
            </div>
          </Link>

          {NAV_CATEGORIES.map((cat) => (
            <section key={cat.id} className="space-y-2.5">
              <div className="flex flex-col gap-0.5 px-0.5 sm:flex-row sm:items-baseline sm:justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                  {cat.title}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {cat.subtitle}
                </p>
              </div>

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
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

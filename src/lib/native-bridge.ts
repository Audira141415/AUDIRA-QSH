"use client";

import { Capacitor, SystemBars, SystemBarsStyle, registerPlugin } from "@capacitor/core";
import type { AdzanMuadzinId, FardhuPrayerKey } from "@/data/adzan-data";
import type { ReminderSoundMode } from "@/lib/adzan-sound";
import {
  calculateDailySchedule,
  formatPrayerTime,
  getDateInTimeZone,
  getTzLabel,
  type PrayerMadhabId,
  type PrayerMethodId,
} from "@/lib/prayer-calc";
import type { AppTheme } from "@/stores/settingsStore";

interface NativeTtsPlugin {
  isAvailable(): Promise<{ available: boolean }>;
  speak(options: {
    text: string;
    lang?: string;
    rate?: number;
  }): Promise<{ cancelled?: boolean }>;
  stop(): Promise<void>;
}

const NativeTts = registerPlugin<NativeTtsPlugin>("NativeTts");

interface SystemThemePlugin {
  setSystemTheme(options: { color: string; darkIcons: boolean }): Promise<void>;
}

const SystemTheme = registerPlugin<SystemThemePlugin>("SystemTheme");

interface NativeAuthBrowserPlugin {
  openUrl(options: { url: string }): Promise<void>;
}

const NativeAuthBrowser = registerPlugin<NativeAuthBrowserPlugin>("NativeAuthBrowser");

const PRAYER_CHANNEL_ID = "audira-prayer-alerts";
const PRAYER_SILENT_CHANNEL_ID = "audira-prayer-silent";
const PRAYER_SCHEDULE_DAYS = 14;
const PRAYER_NOTIFICATION_IDS = Array.from(
  { length: PRAYER_SCHEDULE_DAYS },
  (_, dayIdx) => [1, 2, 3, 4, 5].map((pIdx) => (dayIdx + 1) * 100 + pIdx)
).flat();

const ADZAN_CHANNEL_BY_MUADZIN: Record<
  AdzanMuadzinId,
  { channelId: string; name: string; sound: string }
> = {
  makkah: {
    channelId: "audira-adzan-makkah",
    name: "Adzan Masjidil Haram (Makkah)",
    sound: "adzan_makkah.mp3",
  },
  madinah: {
    channelId: "audira-adzan-madinah",
    name: "Adzan Masjid Nabawi (Madinah)",
    sound: "adzan_madinah.mp3",
  },
  qatami: {
    channelId: "audira-adzan-qatami",
    name: "Adzan Syaikh Nasser Al-Qatami",
    sound: "adzan_qatami.mp3",
  },
};

const ADZAN_SUBUH_CHANNEL = {
  channelId: "audira-adzan-subuh",
  name: "Adzan Subuh Tatswib (Mishary Alafasy)",
  sound: "adzan_subuh.mp3",
};

export function isNativePlatform(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function isStaticMobileBuild(): boolean {
  return process.env.NEXT_PUBLIC_MOBILE_STATIC === "1" || isNativePlatform();
}

export async function openExternalAuthUrl(url: string): Promise<void> {
  if (!url) return;
  if (isNativePlatform()) {
    await NativeAuthBrowser.openUrl({ url });
    return;
  }
  if (typeof window !== "undefined") {
    window.location.assign(url);
  }
}

export async function onNativeAppUrlOpen(
  onUrlOpen: (url: string) => void
): Promise<() => void> {
  if (!isNativePlatform()) return () => {};
  try {
    const { App } = await import("@capacitor/app");
    const handle = await App.addListener("appUrlOpen", (event) => {
      if (event?.url) onUrlOpen(event.url);
    });
    return () => {
      void handle.remove();
    };
  } catch {
    return () => {};
  }
}

export async function copyTextSafe(text: string): Promise<boolean> {
  if (typeof window === "undefined" || !text) return false;
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for Android WebView / restricted contexts
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "0";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export async function speakNativeTts(
  text: string,
  lang = "ar-SA",
  rate = 1.0
): Promise<{ cancelled: boolean }> {
  if (!isNativePlatform()) {
    throw new Error("Native TTS only available in APK");
  }
  const res = await NativeTts.speak({ text, lang, rate });
  return { cancelled: Boolean(res?.cancelled) };
}

export async function stopNativeTts(): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    await NativeTts.stop();
  } catch {
    // Ignore stop errors
  }
}

export async function triggerHaptic(
  style: "light" | "medium" | "heavy" = "light"
): Promise<void> {
  if (isNativePlatform()) {
    try {
      const { Haptics, ImpactStyle } = await import("@capacitor/haptics");
      const map = {
        light: ImpactStyle.Light,
        medium: ImpactStyle.Medium,
        heavy: ImpactStyle.Heavy,
      };
      await Haptics.impact({ style: map[style] });
      return;
    } catch {
      // Fallback to navigator.vibrate below
    }
  }
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(style === "heavy" ? [30, 40, 30] : style === "medium" ? 25 : 15);
    } catch {
      // Ignore vibration failure
    }
  }
}

export async function syncStatusBarTheme(theme: AppTheme): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    const colorMap: Record<AppTheme, string> = {
      parchment: "#FAF7F0",
      sepia: "#F3E9D2",
      dark: "#0B1512",
    };
    const isDark = theme === "dark";

    await SystemBars.setStyle({
      style: isDark ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
    }).catch(() => {});

    const { StatusBar, Style } = await import("@capacitor/status-bar");
    await StatusBar.setStyle({
      style: isDark ? Style.Dark : Style.Light,
    }).catch(() => {});

    // Run SystemTheme last so SystemBars.setStyle's windowBackground reset does not overwrite it
    await SystemTheme.setSystemTheme({
      color: colorMap[theme],
      darkIcons: !isDark,
    }).catch(() => {});
  } catch {
    // Ignore on unsupported Android/WebView APIs
  }
}

export async function getCurrentPositionNative(): Promise<{
  lat: number;
  lng: number;
}> {
  if (isNativePlatform()) {
    const { Geolocation } = await import("@capacitor/geolocation");
    let perm = await Geolocation.checkPermissions();
    if (perm.location !== "granted" && perm.coarseLocation !== "granted") {
      perm = await Geolocation.requestPermissions({
        permissions: ["location"],
      });
      if (perm.location !== "granted" && perm.coarseLocation !== "granted") {
        throw new Error("Izin lokasi Android ditolak.");
      }
    }
    const hasFinePermission = perm.location === "granted";
    const pos = await Geolocation.getCurrentPosition({
      enableHighAccuracy: hasFinePermission,
      timeout: 12000,
    });
    return {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
    };
  }

  if (typeof navigator === "undefined" || !navigator.geolocation) {
    throw new Error("Browser tidak mendukung geolokasi GPS.");
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        }),
      (err) => reject(err),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}

function triggerWebBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function isShareCancelError(err: unknown): boolean {
  const msg =
    err instanceof Error
      ? err.message
      : typeof err === "string"
      ? err
      : "";
  const name = err instanceof Error ? err.name : "";
  return (
    name === "AbortError" ||
    msg.toLowerCase().includes("cancel")
  );
}

export async function sharePngDataUrl(
  dataUrl: string,
  filename: string,
  title: string,
  text: string
): Promise<"shared" | "downloaded" | "cancelled" | "failed"> {
  if (isNativePlatform()) {
    try {
      const [{ Filesystem, Directory }, { Share }] = await Promise.all([
        import("@capacitor/filesystem"),
        import("@capacitor/share"),
      ]);
      const base64Data = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
      const saved = await Filesystem.writeFile({
        path: filename,
        data: base64Data,
        directory: Directory.Cache,
      });
      await Share.share({
        title,
        text,
        files: [saved.uri],
        dialogTitle: title,
      });
      return "shared";
    } catch (err) {
      return isShareCancelError(err) ? "cancelled" : "failed";
    }
  }

  try {
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = filename;
    link.click();
    return "downloaded";
  } catch {
    return "failed";
  }
}

export async function shareJsonBackup(
  jsonContent: string,
  filename: string
): Promise<"shared" | "downloaded" | "cancelled" | "failed"> {
  if (isNativePlatform()) {
    try {
      const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([
        import("@capacitor/filesystem"),
        import("@capacitor/share"),
      ]);
      const saved = await Filesystem.writeFile({
        path: filename,
        data: jsonContent,
        directory: Directory.Cache,
        encoding: Encoding.UTF8,
      });
      await Share.share({
        title: "Backup Data AUDIRA QSH",
        text: "Salinan data bookmark, khatam, dan tracker ibadah AUDIRA QSH.",
        files: [saved.uri],
        dialogTitle: "Simpan / Bagikan Backup JSON",
      });
      return "shared";
    } catch (err) {
      return isShareCancelError(err) ? "cancelled" : "failed";
    }
  }

  try {
    const blob = new Blob([jsonContent], { type: "application/json" });
    triggerWebBlobDownload(blob, filename);
    return "downloaded";
  } catch {
    return "failed";
  }
}

export async function cancelNativePrayerNotifications(): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    const { LocalNotifications } = await import("@capacitor/local-notifications");
    await LocalNotifications.cancel({
      notifications: PRAYER_NOTIFICATION_IDS.map((id) => ({ id })),
    });
  } catch {
    // Ignore notification cancel failure
  }
}

export async function getNativeExactAlarmState(): Promise<
  "granted" | "denied" | "prompt" | "prompt-with-rationale" | "unknown"
> {
  if (!isNativePlatform()) return "unknown";
  try {
    const { LocalNotifications } = await import("@capacitor/local-notifications");
    const status = await LocalNotifications.checkExactNotificationSetting();
    return status.exact_alarm;
  } catch {
    return "unknown";
  }
}

export async function openNativeExactAlarmSettings(): Promise<boolean> {
  if (!isNativePlatform()) return false;
  try {
    const { LocalNotifications } = await import("@capacitor/local-notifications");
    const status = await LocalNotifications.changeExactNotificationSetting();
    return status.exact_alarm === "granted";
  } catch {
    return false;
  }
}

export async function syncNativePrayerNotifications(params: {
  lat: number;
  lng: number;
  tz: string;
  cityName: string;
  prayerAlerts: Record<FardhuPrayerKey, boolean>;
  reminderSound?: ReminderSoundMode;
  adzanMuadzin?: AdzanMuadzinId;
  useFajrAdzan?: boolean;
  proUnlocked?: boolean;
  prayerMethod?: PrayerMethodId;
  prayerMadhab?: PrayerMadhabId;
}): Promise<boolean> {
  if (!isNativePlatform()) return false;
  try {
    const { LocalNotifications } = await import("@capacitor/local-notifications");
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== "granted") {
      const req = await LocalNotifications.requestPermissions();
      if (req.display !== "granted") return false;
    }

    // Check exact alarm status WITHOUT triggering an unsolicited Settings redirect loop
    const exactStatus = await LocalNotifications.checkExactNotificationSetting().catch(
      () => ({ exact_alarm: "denied" as const })
    );
    const exactGranted = exactStatus.exact_alarm === "granted";

    const reminderSound = params.reminderSound ?? "adzan";
    const activeMuadzin: AdzanMuadzinId = params.proUnlocked
      ? params.adzanMuadzin ?? "makkah"
      : "makkah";
    const useFajrSpecial = Boolean(params.proUnlocked && params.useFajrAdzan);
    const mainAdzanChannel = ADZAN_CHANNEL_BY_MUADZIN[activeMuadzin];

    if (reminderSound === "adzan") {
      await LocalNotifications.createChannel({
        id: mainAdzanChannel.channelId,
        name: mainAdzanChannel.name,
        description: "Kumandang Adzan waktu sholat fardhu AUDIRA QSH",
        importance: 4,
        visibility: 1,
        vibration: true,
        sound: mainAdzanChannel.sound,
      }).catch(() => {});

      if (useFajrSpecial) {
        await LocalNotifications.createChannel({
          id: ADZAN_SUBUH_CHANNEL.channelId,
          name: ADZAN_SUBUH_CHANNEL.name,
          description: "Kumandang Adzan Subuh (Tatswib) AUDIRA QSH",
          importance: 4,
          visibility: 1,
          vibration: true,
          sound: ADZAN_SUBUH_CHANNEL.sound,
        }).catch(() => {});
      }
    } else if (reminderSound === "silent") {
      await LocalNotifications.createChannel({
        id: PRAYER_SILENT_CHANNEL_ID,
        name: "Pengingat Waktu Sholat (Hening)",
        description: "Notifikasi hening waktu sholat fardhu AUDIRA QSH",
        importance: 2,
        visibility: 1,
        vibration: false,
      }).catch(() => {});
    } else {
      await LocalNotifications.createChannel({
        id: PRAYER_CHANNEL_ID,
        name: "Pengingat Waktu Sholat",
        description: "Notifikasi masuk waktu sholat fardhu AUDIRA QSH",
        importance: 4,
        visibility: 1,
        vibration: true,
      }).catch(() => {});
    }

    await cancelNativePrayerNotifications();

    const now = new Date();
    const tzLabel = getTzLabel(params.tz);
    const baseCityDate = getDateInTimeZone(now, params.tz);

    const notifications: Array<{
      id: number;
      title: string;
      body: string;
      schedule: { at: Date; allowWhileIdle: boolean };
      channelId: string;
      sound?: string;
      isExactNotification: boolean;
    }> = [];

    const keys: Array<{ key: FardhuPrayerKey; label: string; idx: number }> = [
      { key: "subuh", label: "Subuh", idx: 1 },
      { key: "dzuhur", label: "Dzuhur", idx: 2 },
      { key: "ashar", label: "Ashar", idx: 3 },
      { key: "maghrib", label: "Maghrib", idx: 4 },
      { key: "isya", label: "Isya", idx: 5 },
    ];

    for (let offset = 0; offset < PRAYER_SCHEDULE_DAYS; offset++) {
      const dayDate = new Date(
        baseCityDate.getFullYear(),
        baseCityDate.getMonth(),
        baseCityDate.getDate() + offset,
        12,
        0,
        0
      );
      const schedule = calculateDailySchedule(
        params.lat,
        params.lng,
        dayDate,
        undefined,
        {
          method: params.prayerMethod,
          madhab: params.prayerMadhab,
        }
      );
      for (const item of keys) {
        if (params.prayerAlerts?.[item.key] === false) continue;
        const targetTime = schedule[item.key];
        if (targetTime.getTime() <= Date.now() + 5_000) continue;

        let channelId = PRAYER_CHANNEL_ID;
        let sound: string | undefined;
        if (reminderSound === "adzan") {
          if (item.key === "subuh" && useFajrSpecial) {
            channelId = ADZAN_SUBUH_CHANNEL.channelId;
            sound = ADZAN_SUBUH_CHANNEL.sound;
          } else {
            channelId = mainAdzanChannel.channelId;
            sound = mainAdzanChannel.sound;
          }
        } else if (reminderSound === "silent") {
          channelId = PRAYER_SILENT_CHANNEL_ID;
        }

        notifications.push({
          id: (offset + 1) * 100 + item.idx,
          title: `Waktu Sholat ${item.label} — ${params.cityName}`,
          body: `Telah masuk waktu ${item.label} (${formatPrayerTime(
            targetTime,
            params.tz
          )} ${tzLabel}).`,
          schedule: { at: targetTime, allowWhileIdle: true },
          channelId,
          ...(sound ? { sound } : {}),
          isExactNotification: exactGranted,
        });
      }
    }

    if (notifications.length > 0) {
      await LocalNotifications.schedule({ notifications });
    }
    return true;
  } catch {
    return false;
  }
}

export async function onNativeAppResume(
  onResume: () => void
): Promise<() => void> {
  if (!isNativePlatform()) return () => {};
  try {
    const { App } = await import("@capacitor/app");
    const handle = await App.addListener("appStateChange", ({ isActive }) => {
      if (isActive) onResume();
    });
    return () => {
      void handle.remove();
    };
  } catch {
    return () => {};
  }
}

export async function setupNativeBackButton(
  onBack: () => boolean
): Promise<() => void> {
  if (!isNativePlatform()) return () => {};
  try {
    const { App } = await import("@capacitor/app");
    const handle = await App.addListener("backButton", ({ canGoBack }) => {
      const handled = onBack();
      if (handled) return;
      if (canGoBack && typeof window !== "undefined" && window.location.pathname !== "/") {
        window.history.back();
      } else {
        void App.exitApp();
      }
    });
    return () => {
      void handle.remove();
    };
  } catch {
    return () => {};
  }
}

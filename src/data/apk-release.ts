export interface AndroidPermissionDoc {
  name: string;
  code: string;
  purpose: string;
  required: string;
}

export const APK_RELEASE = {
  appName: "AUDIRA QSH",
  packageId: "id.my.audira.qsh",
  versionName: process.env.NEXT_PUBLIC_APK_VERSION || "0.1.0",
  versionCode: 1,
  minAndroid: "Android 8.0 (API 26)",
  targetAndroid: "Android 16 (API 36)",
  sizeLabel: process.env.NEXT_PUBLIC_APK_SIZE_MB || "31.80 MB",
  releaseChannel:
    process.env.NEXT_PUBLIC_APK_CHANNEL || "Beta / Uji Coba Resmi",
  releaseDate: "15 Desember 2026",
  sha256:
    process.env.NEXT_PUBLIC_APK_SHA256 ||
    "71D3856829C83A9A98707F98914A432FFD83C21BE24B5087DE8759A5D1C3E05A",
  downloadUrl:
    process.env.NEXT_PUBLIC_APK_DOWNLOAD_URL ||
    "https://github.com/Audira141415/AUDIRA-QSH/releases/latest",
  githubReleasesUrl: "https://github.com/Audira141415/AUDIRA-QSH/releases",
  repoUrl: "https://github.com/Audira141415/AUDIRA-QSH",
  officialWebUrl: "https://audira.my.id",
  officialEmail: "agusdwirianto@gmail.com",
  officialWhatsapp: "+62 821-1200-1600",
} as const;

export const ANDROID_PERMISSIONS: AndroidPermissionDoc[] = [
  {
    name: "Akses Internet & Status Jaringan",
    code: "INTERNET · ACCESS_NETWORK_STATE",
    purpose:
      "Mengunduh audio murottal qari, tafsir Kemenag, serta sinkronisasi cloud opsional jika pengguna masuk akun.",
    required: "Wajib sistem (bisa dipakai offline setelah data tersimpan)",
  },
  {
    name: "Lokasi Akurat / Perkiraan (GPS)",
    code: "ACCESS_FINE_LOCATION · ACCESS_COARSE_LOCATION",
    purpose:
      "Menghitung jadwal sholat sesuai koordinat daerah dan mengarahkan kompas kiblat secara akurat.",
    required: "Opsional (bisa pilih kota manual di halaman Sholat)",
  },
  {
    name: "Notifikasi & Alarm Jadwal Sholat",
    code: "POST_NOTIFICATIONS · SCHEDULE_EXACT_ALARM",
    purpose:
      "Menampilkan pengingat adzan/waktu sholat fardhu tepat waktu meski layar mati.",
    required: "Opsional (hanya jika pengguna mengaktifkan pengingat sholat)",
  },
  {
    name: "Getar Haptik & Boot Receiver",
    code: "VIBRATE · RECEIVE_BOOT_COMPLETED",
    purpose:
      "Umpan balik getar pada tasbih digital dan menjadwalkan ulang alarm sholat setelah ponsel dinyalakan ulang.",
    required: "Ringan & lokal di perangkat",
  },
];

# HANDOFF — AUDIRA QSH

## 1. Ringkasan Arsitektur
**AUDIRA QSH** adalah aplikasi Web + PWA Mobile-First & Android APK (Capacitor) pendamping ibadah harian yang dibangun dengan:
- **Framework**: Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS v4 (`parchment`, `sepia`, `dark`).
- **Tipografi**: `Plus Jakarta Sans`, `Scheherazade New`, dan `Amiri`.
- **Data Al-Qur'an, Tafsir, Pencarian & 227 Doa**: Server-side proxy (`/api/quran/surah`, `/api/quran/surah/[id]`, `/api/quran/tafsir/[id]`, `/api/quran/search`, `/api/doa`) dengan fallback CORS langsung untuk static export Android APK dan cache IndexedDB v4 (`Dexie.js` — `src/lib/db.ts`). Pencarian lokal mendukung terjemahan Indonesia, transliterasi Latin, dan teks Arab tanpa harakat.
- **Audio Murottal, Adzan & Pelafalan Arab**:
  - `audioStore` + `AudioPlayerBar`: Murottal Qari asli dengan Seek Bar, Sleep Timer, Mode Fokus (`ImmersiveRecitationModal`), Mode Hafalan (Loop N kali & Rentang A–B), dan integrasi **MediaSession API** (kontrol lockscreen/headset).
  - `speechStore` + `SpeechPlayerBar` + `/api/tts`: Pelafalan Arab (`lang=ar` via Cartesia Sonic-3 / fallback Google / Native Android `NativeTtsPlugin` dengan guard khusus locale Arab) di `/panduan-sholat`, `/asmaul-husna`, `/dzikir`, `/tasbih`, `/iqro`, `/zakat`, dan Beranda.
  - `adzanStore` + `AdzanPlayerOverlay`: 5 audio MP3 adzan lokal + notifikasi latar Android 14 hari dengan channel suara raw (`res/raw/adzan_*.mp3`).
- **Jadwal Sholat, Hijriah & Kiblat**: Kalkulasi 100% offline via `adhan` dengan pilihan **6 metode hisab** (Kemenag RI, Muhammadiyah, MWL, ISNA, Umm al-Qura, Mesir), mazhab Ashar (Syafi'i / Hanafi), serta koreksi tanggal Hijriah `-2..+2` hari.
- **Auth, Billing & Cloud Sync**: Mode ganda otomatis (Lokal Offline-First atau Supabase Cloud PKCE), OAuth Google APK via `NativeAuthBrowser` + deep link `id.my.audira.qsh://auth-callback`, `PASSWORD_RECOVERY` handler, penghapusan akun (`/api/account/delete` + `delete_own_qsh_data`), dan webhook verifikasi pembayaran Midtrans (`/api/billing/webhook`).

## 2. Daftar Halaman & Rute
- `/` — Beranda (Countdown jadwal sholat, Terakhir Dibaca, Renungan Ayat, Doa Situasional & Suasana Hati)
- `/quran` — Daftar 114 Surah, 30 Juz, Cari Ayat (online + cache offline Arab/Latin/ID), Tab Tersimpan
- `/quran/[id]` — Halaman Baca Surah (List & Mushaf dengan progressive batch rendering, Tajwid Berwarna 8 hukum, Tafsir Kemenag, Bookmark + Catatan, Kartu Share PNG, Mode Uji Hafalan)
- `/iqro` — Belajar Huruf Hijaiyah, Harakat, Makhraj, Iqro Jilid 1–6 & Kuis
- `/sholat` — Jadwal Sholat (Harian, Bulanan, Kalender Hijriah, Adzan & Doa, Pengaturan Metode Hisab & Koreksi Hijriah)
- `/panduan-sholat` — Tata Cara Sholat Lengkap (24 jenis, 13 gerakan, wudhu/tayamum)
- `/kiblat` — Kompas Arah Kiblat interaktif
- `/dzikir` — Dzikir Pagi, Petang, Setelah Sholat & Katalog 227 Doa Lengkap
- `/asmaul-husna` — 99 Nama Allah beserta arti & pelafalan Arab
- `/tasbih` — Tasbih Digital dengan target & haptic feedback
- `/ibadah` — Khatam Planner & Tracker Ibadah Harian
- `/zakat` — Kalkulator Zakat Fitrah, Penghasilan, Maal & Emas + bacaan niat
- `/akun` — Profil Akun, Reset Sandi, Cloud Sync (Gabung/Timpa), Langganan QSH Pro, Voucher & Hapus Akun
- `/lainnya` — Backup/Restore JSON, Unduh Juz Amma / 114 Surah + Tafsir Offline, Pengelola Bookmark, Setelan Tampilan/Qari
- `/tentang`, `/lisensi`, `/privasi`, `/ketentuan`, `/penafian` & `/pengembalian-dana` — Informasi Versi & Aturan Penggunaan, Lisensi Komersial & EULA AUDIRA, Kebijakan Privasi (UU PDP), Ketentuan Layanan, Penafian Hukum/Keagamaan/Medis & Batas Tanggung Jawab, serta Kebijakan Refund & Anti-Penyalahgunaan (lengkap dengan persetujuan clickwrap saat pendaftaran)

## 3. Verifikasi Terakhir
- `npm run typecheck`: Lulus (0 error)
- `npm run lint`: Lulus (0 error, 0 warning)
- `npm test`: Lulus (Vitest — 5 test files, 23 tests)
- `npm run build`: Lulus (Next.js production build)
- `npm run build:mobile`: Lulus (Capacitor static export di `out/`)

# AUDIRA QSH — Al-Qur'an, Makna/Tafsir, Jadwal Sholat & Ibadah Harian

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![Capacitor](https://img.shields.io/badge/Capacitor-9_Android-119EFF?logo=capacitor)](https://capacitorjs.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth_%26_Sync-3ECF8E?logo=supabase)](https://supabase.com/)
[![License](https://img.shields.io/badge/License-Commercial_Paid_(AUDIRA)-b68934)](./LICENSE)

**AUDIRA QSH** adalah aplikasi Web, PWA Mobile-First, dan Android APK/AAB pendamping ibadah harian yang **tenang (khusyuk), cepat, bebas iklan, dan offline-first** dalam antarmuka **Warm Mushaf Editorial** (`Parchment`, `Sepia`, dan `Midnight Emerald Dark`).

> **Owner & Copyright**: **Agus Dwi Rianto (AUDIRA)** — Audira Multimedia Digital / Audira Sukses Mandiri  
> **Website**: [https://audira.my.id](https://audira.my.id) · **Email**: `agusdwirianto@gmail.com` · **WhatsApp**: `+62 821-1200-1600`

---

## Fitur Utama

### 1. Al-Qur'an, Tafsir & Tajwid
- **114 Surah & 30 Juz** lengkap dengan terjemahan Bahasa Indonesia, transliterasi Latin, dan **Tafsir Kemenag RI**.
- **Dual Mode Baca**: Mode Ayat & Makna (*List*) dengan *progressive batch rendering* untuk surah panjang, serta Mode Mushaf fokus.
- **Tajwid Berwarna 8 Hukum**: Ghunnah, Qalqalah, Iqlab, Idgham Bighunnah, Idgham Bilaghunnah, Ikhfa Haqiqi, Hukum Mim Sukun (Ikhfa Syafawi & Idgham Mimi), dan Mad Wajib/Jaiz, lengkap dengan panel legenda.
- **Pencarian Ayat Cerdas**: Lompat cepat (`2:255`), pencarian online terjemahan, dan pencarian offline di cache IndexedDB (mendukung teks **Indonesia, Latin, maupun Arab tanpa harakat**).
- **Audio Murottal 6 Qari**: Pemutar global dengan seek bar, *Sleep Timer*, **Mode Fokus Layar Penuh** (*Immersive*), **Mode Uji Hafalan** (*blur & reveal* + Loop A–B), dan integrasi **MediaSession API** (kontrol lockscreen & headset).
- **Offline Pack**: Unduh cepat Juz Amma (dengan opsi Tafsir) atau seluruh 114 Surah + Tafsir Kemenag sekaligus.

### 2. Jadwal Sholat, Adzan & Kompas Kiblat
- **6 Metode Hisab Offline (`adhan`)**: Kemenag RI (Subuh 20°, Isya 18°, Ikhtiyat +2m), Muhammadiyah (18°/18°), MWL, Umm al-Qura, ISNA, dan Mesir + Mazhab Syafi'i / Hanafi.
- **Kalender Hijriah & Koreksi Tanggal**: Penanda Puasa Sunnah Senin, Kamis, Ayyamul Bidh, Hari Besar Islam, dan koreksi tanggal Hijriah `-2` s/d `+2` hari.
- **49+ Kota Indonesia & GPS Otomatis**: Dukungan penuh zona waktu WIB / WITA / WIT.
- **Adzan Muadzin Sungguhan**: 5 audio MP3 adzan lokal + penjadwalan notifikasi latar **14 hari ke depan** di Android menggunakan channel audio raw (`res/raw/adzan_*.mp3`).
- **Kompas Kiblat Interaktif**: Perhitungan sudut & jarak ke Ka'bah dengan sensor kompas perangkat serta panduan statis desktop.

### 3. Belajar Iqro, Dzikir, Doa, Panduan Sholat & Zakat
- **Belajar Iqro & Hijaiyah (`/iqro`)**: 30 Huruf Hijaiyah, makhraj, harakat, tanda waqaf, simulator sambung huruf, papan tulis latihan, kurikulum Iqro Jilid 1–6, dan kuis interaktif.
- **Dzikir & 227 Doa Harian (`/dzikir`)**: Dzikir Pagi, Petang, Setelah Sholat, dan katalog 227 doa harian lengkap dengan pelafalan Arab.
- **Panduan Sholat (`/panduan-sholat`)**: 24 jenis sholat wajib/sunnah, 13 gerakan & bacaan, wudhu, dan tayamum.
- **99 Asmaul Husna (`/asmaul-husna`)**, **Tasbih Digital (`/tasbih`)**, dan **Khatam Planner & Tracker Ibadah (`/ibadah`)**.
- **Kalkulator Zakat (`/zakat`)**: Zakat Fitrah (beras/uang), Zakat Penghasilan (bulanan/tahunan), Zakat Maal, dan Zakat Emas (nishab 85g) lengkap dengan bacaan niat.

### 4. Akun, Cloud Sync & Keamanan Produksi
- **Mode Ganda Otomatis**: Berjalan penuh secara lokal (*Offline-First* via Dexie IndexedDB v4) atau tersambung ke **Supabase Cloud (PKCE)**.
- **Autentikasi & Kepatuhan Store**: Login Email/Password, Google OAuth (Web & APK Android via `NativeAuthBrowser` + deep link `id.my.audira.qsh://auth-callback`), alur `PASSWORD_RECOVERY`, **Hapus Akun & Data** (`/api/account/delete`), halaman `/privasi` dan `/ketentuan`.
- **Cloud Sync & Backup**: Sinkronisasi snapshot antar perangkat (mode *Gabung* atau *Timpa*), serta Export/Import Backup JSON gratis.
- **Billing & Voucher**: Webhook pembayaran Midtrans SHA-512 (`/api/billing/webhook`) + validasi `voucher_redemptions` di PostgreSQL.

---

## Struktur Direktori

```text
AUDIRA-QSH/
├── .agents/                    # Project Brain, Architecture, Security, Testing & Deployment docs
├── .github/                    # CI workflow & PR/Issue templates
├── android/                    # Capacitor Android native project (Java plugins, res/raw adzan, Gradle)
├── docs/                       # PRD.md, PROGRESS.md, HANDOFF.md, SUPABASE_SETUP.md
├── public/                     # PWA manifest.json, sw.js (v5), ikon & audio adzan lokal
├── scripts/                    # build-mobile.mjs, build-apk.mjs (--release / --aab), generate-icons.mjs
├── src/
│   ├── app/                    # Next.js App Router pages, API routes & error/not-found boundaries
│   ├── components/             # AppShell, AudioPlayerBar, SpeechPlayerBar, AdzanPlayerOverlay, AuthPaywallModal
│   ├── data/                   # Navigation SSOT, cities, iqro, dzikir, prayer steps, adzan, juz map
│   ├── features/               # Modular UI sheets/modals (quran, iqro)
│   ├── lib/                    # prayer-calc, tajwid, zakat-calc, db (Dexie), native-bridge, supabase adapters
│   ├── stores/                 # Zustand stores (settings, location, auth, audio, speech, adzan)
│   └── types/                  # TypeScript interfaces
├── supabase/                   # schema.sql (Tables, RLS, Triggers, Security-Definer RPCs)
├── tests/                      # Unit tests (Vitest)
├── .env.example                # Template environment variables
├── capacitor.config.ts         # Konfigurasi Capacitor Android
├── LICENSE                     # Lisensi Komersial Berbayar AUDIRA
└── README.md                   # Dokumentasi utama repositori
```

---

## Variabel Lingkungan (`.env.local`)

Salin [.env.example](./.env.example) menjadi `.env.local`:

| Variabel | Sifat | Keterangan |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Publik | URL proyek Supabase (kosongkan untuk Mode Lokal) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publik | Anon / Publishable key Supabase |
| `NEXT_PUBLIC_APP_URL` | Publik | URL utama aplikasi (mis. `https://qsh.audira.my.id`) |
| `NEXT_PUBLIC_API_BASE_URL` | Publik (Opsional) | Host API backend saat APK Android memakai endpoint TTS/account jarak jauh |
| `NEXT_PUBLIC_ENABLE_DEMO_BILLING` | Publik | Set `0` di produksi; set `1` hanya untuk pengujian checkout demo |
| `CARTESIA_API_KEY` | **Rahasia Server** | API Key Cartesia Sonic-3 untuk pelafalan TTS Arab neural |
| `SUPABASE_SERVICE_ROLE_KEY` | **Rahasia Server** | Dipakai oleh `/api/billing/webhook` & `/api/account/delete` |
| `MIDTRANS_SERVER_KEY` | **Rahasia Server** | Verifikasi signature SHA-512 webhook pembayaran Midtrans |

> **Peringatan Keamanan**: Jangan pernah meng-commit `.env.local`, `android/keystore.properties`, `*.jks`, atau `*.keystore` ke GitHub. Semuanya sudah diblokir di [`.gitignore`](./.gitignore).

---

## Pengembangan Lokal & Pengujian

```bash
# 1. Instal dependensi
npm install

# 2. Salin environment template
cp .env.example .env.local

# 3. Jalankan server pengembangan
npm run dev
```

Jalankan seluruh gate kualitas sebelum push:

```bash
npm run typecheck      # TypeScript strict check
npm run lint           # ESLint (0 error, 0 warning)
npm test               # Vitest unit tests (23 tests)
npm run build          # Production Web build
npm run build:mobile   # Static export (out/) untuk Capacitor Android
```

Untuk setup database & autentikasi Supabase, ikuti panduan lengkap di [docs/SUPABASE_SETUP.md](./docs/SUPABASE_SETUP.md) dan jalankan [supabase/schema.sql](./supabase/schema.sql) pada **SQL Editor** Supabase.

---

## Panduan Deploy ke GitHub

Repositori ini sudah dilengkapi `.gitignore`, GitHub Actions CI ([`.github/workflows/ci.yml`](./.github/workflows/ci.yml)), template PR/Issue, `SECURITY.md`, dan `LICENSE`.

1. **Verifikasi tidak ada berkas rahasia yang ikut ter-stage**:
   ```powershell
   git status
   ```
   Pastikan `.env.local`, `android/keystore.properties`, `node_modules/`, `.next/`, dan `out/` **tidak muncul**.
2. **Buat commit perdana**:
   ```powershell
   git add .
   git commit -m "chore: initial production-ready release of AUDIRA QSH"
   ```
3. **Buat repositori *Private* di GitHub** (disarankan **Private** untuk melindungi source code berlisensi komersial), lalu hubungkan dan push:
   ```powershell
   git branch -M main
   git remote add origin https://github.com/<username>/audira-qsh.git
   git push -u origin main
   ```
4. **GitHub Actions CI**: Setiap push/PR ke `main` atau `master` akan otomatis menjalankan `typecheck`, `lint`, `test`, dan `next build`.

---

## Panduan Deploy Produksi (Web & Android)

### A. Deploy Web / PWA (Vercel atau Node.js Server)
1. Impor repositori GitHub ke **Vercel** (atau VPS Node.js 20/22+ dengan `npm run build && npm run start`).
2. Tambahkan seluruh Environment Variables pada dashboard hosting (termasuk secret `CARTESIA_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, dan `MIDTRANS_SERVER_KEY`).
3. Pastikan `NEXT_PUBLIC_ENABLE_DEMO_BILLING=0`.
4. Di Supabase Dashboard → **Authentication → URL Configuration**, tambahkan URL domain produksi Anda ke **Redirect URLs** (`https://domain-anda.com/akun`) dan `id.my.audira.qsh://auth-callback`.
5. Arahkan Notification URL Midtrans ke `https://domain-anda.com/api/billing/webhook`.

### B. Build Android APK & Google Play AAB (Capacitor)
1. **Build Debug APK** (untuk emulator/uji perangkat):
   ```bash
   npm run android:apk
   ```
   Output: `android/app/build/outputs/apk/debug/app-debug.apk`.
2. **Build Release APK / Play Store AAB**:
   Buat file `android/keystore.properties` (jangan di-commit):
   ```properties
   storeFile=release-keystore.jks
   storePassword=PASSWORD_KEYSTORE
   keyAlias=audira-qsh
   keyPassword=PASSWORD_KEY
   ```
   Lalu jalankan:
   ```bash
   node scripts/build-apk.mjs --release   # Release APK
   node scripts/build-apk.mjs --aab       # Android App Bundle (.aab) untuk Play Store
   ```

---

## Lisensi Komersial Berbayar (Paid Commercial License)

Hak Cipta © 2026 **Agus Dwi Rianto (AUDIRA)** — **Audira Multimedia Digital / Audira Sukses Mandiri**.  
**All Rights Reserved.**

Perangkat lunak ini **bukan open-source gratis** dan dilindungi oleh **Lisensi Komersial Berbayar**. Dilarang keras menyalin, memodifikasi, melakukan *white-label*, menjual kembali, atau mendistribusikan kode sumber maupun hasil build aplikasi ini tanpa lisensi komersial tertulis yang sah dari AUDIRA. Lihat berkas [LICENSE](./LICENSE) untuk ketentuan lengkap.

**Kontak Lisensi Komersial & Enterprise:**
- **Website**: [https://audira.my.id](https://audira.my.id)
- **Email**: [agusdwirianto@gmail.com](mailto:agusdwirianto@gmail.com)
- **WhatsApp**: `+62 821-1200-1600`

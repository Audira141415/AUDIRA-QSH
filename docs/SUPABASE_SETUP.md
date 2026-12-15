# Panduan Setup Supabase untuk AUDIRA QSH

Aplikasi **AUDIRA QSH** mendukung mode ganda otomatis:
- **Mode Lokal (Offline-First)**: berjalan otomatis jika `.env.local` belum diisi.
- **Mode Supabase Cloud**: aktif otomatis begitu `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` diisi, baik di **Web** maupun di **APK Android (Capacitor)**.

---

## Langkah 1 — Buat Proyek Supabase & Jalankan SQL Schema

1. Buka [Supabase Dashboard](https://supabase.com/dashboard) dan buat proyek baru (mis. region `Singapore (ap-southeast-1)`).
2. Masuk ke menu **SQL Editor → New Query**.
3. Salin seluruh isi file [supabase/schema.sql](../supabase/schema.sql), lalu klik **Run**.
4. Pastikan 5 tabel berikut berhasil dibuat beserta RLS & RPC-nya:
   - `public.profiles`
   - `public.subscriptions`
   - `public.subscription_events`
   - `public.vouchers` (sudah terisi seed `BERKAH7`, `QSHPRO2026`, `AUDIRALIFETIME`)
   - `public.cloud_snapshots`

---

## Langkah 2 — Konfigurasi Authentication (Email & Google OAuth)

1. Buka **Authentication → Providers**:
   - Pastikan **Email** aktif.
   - *(Opsional untuk langsung login tanpa verifikasi email saat tahap dev/testing)*: matikan **Confirm email** di menu Email provider.
   - *(Opsional Google Login)*: aktifkan **Google** dan masukkan Client ID & Client Secret dari Google Cloud Console.
2. Buka **Authentication → URL Configuration**:
   - **Site URL**: `http://localhost:3000` (atau domain produksi Web Anda).
   - **Redirect URLs** (tambahkan semuanya agar Web & APK Android sama-sama jalan):
     - `http://localhost:3000/akun`
     - `http://localhost/akun` *(dipakai oleh Capacitor WebView di Android APK)*
     - `https://domain-anda.com/akun` *(jika sudah deploy Web produksi)*

---

## Langkah 3 — Isi Environment Variables (`.env.local`)

1. Salin [.env.example](../.env.example) menjadi `.env.local` di root proyek:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```
2. Ambil URL dan **anon / publishable key** dari **Project Settings → API**.

---

## Langkah 4 — Build Ulang Web & APK Android

Karena Android APK menggunakan static export (`out/`), variable `NEXT_PUBLIC_*` dibundle saat proses build:

```powershell
npm run typecheck
npm run lint
npm run build
npm run android:apk
```

Begitu kedua env terisi saat build, label status di modal Login dan halaman `/akun` otomatis berubah dari **Mode Lokal** menjadi **Supabase Cloud Aktif**.

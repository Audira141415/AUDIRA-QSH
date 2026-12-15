# DEPLOYMENT — AUDIRA QSH

## 1. Web / Vercel / Node Server
1. Salin `.env.example` menjadi `.env.local` dan isi credential Supabase, `CARTESIA_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, serta `MIDTRANS_SERVER_KEY`.
2. Jalankan SQL schema `supabase/schema.sql` di Supabase SQL Editor dan atur Redirect URLs (`/akun` & `id.my.audira.qsh://auth-callback`).
3. Jalankan `npm run typecheck`, `npm run lint`, `npm test`, dan `npm run build`.

## 2. Android APK / Play Store AAB (Capacitor)
1. Untuk debug APK: `npm run android:apk`
2. Untuk release APK / Play Store AAB: siapkan `android/keystore.properties` (atau env `ANDROID_KEYSTORE_PATH`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`), lalu jalankan:
   - `node scripts/build-apk.mjs --release`
   - `node scripts/build-apk.mjs --aab`

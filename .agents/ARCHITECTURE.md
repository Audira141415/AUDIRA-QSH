# ARCHITECTURE — AUDIRA QSH

## Stack Teknologi
- **Frontend**: Next.js 15 App Router, React 19, TypeScript strict, Tailwind CSS v4
- **State & Local Persistence**: Zustand (`settingsStore`, `locationStore`, `authStore`, `audioStore`, `speechStore`, `adzanStore`) + Dexie.js (`AudiraQshDB` v4 di IndexedDB)
- **Prayer & Qibla Engine**: `adhan` (`src/lib/prayer-calc.ts`) — offline 100%, 6 metode hisab + 2 mazhab + koreksi Hijriah
- **Audio & TTS**: HTML5 Audio + MediaSession API + `/api/tts` (Cartesia Sonic-3 / Google fallback) + Capacitor `NativeTtsPlugin`
- **Backend Opsional**: Supabase Auth (PKCE), PostgreSQL + RLS (`supabase/schema.sql`), Midtrans Webhook (`/api/billing/webhook`), Account Deletion (`/api/account/delete`)
- **Mobile Runtime**: Capacitor 9 Android (`id.my.audira.qsh`), static export via `scripts/build-mobile.mjs` (`out/`), native plugins (`NativeTtsPlugin`, `SystemThemePlugin`, `NativeAuthBrowserPlugin`)

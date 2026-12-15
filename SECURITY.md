# Kebijakan Keamanan (Security Policy) — AUDIRA QSH

## Arsitektur Keamanan Terapan
- **Supabase RLS & RPC Isolation**:
  - Seluruh tabel pengguna (`profiles`, `subscriptions`, `subscription_events`, `voucher_redemptions`, `cloud_snapshots`) dilindungi Row Level Security (`auth.uid() = user_id`).
  - Fungsi demo (`activate_qsh_subscription_demo`, `downgrade_qsh_to_free`) di-`REVOKE` dari `public`, `anon`, dan `authenticated`.
  - Aktivasi paket QSH Pro berbayar hanya diproses oleh server via `/api/billing/webhook` setelah verifikasi signature SHA-512 Midtrans (`crypto.timingSafeEqual`).
- **Perlindungan Rahasia & Kredensial**:
  - Kunci sensitif (`CARTESIA_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `MIDTRANS_SERVER_KEY`) tidak pernah menggunakan prefix `NEXT_PUBLIC_`.
  - File `.env*`, `android/keystore.properties`, `*.jks`, dan `*.keystore` diabaikan oleh `.gitignore`.
- **Android Native Hardening**:
  - `android:allowBackup="false"` dan `allowMixedContent="false"`.
  - `NativeAuthBrowserPlugin` membatasi browser autentikasi eksternal hanya ke protokol `https://`.

## Pelaporan Kerentanan
Jika Anda menemukan celah keamanan pada AUDIRA QSH, mohon **tidak** membukanya melalui *public issue*. Laporkan secara privat ke:
- **Email**: `agusdwirianto@gmail.com`
- **Website**: [https://audira.my.id](https://audira.my.id)

Laporan akan ditindaklanjuti secepatnya sebelum informasi dipublikasikan.

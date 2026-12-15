# SECURITY — AUDIRA QSH

- **Supabase RLS & RPC Security**:
  - `activate_qsh_subscription_demo` dan `downgrade_qsh_to_free` dikunci (`REVOKE` dari `public, anon, authenticated`, hanya `service_role`).
  - Aktivasi berbayar produksi hanya melalui `apply_verified_subscription_payment` dari `/api/billing/webhook` setelah verifikasi signature SHA-512 Midtrans dengan `crypto.timingSafeEqual`.
  - Penukaran voucher dilindungi tabel `voucher_redemptions (user_id, code)` agar satu akun tidak menukar voucher yang sama berulang kali.
  - Penghapusan akun didukung lewat `delete_own_qsh_data` + `/api/account/delete`.
- **Android Hardening**:
  - `android:allowBackup="false"`, `allowMixedContent="false"`, `NativeAuthBrowserPlugin` hanya mengizinkan protokol `https://`, dan `NativeTtsPlugin` menolak fallback bahasa Indonesia untuk permintaan bahasa Arab.
- **Privasi & Rahasia**:
  - Secret server (`CARTESIA_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `MIDTRANS_SERVER_KEY`) tidak boleh memakai prefix `NEXT_PUBLIC_`.
  - Keystore rilis (`android/keystore.properties`, `*.jks`, `*.keystore`) diabaikan di `.gitignore`.

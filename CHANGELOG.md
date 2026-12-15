# Changelog — AUDIRA QSH

Seluruh perubahan utama proyek didokumentasikan pada berkas ini.

## [0.1.0] — 2026-12-15 (Production-Ready Release)
### Ditambahkan
- **Kalkulator Zakat (`/zakat`)**: Perhitungan Zakat Fitrah, Penghasilan, Maal, dan Emas (nishab 85g) + bacaan niat Arab.
- **Metode Hisab & Koreksi Hijriah**: 6 metode hisab (`Kemenag RI`, `Muhammadiyah`, `MWL`, `Umm al-Qura`, `ISNA`, `Mesir`), mazhab Syafi'i/Hanafi, dan koreksi tanggal Hijriah `-2..+2` hari.
- **Kepatuhan Store & Keamanan**:
  - Halaman `/privasi` dan `/ketentuan`, alur **Hapus Akun & Data** (`/api/account/delete` + `delete_own_qsh_data`), serta form `PASSWORD_RECOVERY`.
  - Webhook verifikasi pembayaran Midtrans (`/api/billing/webhook`), isolasi RPC demo (`service_role`), dan tabel `voucher_redemptions`.
  - App Router `error.tsx`, `global-error.tsx`, `not-found.tsx`, dan `loading.tsx`.
- **Android Native & Audio**:
  - `NativeAuthBrowserPlugin` + deep link `id.my.audira.qsh://auth-callback` untuk Google OAuth PKCE di APK.
  - Channel notifikasi Adzan 14 hari dengan audio lokal `android/app/src/main/res/raw/adzan_*.mp3`.
  - Kontrol media lockscreen & headset melalui **MediaSession API**.
  - Proteksi `NativeTtsPlugin` agar permintaan Arab tidak fallback ke suara bahasa Indonesia.
- **Offline & Performa**:
  - Unduh offline 114 Surah kini mencakup **Tafsir Kemenag RI**; pencarian ayat offline mendukung teks Arab tanpa harakat.
  - *Progressive batch rendering* (40 ayat per batch) untuk surah panjang.
  - Mode *Gabung* / *Timpa* pada pemulihan Cloud Sync.
- **Pengujian & Dokumentasi**:
  - Suite test Vitest (`tests/*.test.ts`, 23 unit tests), GitHub Actions CI, folder `.agents/` Brain, `README.md`, `LICENSE` komersial AUDIRA, dan `SECURITY.md`.

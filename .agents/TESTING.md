# TESTING — AUDIRA QSH

## Suite Pengujian Otomatis (Vitest)
- `npm test` menjalankan seluruh file di `tests/*.test.ts`:
  - `tests/prayer-calc.test.ts`: jadwal sholat Kemenag vs Muhammadiyah, Syafi'i vs Hanafi, arah kiblat, koreksi Hijriah, timezone.
  - `tests/tajwid.test.ts`: deteksi Ghunnah, Qalqalah, Idgham Bighunnah vs Bilaghunnah, Izhar Mutlaq, Mim Sukun.
  - `tests/entitlements.test.ts`: batas Free vs Pro (Qari, Muadzin, Iqro 1–2 vs 3–6).
  - `tests/text-chunks.test.ts`: deteksi Arab, pembersihan markah Utsmani untuk TTS, pemecahan chunk.
  - `tests/zakat-calc.test.ts`: perhitungan Zakat Fitrah, Penghasilan, Maal, dan Emas.

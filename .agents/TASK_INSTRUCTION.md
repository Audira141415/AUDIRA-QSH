# TASK INSTRUCTION & TESTING — AUDIRA QSH

## Aturan Perubahan Kode
1. Setiap perubahan pada `prayer-calc`, `tajwid`, `zakat-calc`, `entitlements`, atau `text-chunks` wajib disertai/lolos unit test di `tests/`.
2. Seluruh rute halaman harus tetap kompatibel dengan `output: "export"` untuk `npm run build:mobile` (tidak boleh ada server import langsung dari halaman klien maupun endpoint `/api/*` yang diasumsikan selalu ada di APK statis).
3. Pastikan `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, dan `npm run build:mobile` lulus sebelum rilis.

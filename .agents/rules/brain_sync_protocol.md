# Brain Sync Protocol — AUDIRA QSH

Setiap kali fitur baru, tabel database, rute halaman, atau plugin native Android ditambah/diubah:
1. Perbarui `docs/HANDOFF.md` dan `docs/PROGRESS.md`.
2. Perbarui dokumen `.agents/` yang relevan (`ARCHITECTURE.md`, `SECURITY.md`, `TESTING.md`).
3. Pastikan seluruh gate verifikasi (`typecheck`, `lint`, `test`, `build`, `build:mobile`) lulus.

# PRD — AUDIRA QSH (Al-Qur'an, Makna/Tafsir, Jadwal Sholat & Ibadah Harian)

> **Founder / Owner**: Agus Dwi Rianto (AUDIRA) — `https://audira.my.id`  
> **Organisasi**: Audira Multimedia Digital / Audira Sukses Mandiri  
> **Platform Target**: Web App + PWA Mobile-First (Next.js App Router, siap dibungkus ke APK via Capacitor/TWA)

---

## 1. Visi Produk
Membangun pendamping ibadah harian yang **tenang (khusyuk), cepat, bebas iklan, dan offline-first**. Aplikasi memadukan bacaan Al-Qur'an Rasm standar dengan terjemahan serta tafsir Kemenag RI, audio murottal 6 Qari, jadwal sholat astronomis presisi Kemenag RI, kompas kiblat, dzikir harian, dan tasbih digital dalam antarmuka **Warm Mushaf Editorial** yang nyaman untuk mata saat membaca lama.

## 2. Target Pengguna
- Muslim Indonesia yang membutuhkan aplikasi Al-Qur'an, tafsir, dan jadwal sholat yang ringan, bebas iklan, dan dapat di-install langsung sebagai PWA di smartphone maupun desktop.
- Pembaca yang membutuhkan mode baca fleksibel (List Ayat + Makna maupun Mushaf fokus) serta tema baca ramah mata (Parchment, Sepia, Midnight Emerald Dark).

## 3. Ruang Lingkup MVP Lengkap
1. **Modul Al-Qur'an & Makna**
   - Daftar 114 Surah, 30 Juz, dan pencarian cepat (termasuk lompat ayat langsung `2:255`).
   - Dual Mode Baca: **Mode Ayat & Makna (List)** dan **Mode Mushaf (Baca Fokus)**.
   - Pengaturan bacaan: ukuran huruf Arab (24–44px), pilihan font (*Scheherazade New* / *Amiri*), toggle transliterasi Latin & terjemahan Indonesia, pilihan 3 tema.
   - Modal **Tafsir Kemenag RI** per ayat dengan navigasi ayat sebelumnya/berikutnya.
   - **Audio Murottal Global** (6 Qari dari EQuran.id v2) dengan auto-scroll, highlight ayat aktif, mode ulang (off / 1 ayat / 1 surah), dan kecepatan putar.
   - **Bookmark & Catatan Refleksi** per ayat serta penanda **Terakhir Dibaca (Last Read)** tersimpan di IndexedDB (`Dexie.js`).
   - Cache offline otomatis per surah dan manajemen cache (termasuk unduh cepat Juz Amma).
2. **Modul Jadwal Sholat, Kiblat & Kalender Hijriah**
   - Kalkulasi waktu sholat 100% offline via library `adhan` dengan preset **Kemenag RI** (Subuh 20°, Isya 18°, Ikhtiyat +2 menit): Imsak, Subuh, Terbit, Dhuha, Dzuhur, Ashar, Maghrib, Isya.
   - Pemilih 45+ kota Indonesia + deteksi lokasi GPS otomatis.
   - Countdown real-time menuju waktu sholat berikutnya + jadwal bulanan (30 hari) + penanda puasa sunnah (Senin, Kamis, Ayyamul Bidh).
   - **Kompas Kiblat** interaktif (perhitungan sudut & jarak ke Ka'bah, dukungan sensor kompas HP + fallback desktop).
   - Pengingat notifikasi browser opsional saat tab aktif.
3. **Modul Dzikir, Doa & Tasbih Digital**
   - Dzikir Pagi, Dzikir Petang, Dzikir Setelah Sholat, dan Doa Harian pilihan lengkap dengan Arab, Latin, arti, sumber, dan tap counter harian tersimpan lokal.
   - **Tasbih Digital** dengan pilihan bacaan, target (`33`, `99`, `100`, tanpa batas), progress ring SVG, shortcut spasi, getar (*haptic feedback*), dan audio klik halus opsional.
4. **PWA & Offline-First**
   - `manifest.json` + ikon geometris Rub el Hizb + `sw.js` untuk instalasi standalone di Android, iOS, dan Desktop.

## 4. Kriteria Penerimaan (Acceptance Criteria)
- `npm run typecheck`, `npm run lint`, dan `npm run build` lulus tanpa error.
- Seluruh halaman utama (`/`, `/quran`, `/quran/[id]`, `/sholat`, `/kiblat`, `/dzikir`, `/tasbih`, `/lainnya`) serta endpoint API (`/api/quran/surah`, `/api/quran/surah/[id]`, `/api/quran/tafsir/[id]`) merespons HTTP 200 dengan data valid.
- Tampilan responsif di viewport mobile (`390px`) tanpa horizontal overflow, memiliki bottom navigation 5 tab di mobile dan sidebar di desktop.

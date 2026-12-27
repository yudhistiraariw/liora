# AGENTS.md — Panduan Kerja Bersama (Antigravity & GPT)

Repositori ini adalah **Liora · Bunga untukmu**, game web & Android untuk pasangan LDR.
File ini dibaca bersama oleh **Antigravity** dan **GPT / Codex** agar keduanya punya konteks, standar kode, dan alur kolaborasi yang konsisten.

---

## 1. Wajib Dibaca Sebelum Mulai

1. Baca [COLLAB.md](COLLAB.md) dan periksa **PR terbuka** (`gh pr list --state open`) terlebih dahulu agar tidak mengambil tugas atau mengedit file yang sedang diklaim agen lain di branch terpisah.
2. Baca [Konsep.md](Konsep.md) untuk memahami desain game, aturan dunia Liora, dan riwayat versi (saat ini **Versi 11 · Pantai Seruni, buku pancing dan Miso**).
3. Untuk pengembangan Versi 12, baca [SPEC-v12.md](SPEC-v12.md) sebagai kontrak data, arsitektur, dan pembagian paket kerja bersama.

---

## 2. Peta Arsitektur Repositori

- `public/` — Frontend game (HTML/CSS/ES Modules murni, tanpa bundler/framework eksternal).
  - `public/game.js` — Mesin simulasi utama (`emptyGame`, `apply`). **Dipakai bersama** oleh `server.mjs` (lokal SQLite) dan `online/worker.mjs` (Cloudflare Worker + D1).
  - `public/flowers.js`, `public/bouquet.js`, `public/care.js` — Daftar bunga, makna tangkai, dan perawatan.
  - `public/district.js`, `public/layout.js`, `public/streets.js`, `public/walk.js`, `public/shore.js` — Peta, lantai, rute jalan, dan area Pantai Seruni.
  - `public/companions.js` — Buku pancing, ikan, dan perawatan kucing bersama (Miso).
  - `public/music.js`, `public/weather.js`, `public/climate.js`, `public/views.js`, `public/app.js` — Audio, cuaca, tampilan, dan orkestrasi UI.
- `server.mjs` — Server web lokal (Node.js `node:http` + `node:sqlite`, tanpa dependensi npm).
- `online/` — Server pasangan jarak jauh (`worker.mjs` + migrasi SQL `0000_pairs.sql`).
- `art/` — Generator aset piksel prosedural (`art/*.mjs`) yang menghasilkan sprite/gambar ke `public/img/`.
- `android/` — Pembungkus Android WebView (`id.liora.bunga`), audio native (`GameAudio.java`, `render-audio.mjs`), dan skrip build (`build.sh`). Lihat [android/README.md](android/README.md).
- `tests/` — Suite pengujian menggunakan `node:test` (`tests/v3.test.mjs` s.d. `tests/v11.test.mjs`).

---

## 3. Aturan Teknis & Invarian Penting

- **Zero-dependency Node.js ESM**: Jangan menambahkan `package.json` atau dependensi eksternal baru kecuali disetujui pemilik proyek.
- **Kompatibilitas save lama**:
  - Urutan 9 bunga klasik di `public/flowers.js` tidak boleh diubah indeksnya.
  - State game lama (`gifts`, `stems`, `cat`, dll.) harus tetap aman dibaca tanpa merusak sesi pasangan yang sudah berjalan.
  - Perubahan aturan di `public/game.js` otomatis memengaruhi `server.mjs` dan `online/worker.mjs`; pastikan keduanya tetap sinkron.
- **Privasi peran**:
  - Data privat penerima (`petals`, `dew`, `frame`, `rounds`, dan tangkai yang `removed`) tidak boleh bocor ke respons pengirim.
- **Aset grafis**:
  - Jika mengubah sumber piksel di `art/`, jalankan ulang generator terkait (mis. `node art/world.mjs`, `node art/blossoms.mjs`, `node art/build-strand.mjs`) karena tes memverifikasi kecocokan PNG terhadap sumber piksel.
- **Performa Android**:
  - Hormati **Mode ringan** dan batasi area/jumlah gambar ulang kanvas agar tetap ringan di HP kelas menengah.
- **Bahasa**:
  - Teks UI, pesan error pengguna, dokumentasi desain (`Konsep.md`), dan pesan commit menggunakan **Bahasa Indonesia** yang hangat dan konsisten dengan gaya Liora.

---

## 4. Perintah Verifikasi

Jalankan semua tes sebelum membuat commit atau Pull Request:

```bash
node --test
```

Pastikan seluruh tes lulus (saat baseline v11: **40/40 pass**) dan tambahkan tes baru (misal `tests/v12.test.mjs`) untuk setiap fitur atau perbaikan bug baru.

---

## 5. Protokol Kolaborasi Antigravity ↔ GPT

1. **Jangan push langsung ke `main`** untuk perubahan fitur/kode, kecuali diminta langsung oleh pemilik proyek.
2. **Penamaan branch**:
   - Branch dari Antigravity: `antigravity/<topik-singkat>`
   - Branch dari GPT / Codex: `gpt/<topik-singkat>`
   - Branch kolaborasi / rilis bersama: `feat/<topik>` atau `release/<versi>`
3. **Setiap sesi kerja wajib update [COLLAB.md](COLLAB.md)**:
   - Tandai tugas yang sedang dikerjakan (`In Progress`) agar agen lain tidak mengerjakan file yang sama bersamaan.
   - Tulis entri singkat di bagian **Log Handoff** berisi: apa yang berubah, hasil `node --test`, dan apa yang perlu direview/dilanjutkan oleh agen lain.
4. **Cross-Review lewat Pull Request**:
   - Agen yang membuat PR menyertakan ringkasan perubahan, daftar file utama, dan hasil tes.
   - Agen lainnya melakukan review (cek bug, kompatibilitas save, performa Android, edge case) lewat komentar PR atau catatan di `COLLAB.md` sebelum di-merge oleh pemilik proyek.
5. **Keputusan akhir selalu di pemilik proyek** (`@yudhistiraariw`). Jika ada perbedaan pendapat desain antara Antigravity dan GPT, tulis opsi plus/minus secara singkat di `COLLAB.md` atau PR agar pemilik proyek yang memutuskan.

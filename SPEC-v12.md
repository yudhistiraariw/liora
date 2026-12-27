# SPEC-v12 · Pondok Pancing Seruni, Alat, & Perjalanan Tanpa Lompat

Dokumen spesifikasi teknis dan desain **Liora · Bunga untukmu Versi 12**.
Disusun bersama Game Director (`@yudhistiraariw`), **Antigravity**, dan **GPT / Codex** agar pembagian tugas lintas branch berjalan konsisten tanpa konflik.

> Seluruh perubahan wajib mempertahankan kompatibilitas save lama (`v1`–`v11`), privasi data antarperan, pendekatan zero-dependency Node.js ESM, dan kelancaran di perangkat pengujian utama (**Redmi Note 14 4G**).

---

## 1. Tujuan Utama Versi 12

1. **Menghapus teleport instan** — setiap perpindahan antar-lokasi dilakukan lewat pintu, gerbang, atau jalan setapak secara alami (ketuk tujuan & Peta Desa tetap berfungsi sebagai *auto-walk*, bukan lompat lokasi).
2. **Menghadirkan Item Bar (Hotbar) & karakter memegang alat/ikan** — termasuk sinkronisasi item yang dipegang agar terlihat oleh pasangan di lokasi yang sama.
3. **Memperbarui mekanik memancing ala Stardew Valley (Cozy Tuning)** — berlangsung langsung di dermaga Pantai Seruni (tanpa dialog tertutup penuh), ditambah **3 tier upgrade joran** dan pemisahan jelas antara **Buku Pancing Pribadi** (rekor permanen) dan **Kantong Ikan** (stok yang bisa dipegang, diberikan ke Miso, atau dijual).
4. **Membangun Pondok Pancing Seruni (`boathouse`) + NPC Nelayan pertama Liora (`Pak Darmo`)** — interior yang bisa dimasuki seperti Toko Bunga & Toko Roti (4 kondisi cuaca, jendela kaca, melodi orisinal baru), berisi **Peti Jual Ikan**, **Rak Upgrade Joran**, dan dialog ramah Pak Darmo.
5. **Menambahkan Dompet Terpisah per Peran + Upgrade Alat Rawat Bunga (3 Tier) untuk Penerima** — menjaga filosofi *"usaha pengirim membelikan bunga"* sekaligus memberi Penerima progresi bermakna di Toko Bunga yang mengurangi repetisi saat merawat banyak vas tanpa merusak nilai emosional perawatan.

---

## 2. Kontrak Data & Kompatibilitas Save (`public/game.js` & `public/companions.js`)

Save lama v11 yang hanya memiliki `{ coins, gifts, trips, version, petals?, dew?, frame?, rounds?, anglers?, cat? }` **harus tetap terbaca tanpa migrasi destruktif**.

### 2.1 Field Baru (Opsional / Lazy-Initialized)

```js
// Saldo koin:
state.coins          // number (Pengirim — sudah ada sejak v1, TIDAK diubah maknanya)
state.receiverCoins  // number (Penerima — default 0, PRIVAT tidak dikirim ke Pengirim)

// Buku koleksi + stok ikan + tier joran per peran ('sender' | 'receiver'):
state.anglers[role] = {
  total: 0,                  // total tangkapan sepanjang masa (tetap untuk idempotensi ronde)
  counts: [0,0,0,0,0,0],     // Buku Pancing Pribadi (rekor permanen, TIDAK berkurang saat dijual/diberi ke Miso)
  last: null,                // indeks ikan terakhir ditangkap
  bag: [0,0,0,0,0,0],        // BARU: stok ikan yang sedang dimiliki (berkurang saat dijual / diberikan ke Miso)
  rod: 0,                    // BARU: 0 = Joran Bambu, 1 = Joran Kayu Halus, 2 = Joran Bintang Seruni
}

// Upgrade alat perawatan bunga (khusus Penerima, PRIVAT):
state.careTool       // number: 0 = Sederhana, 1 = Tembaga, 2 = Embun Liora (default 0)

// Riwayat perawatan Miso (diperkaya secara backward-compatible):
state.cat.last = {
  task: 'eat' | 'wash' | 'play' | 'rest',
  role: 'sender' | 'receiver',
  at: 1700000000000,
  fish: 3,           // OPSIONAL BARU: indeks ikan bila Miso diberi makan ikan segar
}
```

### 2.2 Aturan Privasi di Kedua Server (`server.mjs` & `online/worker.mjs`)

- Saat mengirim respons untuk **`role === 'sender'`**, saring keluar data privat penerima:
  - Existing: `'petals'`, `'dew'`, `'frame'`, `'rounds'`, dan `stem.removed`.
  - Baru v12: `'receiverCoins'`, `'careTool'`.
- Data `state.anglers` (buku koleksi + stok + tier joran) bersifat terpisah per peran di dalam `state.anglers.sender` dan `state.anglers.receiver`. Untuk v12, informasi buku pancing pasangan boleh tetap dapat dibaca atau hanya menampilkan koleksi masing-masing (tetap jaga bahwa aksi mutasi hanya boleh mengubah data milik `role` pemanggil).
- Ukuran save tetap dibatasi ketat (array tetap panjang 6 untuk ikan, tidak menyimpan daftar objek per ekor) agar jauh di bawah batas 900 KB di `online/worker.mjs`.

### 2.3 Aksi `apply(state, role, action, now)` Baru & Diperbarui

| Aksi `type` | Peran | Lokasi Wajib (`action.scene`) | Efek & Validasi |
| --- | --- | --- | --- |
| `fish` | `sender` / `receiver` | `'strand'` *(opsional dicek bila dikirim, backward-compatible untuk tes v11!)* | Menangkap ikan: menerima `round` (harus sama dengan `book.total`) dan opsional `fish` (0–5) hasil minigame on-map; menambah `counts[index]++` **dan** `bag[index]++`, memperbarui `total` & `last`. |
| `sellFish` | `sender` / `receiver` | `'boathouse'` | Menjual ikan dari `anglers[role].bag`: mendukung jual 1 ekor (`fish: 0..5, count: 1..N`) atau jual semua (`all: true`). Menambah `state.coins` (pengirim) atau `state.receiverCoins` (penerima). Menolak jika stok kurang. |
| `upgradeRod` | `sender` / `receiver` | `'boathouse'` | Menaikkan `anglers[role].rod` dari `0 → 1` atau `1 → 2` bila koin peran cukup. Harga: Tier 1 = **40 koin**, Tier 2 = **95 koin**. |
| `feedFish` | `sender` / `receiver` | `'strand'` / `'room'` / `'cottage'` | Memberi makan Miso menggunakan 1 ikan dari `anglers[role].bag[fish]` (dengan idempotensi `turn === pet.turns[role] ?? 0`). Mengurangi stok 1 ekor; menaikkan `eat` lebih besar (`+38` umum/tak biasa, `+50` langka+) **dan** `play` (`+12` / `+22`); mencatat `cat.last.fish = fish`. |
| `upgradeCare` | `receiver` | `'florist'` | Menaikkan `state.careTool` dari `0 → 1` atau `1 → 2` memakai `state.receiverCoins`. Harga: Tier 1 = **45 koin**, Tier 2 = **110 koin**. |
| `care` | `receiver` | (kamar/meja) | Tetap sama secara API; bila `state.careTool >= 2` dan `action.quick === true` serta `!gift.packed`, ritual ringkas tetap mencatat perawatan penuh. Pada pot dengan `careTool >= 2`, air otomatis dibatasi aman di `Math.min(Math.max(gift.water, 78), 82)` bila sebelumnya `<= 82` agar tidak mudah tergenang (`> 90`). |

> **Penting untuk kompatibilitas tes v11:** Tes di `tests/v11.test.mjs` memanggil `apply(state, role, { type: 'fish', round: 0 })` tanpa `scene` dan tanpa `fish`. Oleh karena itu, bila `action.fish` tidak diberikan, `saveCatch()` tetap mengundi dengan `chooseFish(Math.random())` seperti v11!

---

## 3. Ekonomi Ikan, Joran, & Alat Rawat Bunga

### 3.1 Daftar Ikan, Harga Jual, & Profil Gerak Memancing

| Idx | Ikan | Rarity | Peluang Dasar (Tier 0) | Harga Jual | Profil Gerak Stardew (Cozy) |
| ---: | --- | --- | ---: | ---: | --- |
| 0 | Teri Perak | Umum | 38% | 4 koin | Tenang, gerak pelan di tengah-bawah |
| 1 | Belanak Pasir | Umum | 29% | 6 koin | Alun lembut, sesekali naik perlahan |
| 2 | Kakap Koral | Tak biasa | 18% | 10 koin | Mulai lincah, jeda sebentar lalu pindah |
| 3 | Ikan Kupu Senja | Langka | 10% | 18 koin | Mengayun cepat dengan perpindahan jauh |
| 4 | Pari Bulan | Epik | 4% | 32 koin | Meluncur lebar & berubah arah tak terduga |
| 5 | Koi Bintang | Legendaris | 1% | 60 koin | Lincah & dramatis, tapi tetap adil di Joran Tier 1–2 |

*Penyeimbangan dengan kurir motor:* Kurir motor memberi `10–15 koin` per ~15 detik (stabil & paling cepat), sedangkan memancing memberi rata-rata ~8–12 koin per tangkapan dengan variasi santai, plus koleksi buku & pakan spesial Miso.

### 3.2 Tiga Tier Joran Pancing

| Tier | Nama | Harga | Tinggi Bar Hijau | Stabilitas & Peluang |
| ---: | --- | ---: | ---: | --- |
| 0 | Joran Bambu | Bawaan | 28% tinggi jalur | Bobot dasar `38 / 29 / 18 / 10 / 4 / 1`, laju turun progres normal |
| 1 | Joran Kayu Halus | 40 koin | 36% tinggi jalur | Pantulan dasar lebih halus, laju turun progres -18%, bobot langka naik ringan (`32 / 27 / 20 / 13 / 6 / 2`) |
| 2 | Joran Bintang Seruni | 95 koin | 44% tinggi jalur | Kontrol sangat stabil, laju turun progres -35%, bobot langka terbaik (`26 / 24 / 22 / 15 / 9 / 4`) |

### 3.3 Tiga Tier Alat Rawat Bunga (Penerima)

Efek di [`grow()`](public/game.js) disimpan saat hadiah dirawat melalui `gift.careTier = Math.max(gift.careTier ?? 0, state.careTool ?? 0)` (jadi hanya memengaruhi bunga yang dirawat setelah upgrade, dan save lama tetap memakai faktor `1.0` tanpa melanggar tes v3–v9!).

| Tier | Nama | Harga (`receiverCoins`) | Efek di `grow()` (setelah dirawat) | Manfaat di `care.js` & UI |
| ---: | --- | ---: | --- | --- |
| 0 | Alat Rawat Sederhana | Bawaan | Penguapan `1.0×`, keruh `1.0×` | Ritual standar 4 langkah (vas) / 2 langkah (pot) |
| 1 | Alat Rawat Tembaga | 45 koin | Penguapan `0.9×`, keruh `0.8×` | Kecepatan aksi ritual +35%, muncul **zona aman air** pada pot agar terhindar dari tergenang |
| 2 | Alat Rawat Embun Liora | 110 koin | Penguapan `0.8×`, keruh `0.65×` | Membuka tombol **Rawat Ringkas** (1 ketukan hangat untuk bunga yang sudah lepas bungkus; ritual penuh tetap tersedia), siram pot otomatis berhenti aman (anti-tergenang) |

---

## 4. Hapus Teleport Instan & Navigasi Fisik

Semua lompatan lokasi instan dihapus agar perjalanan terasa nyata dan peluang berpapasan dengan pasangan meningkat:

| Sumber Shortcut Lama | Perubahan di v12 |
| --- | --- |
| **Pengaturan → Rawat Miso** & **Pantai Seruni** (`menu()`) | Dihapus dari Pengaturan. Pemain berjalan ke Pantai Seruni (atau sapa Miso di kamar/rumah) untuk merawat Miso. |
| **HUD Saldo Koin** (`data-act="job"`) | Tidak lagi langsung membuka kurir dari mana saja. Menampilkan saldo masing-masing peran (`coins` / `receiverCoins`); saat diketuk membuka ringkasan Kantong/Catatan, bukan teleport ke motor. |
| **Bukit Liora → Tepi Laut** (`data-act="coast"`) | Dihapus dari Bukit Liora karena area kelopak/embun sudah terintegrasi di sisi timur **Pantai Seruni** (`spots.strand`). |
| **Dialog Selesai Kurir / Kirim Hadiah / Meja Kosong** (`Ke alun-alun`, `Lihat kamar`) | Hanya menutup dialog kembali ke lokasi pemain saat ini (`Tutup` / `Kembali`). |
| **HUD `visit` / `walk:...` / Peta Desa** | Semua tombol navigasi di dock harus memakai `walk:<tujuan>` (karakter benar-benar berjalan ke pintu/gerbang/jalur). Tidak ada `scene = ...` instan kecuali saat melewati pintu/gerbang fisik atau `desk` dari dekat meja kamar. |

---

## 5. Item Bar (Hotbar), Overlay Item di Tangan, & Sinkronisasi Pasangan

### 5.1 Desain Hotbar Mobile-First
- Terletak ringkas di bawah layar (selaras dengan joystick kiri bawah dan tombol aksi kontekstual kanan bawah — tidak menutup tengah layar).
- **4 slot pegang cepat + 1 tombol Tas/Buku**:
  - Slot 1: **Tangan kosong** (atau ketuk ulang slot aktif untuk melepas pegangan).
  - Slot alat tetap: **Joran** (sesuai tier pemain) + khusus Penerima **Alat Rawat** (sesuai tier `careTool`).
  - Slot ikan: menampilkan ikan yang sedang dipilih dari **Kantong Ikan** (dengan badge jumlah stok, mis. `×3`).
- Ketuk tombol **Tas & Koleksi** membuka dialog dua tab:
  1. **Kantong**: daftar stok ikan + tombol *"Pegang di tangan"*, info joran & alat rawat aktif.
  2. **Buku Pancing**: koleksi 6 spesies abadi milik pemain (jumlah tertangkap seumur hidup, kelangkaan, deskripsi singkat).

### 5.2 Karakter Memegang Item & `presence.held`
- Tidak menggandakan sprite sheet karakter di `art/actors.mjs`.
- Di `public/walk.js`, `actor()` menambahkan elemen anak kecil `.held-item` yang diposisikan di sisi tangan/atas kepala sesuai arah hadap & diangkat lembut saat berjalan.
- Payload `presence` di `server.mjs` & `online/worker.mjs` menerima field opsional `held` yang tervalidasi ketat (contoh: `null` atau `{ kind: 'rod', tier: 0..2 }` / `{ kind: 'care', tier: 0..2 }` / `{ kind: 'fish', id: 0..5 }`).
- **Kompatibilitas mundur**: klien lama tanpa `held` tetap diterima (`held = null`).

---

## 6. Mekanik Memancing On-Map (Cozy Stardew)

- Berlangsung **langsung di atas pemandangan Pantai Seruni** (tidak membuka modal `.veil` gelap yang menutupi laut).
- Alur:
  1. Pemain berjalan ke ujung dermaga (`fishDock`) — bila belum memegang joran, otomatis menyiapkan joran aktif atau memberi petunjuk singkat.
  2. Ketuk **Lempar kail** → karakter menghadap laut memegang joran, tali kail & pelampung muncul di air Pantai Seruni.
  3. Pelampung tenggelam + bunyi lonceng + tanda `!` → ketuk **Tarik!** → ikan diundi saat ini berdasarkan tier joran (`rod`).
  4. **Panel tabung vertikal orisinal Liora** muncul di samping karakter:
     - Kiri: gambar **joran & gulungan** sesuai tier (gulungan berputar saat ditahan).
     - Tengah: jalur air biru berisi **bar tangkap hijau** + **ikon ikan**. Tahan sentuhan (di seluruh area kanan/layar sentuh atau tombol spasi) untuk menaikkan bar; lepas untuk menurunkan dengan gravitasi lembut & pantulan lunak di dasar.
     - Kanan: **meteran progres** vertikal (mulai dari 28%, naik saat ikan berada di dalam bar hijau, turun pelan saat di luar; warna berubah oranye → kuning → hijau).
  5. Meteran penuh (100%) → ikan melompat + kartu tangkapan muncul → langsung tersimpan ke **Buku Pancing** & **Kantong** (dan bisa langsung dipilih untuk **dipegang di tangan**!).
- **Optimasi Android:** Gerakan bar hijau, ikan, dan skala meteran wajib memakai `transform: translate3d(...)` / `scaleY(...)` (tanpa repaint canvas besar per frame).

---

## 7. Pondok Pancing Seruni (`boathouse`) & NPC Pak Darmo

### 7.1 Eksterior di Pantai Seruni (`art/strand.mjs` & `public/layout.js`)
- Tambahkan **Pondok Pancing** (bangunan kayu pesisir beratap biru-sabak dengan papan gantung ikan, lentera malam, dan pintu kayu) di sisi barat-utara Pantai Seruni, menyatu dengan palet `art/strand.mjs`.
- Tata ulang posisi spot Miso (keranjang hangat di dekat pasir/teras) dan jalur lantai `floors.strand` agar **pintu Pondok Pancing, Dermaga, Miso, Area Kelopak/Embun, dan Jalan Pulang ke Bukit** semuanya dapat dicapai lancar dari semua titik kedatangan.

### 7.2 Interior Pondok Pancing (`boathouse`)
- **4 kondisi waktu & cuaca**: `v12-boathouse-day.png`, `night`, `rain`, `storm` (`480 × 320` piksel native, gaya konsisten dengan `v7-florist` & `v8-bakery`).
- **Panel jendela kaca** didaftarkan di `glassPanes.boathouse` (`public/views.js`) agar hujan terlihat jatuh di luar kaca.
- **3 titik interaksi di dalam pondok**:
  1. **Pak Darmo (NPC)** di balik meja kayu — menyapa dengan dialog kontekstual (waktu, cuaca saat itu, ikan yang sedang dipegang pemain, atau komentar tentang tier joran).
  2. **Peti Jual Ikan** — menjual ikan satuan atau seluruh isi kantong ke dompet peran masing-masing.
  3. **Rak Joran** — melihat perbandingan 3 tier joran dan melakukan upgrade.
- **Audio orisinal**: Tambah aransemen `boathouse` di `public/music.js` (harpa/petikan pesisir hangat, ~76 BPM, `inside: true`), sehingga lulus uji 32 birama di `tests/v4.test.mjs` dan siap dirender ulang oleh `android/render-audio.mjs`.

### 7.3 Karakter NPC `Pak Darmo`
- Dibuat lewat generator piksel prosedural (`art/strand-sprites.mjs` atau `art/npc.mjs`) memakai palet & skala 32 px yang sama dengan `art/actors.mjs` agar terlihat serasi di dunia Liora:
  - Sprite berdiri + animasi berkedip/idle ringan di dalam Pondok Pancing.
  - Potret wajah hangat untuk dialog interaksi.

---

## 8. Pembagian Paket Kerja (Antigravity ↔ GPT/Codex)

Untuk menghindari konflik file, implementasi Versi 12 dipecah menjadi **4 paket berurutan/paralel** dengan kepemilikan file yang tegas:

| ID | Paket | Kepemilikan File Utama | Lingkup | Ketergantungan |
| --- | --- | --- | --- | --- |
| **T-004** | **Paket A · Mesin Simulasi, Ekonomi & Server** | `public/game.js`, `public/companions.js`, `server.mjs`, `online/worker.mjs`, `tests/v12.test.mjs` | Dompet terpisah (`receiverCoins`), `bag` & `rod` 3 tier, `sellFish`, `upgradeRod`, `feedFish`, `careTool` 3 tier & `upgradeCare`, privasi server, validasi `presence.held` | Setelah PR spesifikasi (`T-003`) disetujui |
| **T-005** | **Paket B · Aset Pixel Art, Peta Pondok, Pak Darmo & Musik** | `art/strand.mjs`, `art/strand-sprites.mjs`, `art/build-strand.mjs`, `art/boathouse.mjs` (baru), `public/img/v12-*`, `public/layout.js`, `public/views.js`, `public/music.js` | Eksterior pondok di `strand`, interior `boathouse` 4 cuaca + kaca, sprite & potret **Pak Darmo**, sprite 3 tier joran & alat rawat, aransemen musik `boathouse` | Bisa paralel dengan Paket A! |
| **T-006** | **Paket C · Mancing On-Map Stardew, Interaksi Pondok, Pak Darmo & Rawat Upgrade** | `public/shore.js`, `public/care.js`, `public/style.css` | Panel tabung vertikal on-map (Cozy Stardew), UI Peti Jual / Rak Joran / Dialog Pak Darmo, indikator batas aman & Rawat Ringkas di `care.js` | Setelah Paket A & B |
| **T-007** | **Paket D · Hotbar, Pegang Item, Hapus Teleport & Integrasi v12** | `public/walk.js`, `public/app.js`, `public/art.js`, `Konsep.md`, `tests/v12.test.mjs` | Hotbar mobile 4–5 slot + Tas/Buku, render `.held-item` pada karakter & pasangan, hapus seluruh teleport instan, integrasi Toko Bunga (upgrade `careTool`), audit performa Android & finalisasi tes | Setelah Paket A, B, C |

---

## 9. Checklist Verifikasi & Performa Android

Sebelum rilis v12 dinyatakan selesai:
1. `node --test` lulus 100% (seluruh 40 tes v3–v11 tetap hijau + tes baru `tests/v12.test.mjs`).
2. Save v11 lama dapat dimuat tanpa error untuk kedua peran (`sender` & `receiver`).
3. Data privat penerima (`receiverCoins`, `careTool`, `petals`, `dew`, `frame`, `rounds`, tangkai `removed`) terverifikasi tidak bocor di `server.mjs` maupun `online/worker.mjs`.
4. Semua titik interaksi di `strand` dan `boathouse` terverifikasi dapat dijangkau dengan `route()` dari setiap pintu kedatangan.
5. Animasi memancing on-map & overlay item di tangan tidak memicu pembuatan kanvas baru tiap frame (tetap ringan di Mode Ringan / Redmi Note 14 4G).
6. Cek ulang `android/render-audio.mjs` untuk 77 variasi musik (11 lokasi × 7 variasi) sebelum build APK v12.

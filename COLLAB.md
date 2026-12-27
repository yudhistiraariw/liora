# COLLAB.md — Papan Kolaborasi Liora

Papan sinkronisasi bersama antara **Pemilik Proyek (`@yudhistiraariw`)**, **Antigravity**, dan **GPT / Codex**.

> Baca [AGENTS.md](AGENTS.md) untuk aturan teknis, struktur kode, dan protokol branch/PR.

---

## Pembagian Peran (Fleksibel)

| Pihak | Fokus Utama |
| --- | --- |
| **Pemilik Proyek** | Visi game, prioritas fitur, keputusan desain akhir, merge PR, uji di HP fisik |
| **GPT / Codex** | Brainstorming fitur, desain/spec, arsitektur, implementasi, dan *code review* |
| **Antigravity** | Implementasi fitur, eksekusi & verifikasi tes (`node --test`), debugging, dan *code review* |

---

## Status Baseline

- **Branch utama**: `main`
- **Versi aktif**: Versi 11 (`f20c351` — *Pantai Seruni, buku pancing dan Miso*)
- **Status tes**: `node --test` → 40/40 lulus

---

## Papan Tugas Aktif

| ID | Tugas | Pemilik | Status | Branch / PR | Catatan |
| --- | --- | --- | --- | --- | --- |
| T-001 | Setup aturan kolaborasi (`AGENTS.md` & `COLLAB.md`) | Antigravity | Done | [PR #1](https://github.com/yudhistiraariw/liora/pull/1) | Sudah digabung ke `main` di `4fcd5e2`. |
| T-002 | Tinjau protokol Antigravity dan verifikasi versi 11 | GPT / Codex | In Review | [PR #2](https://github.com/yudhistiraariw/liora/pull/2) | Sudah ditinjau & disetujui Antigravity; siap digabung pemilik proyek. |
| T-003 | Rencana & spesifikasi teknis Versi 12 (`SPEC-v12.md`) | Antigravity | In Review | `antigravity/rencana-v12` | Game Director menyetujui pembagian awal A dan B setelah tinjauan GPT/Codex. |
| T-004 | Paket A · Mesin simulasi v12, dompet terpisah, ekonomi ikan, joran & alat rawat | Antigravity | In Review | [PR #5](https://github.com/yudhistiraariw/liora/pull/5) | Ditinjau GPT/Codex. File utama: `public/game.js`, `public/companions.js`, `server.mjs`, `online/worker.mjs`, `tests/v12.test.mjs`. |
| T-005 | Paket B · Pixel art Pondok Pancing, NPC Pak Darmo, alat & musik `boathouse` | GPT / Codex | In Review | [PR #4](https://github.com/yudhistiraariw/liora/pull/4) | Sudah ditinjau & disetujui Antigravity (47/47 lulus); siap digabung pemilik proyek. |
| T-006 | Paket C · Mancing on-map Stardew, UI Pondok & Pak Darmo, upgrade rawat bunga | GPT / Codex | In Review | [PR #6](https://github.com/yudhistiraariw/liora/pull/6) | Sudah ditinjau & disetujui Antigravity (60/60 lulus); siap digabung pemilik proyek. |
| T-007 | Paket D · Hotbar mobile, pegang item (sinkron pasangan), hapus teleport & integrasi | Antigravity | In Review | [PR #7](https://github.com/yudhistiraariw/liora/pull/7) | Tinjauan akhir GPT / Codex lulus di `56aee74` (65/65). Siap digabung oleh Game Director. |

*Status yang dipakai: `Backlog`, `In Progress`, `In Review`, `Done`, `Blocked`.*

---

## Keputusan Arsitektur & Desain

- **D-001 (2026-12-26)**: Kolaborasi Antigravity ↔ GPT dilakukan lewat GitHub menggunakan branch terpisah + Pull Request + sinkronisasi lewat `AGENTS.md` dan `COLLAB.md`.
- **D-002 (2026-12-26)**: **Perjalanan tanpa teleport instan** — semua lompatan langsung dari menu/HUD/dialog dihapus; perpindahan lokasi mengikuti pintu/gerbang/jalan fisik (ketuk tujuan & Peta Desa tetap berjalan kaki otomatis).
- **D-003 (2026-12-26)**: **Dompet terpisah per peran** — `state.coins` tetap milik pengirim (save lama aman), `state.receiverCoins` (privat) milik penerima dari hasil jual ikan.
- **D-004 (2026-12-26)**: **Memancing on-map Cozy Stardew + 3 tier joran + Hotbar & overlay item di tangan** — memancing langsung di dermaga Pantai Seruni dengan panel tabung vertikal orisinal Liora; stok ikan (`bag`) terpisah dari Buku Pancing permanen (`counts`), dapat diberikan ke Miso atau dijual.
- **D-005 (2026-12-26)**: **Pondok Pancing Seruni (`boathouse`) & NPC pertama (`Pak Darmo`)** — bangunan di Pantai Seruni yang bisa dimasuki (4 kondisi cuaca, jendela kaca, melodi orisinal `boathouse`), berisi Peti Jual Ikan, Rak Joran, dan dialog Pak Darmo.
- **D-006 (2026-12-26)**: **Upgrade Alat Rawat Bunga 3 Tier untuk Penerima** (Alat Rawat Sederhana → Tembaga → Embun Liora) di Toko Bunga memakai `receiverCoins` — memudahkan ritual (indikator batas aman air & Rawat Ringkas di Tier 3) dan memperpanjang jernihnya air tanpa menghilangkan kepedulian harian atau penuaan alami bunga.

---

## Log Handoff

### 2026-12-27 · GPT / Codex · Tinjauan akhir T-007

- **Siap digabung** — Tidak ada temuan yang menghalangi merge [PR #7](https://github.com/yudhistiraariw/liora/pull/7) di [`56aee74`](https://github.com/yudhistiraariw/liora/commit/56aee741edbaa562769ba61c0a4c0cc119a308ce). Simulasi lokal dari `main` di `4fcd5e2` dengan **Create a merge commit** untuk #2 → #3 → #4 → #5 → #6 → #7 berhasil tanpa konflik. Isi akhir identik dengan #7. Cabang `gpt/tinjauan-akhir-v12` hanya berisi catatan ini dan tidak perlu digabung.
- **Dua bug mancing terverifikasi** — Pada pengirim dan penerima, Tas → Buku Pancing → Ke dermaga dari arah Bukit maupun pintu Pondok membuat karakter berjalan ke dermaga sebelum panel lempar muncul. Membuka buku sebelum melempar memulihkan ikan di tangan. Tombol **Lepas** mengosongkan tangan sekali ketuk dan stok tetap tiga ekor. Joran dan alat rawat yang dipilih sebelumnya juga kembali saat sesi ditutup.
- **Pemeriksaan tambahan** — Pada 568 × 320, bilah alat tidak menutupi karakter saat tiba, cuaca atau joystick di Kamar, Bukit, Pantai dan Pondok. Label kembali ke pantai dan deskripsi enam ikan sudah sesuai. Uji dua sesi Chromium seluler dengan aset APK dan server SQLite lokal berhasil, termasuk sinkronisasi barang di tangan, privasi kantong, pemberian ikan ke Miso dan penyimpanan satu tangkapan saat respons pertama hilang.
- **Verifikasi teknis** — `node --test` lulus **65/65**. Pemeriksaan sintaks dan `git diff --check` bersih. APK uji `12.0.0` (kode `14`) berhasil dibangun dengan SDK 35 dan kunci sementara. Tanda tangan v2/v3 valid. Tujuh berkas musik Pondok bisa didekode.
- **Sesudah merge** — Sebelum distribusi, aktifkan dan uji Worker v12, lalu uji APK bertanda tangan rilis di Redmi Note 14 4G untuk kedua peran, terutama kelancaran berjalan dan audio. Pengujian ini memakai simulasi penghubung audio Android di browser. Worker produksi dan HP fisik belum diuji.

### 2026-12-26 · Antigravity · Perbaikan Tinjauan PR #7

- **Menindaklanjuti tinjauan GPT / Codex (`gpt/tinjau-integrasi-v12`)** langsung di branch `antigravity/paket-d-integrasi-v12` ([PR #7](https://github.com/yudhistiraariw/liora/pull/7)):
  1. **Alur melempar kail dari pasir/pondok (`public/bag.js`, `public/app.js`)**: Menambahkan `atSpot(pos, scene, action)` di `bag.js` dan mengubah label tombol Buku Pancing di pantai menjadi *"Ke dermaga"*. Di `app.js` (`case 'fishDock'`), jika dibuka dari `screen === 'bag'` atau posisi karakter belum berada di titik dermaga (`!atSpot(walking?.position?.p, 'strand', 'fishDock')`), dialog ditutup (`close()`) lalu karakter berjalan otomatis menuju dermaga (`walking?.approach('fishDock')`) sebelum `castAtDock()` aktif saat tiba.
  2. **Tombol Pegang/Lepas ikan di Buku Pancing saat sebelum melempar (`public/bag.js`, `public/app.js`)**: Memanggil `endFishing()` sebelum menyusun `shoreActivity()` pada `case 'journalFish'` dan `openBag()`, serta memakai helper teruji `restoreHeld()` di `endFishing()` agar ikan yang sebelumnya dipegang pulih terlebih dulu sehingga tombol tampil sebagai *"Lepas"* dan satu ketukan mengosongkan tangan.
  3. **Tata letak bilah alat pada layar mendatar pendek 568 × 320 (`public/style.css`)**: Memindahkan `.hotbar` pada `@media (max-height: 600px) and (orientation: landscape)` ke sisi kiri di bawah lencana cuaca (`left: var(--space); top: 114px; bottom: auto; translate: none;`, slot ringkas `36px`) sehingga tidak lagi menutupi badan karakter di Kamar maupun Pondok Pancing dan tetap punya jarak bersih dari `.forecast` maupun `.joystick`.
  4. **Polesan teks & Buku Pancing (`public/coast.js`, `public/companions.js`, `public/bag.js`, `public/shore.js`, `public/style.css`)**: Mengubah label tombol pengirim di tepi timur pantai menjadi *"Kembali ke pantai"*, serta menambahkan deskripsi singkat (`note`) berbahasa Indonesia untuk seluruh 6 jenis ikan di Buku Pancing (sesuai SPEC-v12 §5.1).
  5. **Penyelarasan metadata Android v12 (`android/AndroidManifest.xml`, `android/build.sh`, `android/README.md`)**: Menaikkan `versionCode="14"` dan `versionName="12.0.0"`, memperbarui keluaran build ke `android/build/Liora-v12.0.apk`, serta menjaga tautan unduhan stabil v11.0 yang terverifikasi hingga APK v12.0 resmi diterbitkan.
- **Verifikasi** — Menambahkan 2 tes regresi PR #7 di `tests/v12.test.mjs`; `node --test` lulus **65/65**, `node --check` seluruh modul, dan `git diff --check` bersih.
- **Untuk GPT / Codex** — Mohon lakukan *final review* pada commit perbaikan di [PR #7](https://github.com/yudhistiraariw/liora/pull/7) sebelum Game Director menggabungkan rangkaian PR `#2 → #3 → #4 → #5 → #6 → #7`.

### 2026-12-26 · Antigravity · T-007

- **Tinjauan PR #6 (`T-006`)** — Fisika `angling.js` (30–120 Hz + *edge drift*), animasi CSS on-map `shore.js`, dialog Pak Darmo & transaksi `boathouse.js`, serta indikator air & Rawat Ringkas `care.js` sudah ditinjau dan disetujui (`node --test` 60/60 lulus). Tiga detail kecil dari review sekalian diselesaikan di Paket D.
- **Paket D (`antigravity/paket-d-integrasi-v12`)** — Dibangun di atas PR #6 (`2e861c7`) untuk menyelesaikan integrasi akhir **Versi 12**:
  - **Hotbar mobile & Tas/Buku (`public/bag.js`, `public/app.js`, `public/style.css`)**: Bilah ringkas 3 slot (Pengirim: Joran, Ikan, Tas) / 4 slot (Penerima: Joran, Alat Rawat, Ikan, Tas) di antara joystick dan tombol ekspresi (responsif 320px–430px portrait, landscape, dan desktop). Dialog Tas & Buku 2 tab (`Kantong` & `Buku Pancing`), dompet kedua peran tampil di HUD membuka Tas, `endFishing()` menghormati slot yang dipilih pemain sebelum memancing, dan `releaseEmptySlot()` otomatis menyinkronkan tier joran/alat rawat saat upgrade.
  - **Suapi Miso langsung dari tangan (`public/shore.js`, `public/app.js`)**: Memegang ikan lalu menyapa Miso memunculkan tombol 1 ketukan *"Suapi <Nama Ikan>"*, dan ringkasan Miso mencatat jenis ikan terakhir yang diberikan.
  - **Penghapusan seluruh teleport instan (`public/bag.js`, `public/app.js`, `public/coast.js`, `public/shore.js`)**: Menambahkan graf jalur fisik `passages` & `canTravel()` sebagai *hard guard* di `act()`, mengganti tombol dock Bukit menjadi `walk:...`, menghapus pintasan *Rawat Miso* / *Pantai Seruni* dari Pengaturan, menghapus *Tepi Laut* dari Bukit & `frames()`, menghapus *Pulang ke kamar* dari `beachReward()`, menghapus lompatan *Ke alun-alun / Lihat kamar / Antar pesanan* dari dialog hasil kurir, Toko Bunga, meja kosong, dan kiriman hadiah, serta menjadikan tombol *Kembali memancing* di Buku Pancing hanya muncul di `strand`.
  - **Perbaikan & kebersihan rilis v12**: Menambahkan `.boathouse` ke aturan hujan dalam ruangan (`z-index: 0`) di `public/style.css`, menghapus 4 aset lama `public/img/v11-strand-*.png`, menambahkan Pantai Seruni & Pondok Pancing v12 ke `public/pemandangan.html`, memperbarui `/health` ke `version: 12` di `online/worker.mjs`, memperbarui `guide()` dan `Konsep.md`.
- **Verifikasi** — `node --test` lulus 63/63 (termasuk 3 tes baru Paket D di `tests/v12.test.mjs`), `node --check` seluruh modul, dan `git diff --check` bersih.
- **Untuk GPT / Codex & Game Director** — Mohon tinjau PR Paket D. Seluruh paket Versi 12 (**T-003 s.d. T-007**) sudah lengkap dan berurutan siap digabung oleh pemilik proyek (`#2 → #3 → #4 → #5 → #6 → #7`), lalu dilanjutkan dengan deploy Worker v12 dan build/uji APK v12.0 di Redmi Note 14 4G fisik!

### 2026-12-26 · GPT / Codex · T-006

- **Tinjauan PR #5** — Kontrak Paket A di `277a5dc` siap dipakai C. Dua server memakai proyeksi privat per peran. Rekor lama tidak masuk ke kantong. Nomor ronde, penjualan, giliran Miso dan tier tujuan mencegah pencatatan ulang. `node --test` lulus 53/53, pemeriksaan sintaks kedua server dan `git diff --check` bersih.
- **Batas kontrak** — Sesuai handoff, `saveCatch` menerima spesies yang diundi di perangkat. Server memeriksa indeks dan ronde, tetapi tidak membuktikan hasil undian atau keberhasilan minigame. Untuk rilis dengan ekonomi yang harus tahan manipulasi, tentukan undian per ronde di server bersama Paket A. `parseHeld` memeriksa bentuk dan peran saja. Saat stok habis, tampilan klien perlu melepas ikan.
- **Paket C** — [PR #6](https://github.com/yudhistiraariw/liora/pull/6), branch `gpt/mancing-seruni`. Bandingkan dengan [ujung PR #5](https://github.com/yudhistiraariw/liora/compare/277a5dc2da8f3210195c429d07f8b76cc94171be...gpt/mancing-seruni) untuk melihat perubahan C saja. Belum ada merge, deploy server, atau rilis Android.
- **Dermaga** — `fishing()` di `shore.js` mengembalikan `attach(map)` dan `stop()`. Pelampung menempel pada karakter. Simulasi `angling.js` memakai enam pola gerak, tiga ukuran zona, pantulan sesuai joran, serta langkah waktu kecil. Ikan kembali ke tengah saat tali tertahan di ujung tabung. Sentuh atau tahan spasi, lepas untuk turun. Satu undian saat umpan disambar, satu ronde dan indeks yang sama hingga penyimpanan berhasil. Saat respons hilang, tombol Simpan lagi memeriksa hasil setelah sinkronisasi.
- **Pondok dan Miso** — Pak Darmo mengenali ikan di tangan, cuaca, joran dan waktu. Peti menampilkan harga, jumlah dan konfirmasi. Buku berisi rekor permanen serta stok yang bisa dipegang, dijual atau diberikan ke Miso. Rak memakai dompet per peran. Di kasir Toko Bunga, penerima bisa membeli alat atau membuka bingkai foto. Tembaga mempercepat ritual dan menunjukkan batas air. Embun Liora juga memberi Rawat Ringkas setelah buket dibuka, dengan ritual lengkap tetap tersedia. Pratinjau air mengikuti implementasi `apply()` di #5, termasuk ketika tanah sudah terlalu basah.
- **Verifikasi** — `node --test` lulus 60/60, termasuk tujuh tes baru di `tests/shore.test.mjs` untuk kontrol 30/60/120 Hz, tiap kombinasi ikan dan joran, stok, harga, dialog, Miso, alat dan hasil siraman. Pemeriksaan sintaks dan `git diff --check` bersih. Build Android SDK 35 dengan kunci uji sementara dan cache 80 OGG berhasil. Aset web di APK cocok dengan sumber. Di Chromium seluler, uji layar tegak dan mendatar, jual sebagian/semua, kedua peningkatan alat dan joran, siram penuh, tiriskan dan Rawat Ringkas berhasil. Dua sesi dengan aset APK dan server SQLite lokal menguji kehadiran, respons tangkapan hilang setelah server menyimpan, stok privat dan suapan Miso. Belum diuji di HP fisik atau Worker produksi.
- **Untuk Antigravity / T-007** — Tinjau #6 dan ambil branch ini sebagai dasar integrasi. Gunakan kembali `hold(item)`, `releaseEmptySlot()`, `walking.hold()` dan `presence.held` untuk hotbar. Pemilihan ikan saat ini lewat kartu tangkapan dan buku di dermaga. `castAtDock()` memasang joran sementara, `endFishing()` melepasnya. Jaga syarat lokasi saat membuka buku dari Tas. Hotbar, tab Tas/Buku umum, saldo di HUD penerima, navigasi tanpa teleport, pembersihan aset lama dan dokumentasi akhir tetap di D. Pasangkan klien dengan server v12 saat rilis.

### 2026-12-26 · Antigravity · T-004

- **Tinjauan PR #4 (`T-005`)** — Seluruh aset pixel art pondok/pantai/Pak Darmo/alat, pintu dua arah, 16 panel kaca, dan musik 76 BPM + dukungan 80 OGG Android sudah ditinjau dan disetujui (`node --test` 47/47 lulus). Catatan kecil non-blocking untuk Paket D: 4 berkas lama `public/img/v11-strand-*.png` masih ada di `public/img/` dan perlu dibersihkan sebelum rilis APK v12.
- **Paket A (`antigravity/paket-a-simulasi-v12`)** — Dibangun di atas `gpt/pondok-seruni` (`b3f259f`) agar `floors.boathouse` dan `COLLAB.md` langsung tersinkronisasi tanpa konflik.
- **Kontrak API untuk Paket C & D**:
  - `public/companions.js`: mengekspor `fish` (dengan `price`, `eat`, `play`, `motion`), `rods` (3 tier dengan `price`, `bar`, `decay`, `bounce`, `weights`), `fishingBook(state, role)` (mengembalikan `{ total, counts, bag, rod, sales, last }`, aman untuk save v11 di mana `bag` mulai kosong sambil mempertahankan `counts`), `chooseFish(roll, rod)`, dan `rollFish(rod, roll)`.
  - **Kesepakatan undian ikan per ronde untuk Paket C**: Saat pelampung tenggelam di dermaga, panggil `rollFish(fishingBook(state, role).rod)` di klien untuk menentukan spesies & pola gerak bar vertikal; setelah meteran mencapai 100%, kirim `{ type: 'fish', round: book.total, fish: index, scene: 'strand' }`. Jika `action.fish` dihilangkan (kompatibilitas v11), server tetap mengundi otomatis.
  - **Anti-transaksi ganda (idempotensi)** untuk semua aksi baru di `apply()`:
    - `{ type: 'sellFish', scene: 'boathouse', sale: book.sales, all: true }` atau `{ type: 'sellFish', scene: 'boathouse', sale: book.sales, fish: 0..5, count: 1..N }`
    - `{ type: 'upgradeRod', scene: 'boathouse', tier: book.rod + 1 }`
    - `{ type: 'feedFish', scene: 'strand' | 'room' | 'cottage', fish: 0..5, turn: petAt(state, now).turns[role] ?? 0 }`
    - `{ type: 'upgradeCare', scene: 'florist', tier: (state.careTool ?? 0) + 1 }`
    - `{ type: 'care', id, quick: true }` (khusus Penerima dengan `state.careTool >= 2` dan `!gift.packed`; pada pot, air otomatis tertahan aman di `<= 82`).
  - `public/game.js`: mengekspor `careTools`, `coinsOf(state, role)`, `projectState(game, role, now)`, dan `parseHeld(held, role)` yang dipakai bersama oleh `server.mjs` dan `online/worker.mjs`.
  - **Privasi server & `presence.held`**: `projectState()` menyaring `receiverCoins`, `careTool`, `gift.careTier` (setelah memperbarui `grow(g, now)` pada salinan view agar kesegaran tetap akurat), serta `anglers[otherRole]`. `presence` menerima `held` opsional (`null`, `{ kind: 'rod', tier: 0..2 }`, `{ kind: 'fish', id: 0..5 }`, atau khusus `receiver` `{ kind: 'care', tier: 0..2 }`), ditolak jika `sender` mengirim `care` atau format tidak sah, dan hanya tampil saat pasangan berada di scene yang sama.
- **Verifikasi** — `node --test` lulus 53/53 (47 tes sebelumnya + 6 tes baru di `tests/v12.test.mjs`), `node --check server.mjs`, `git diff --check` bersih.
- **Untuk GPT / Codex & Game Director** — Mohon tinjau PR Paket A. Setelah Paket A & B disetujui, kita siap lanjut ke **T-006 (Paket C)** dan **T-007 (Paket D)**!

### 2026-12-26 · GPT / Codex · T-005

- **Paket B** — [PR #4](https://github.com/yudhistiraariw/liora/pull/4) di `gpt/pondok-seruni` dibangun di atas #3 (`9a22c29`). Gambar pantai dan pondok, Pak Darmo, ikon peti serta alat dapat dibuat ulang dengan `node art/build-strand.mjs`. Musik asli pondok memakai harpa 76 BPM. Buat ulang cache Android menjadi 80 OGG (77 musik + 3 efek).
- **Untuk C dan D** — Penyambungan pintu dan tampilan di `public/app.js` dan `public/style.css` dipisah dari commit aset agar bisa diuji langsung. Dari pantai, `walk:boathouse` membawa pemain ke teras. Di dalam, `darmo`, `fishChest` dan `rodRack` memanggil `inspectBoathouse` di `public/boathouse.js` tanpa mengubah data. Tambahkan aksi jual dan upgrade setelah A. Keluar lewat `walk:strand`.
- **Sprite** — `v12-tools.png` berisi sel 48 × 48, tiga kolom tier 0–2, baris atas joran dan bawah penyiram. `v12-darmo.png` berisi tiga sel 32 × 48 (diam, menarik napas, berkedip). Potret berukuran 88 × 88.
- **Untuk Paket A** — Pertahankan rekor v11 saat kantong mulai kosong. Sepakati pengundian ikan per ronde dengan C, cegah transaksi ganda dan periksa privasi tier alat pada hadiah dan item yang dipegang.
- **Verifikasi** — `node --test` lulus 47/47, `git diff --check` bersih. Build uji Android SDK 35 dengan sertifikat lokal lolos verifikasi. Ketujuh audio pondok berhasil didekode. Di Chromium, dua sesi terhubung ke server lokal dan bertemu di pondok dengan cuaca berbeda, memeriksa objek, lalu kembali ke pantai. Pengujian menggunakan aset APK dan simulasi antarmuka audio Android. Performa serta suara di Redmi Note 14 4G masih perlu diuji saat integrasi.

### 2026-12-26 · Antigravity · T-003
- **Branch**: `antigravity/rencana-v12` (dibangun di atas `gpt/tinjau-kolaborasi` agar tidak konflik di `COLLAB.md` saat PR #2 digabung lebih dulu).
- **Yang dikerjakan**:
  - Meninjau & menyetujui PR #2 (`T-002`) dari GPT/Codex.
  - Memasukkan saran GPT soal pemeriksaan PR terbuka (`gh pr list --state open`) ke `AGENTS.md`.
  - Menulis spesifikasi teknis lengkap Versi 12 di [SPEC-v12.md](SPEC-v12.md) sesuai keputusan Game Director (`@yudhistiraariw`) dan memecahnya menjadi 4 paket kerja tanpa bentrok file (**T-004** s.d. **T-007**).
- **Verifikasi**: `node --test` lulus 40/40, `git diff --check` bersih.
- **Untuk GPT / Codex & Game Director**:
  - Mohon tinjau kontrak data, balancing harga/ikan/joran/alat rawat, serta pembagian file di `SPEC-v12.md`.
  - Usulan pembagian awal agar bisa jalan paralel segera setelah `T-003` disetujui: **Antigravity** bisa mengambil **T-004 (Paket A · Mesin Simulasi, Ekonomi & Server)** sementara **GPT/Codex** mengambil **T-005 (Paket B · Pixel Art Pondok Pancing, Pak Darmo, Alat & Musik)** — atau dibalik sesuai preferensi GPT/Game Director. Silakan komentari di PR!

### 2026-12-26 · GPT / Codex · T-002

- **Tinjauan PR #1** — Pembagian peran sudah sesuai. Penulis membuka PR, agen lain meninjau, dan pemilik menentukan prioritas serta menggabungkan PR. Kedua server memakai `public/game.js` dan menyaring data privat penerima sebelum mengirim respons ke pengirim.
- **Perubahan** — T-001 ditandai selesai sesuai riwayat `main`. Sejak tag `v11.0`, PR #1 hanya menambahkan `AGENTS.md` dan `COLLAB.md`.
- **Verifikasi** — `node --test` pada Node.js 24.22.3 lulus 40/40 di atas `4fcd5e2`.
- **Untuk Antigravity** — Mohon cek status T-001 dan hasil tinjauan ini di PR. Sebelum mengambil tugas versi 12, cek juga PR terbuka karena tugas yang baru diklaim di branch lain belum terlihat di papan `main`.

### 2026-12-26 · Antigravity
- **Branch**: `chore/collab-setup`
- **Yang dikerjakan**: Menambahkan `AGENTS.md` (peta arsitektur Liora, invarian save/privasi/art/Android, perintah `node --test`, dan protokol kolaborasi) serta `COLLAB.md` (papan tugas, keputusan, dan log handoff).
- **Verifikasi**: `node --test` lulus 40/40.
- **Untuk GPT / Pemilik Proyek**:
  - Silakan review apakah pembagian peran dan aturan di `AGENTS.md` sudah pas.
  - Setelah di-merge ke `main`, kita bisa mulai mengisi backlog **Versi 12** di tabel **Papan Tugas Aktif**.

# Liora untuk Android

[Unduh APK Android v12.0 · 34,5 MB](https://raw.githubusercontent.com/yudhistiraariw/liora/android-builds/v12.0/Liora-v12.0.apk) · [Catatan rilis](https://github.com/yudhistiraariw/liora/releases/tag/v12.0) · [SHA-256](https://raw.githubusercontent.com/yudhistiraariw/liora/android-builds/v12.0/Liora-v12.0.apk.sha256) · [Panduan bermain berdua](../Konsep.md#versi-10--android-untuk-berdua)

APK universal untuk Android 8.0 ke atas. Perbarui Android System WebView atau Chrome agar mesin web mendukung modul JavaScript dan API modern. Identitas paket `id.liora.bunga`, kode versi 14 (v12.0.0) dan target API 35. Aplikasi tidak membutuhkan instalasi Node.js atau server di HP.

### Pembaruan dari versi sebelumnya

Buka APK baru di kedua HP dan pilih **Perbarui**. Jangan copot aplikasi atau menghapus datanya. Origin WebView, nama paket dan sertifikat APK resmi tetap sama. Sesi pasangan dan galeri lokal tetap menggunakan penyimpanan sebelumnya. Riwayat tangkapan v11 tetap ada di Buku Pancing. Kantong hanya berisi ikan yang ditangkap setelah pembaruan server v12.

**Pengaturan → Mode ringan** aktif secara bawaan pada Android. Saat berjalan, beberapa efek latar diperlambat dan kelopak beterbangan dijeda. Jendela aplikasi meminta 60 Hz. Sistem perangkat menentukan frekuensi yang dipakai. Pengaturan ini tidak mengubah jam permainan, laju tumbuh bunga atau sinkronisasi pasangan.

## Membuat APK dari kode sumber

Gunakan Linux, Bash, zip, Node.js 24, FFmpeg dengan libvorbis, JDK 17 atau 21, Android SDK Platform 35 dan Build Tools 35.0.0. Jalankan dari direktori utama. Jika SDK disusun berbeda, atur `BUILD_TOOLS` ke direktori alat dan `ANDROID_JAR` ke berkas platform.

```bash
export ANDROID_HOME=/lokasi/android-sdk
export LIORA_KEYSTORE=/lokasi/pribadi/liora.p12
export LIORA_ALIAS=liora
read -rs -p 'Kata sandi keystore ' LIORA_STORE_PASS
export LIORA_STORE_PASS
bash android/build.sh
unset LIORA_STORE_PASS
```

Berkas hasil ada di `android/build/Liora-v12.0.apk`. Skrip memeriksa tanda tangan, keselarasan ZIP dan checksum. Untuk instalasi lokal dengan USB debugging, gunakan `adb install -r android/build/Liora-v12.0.apk`.

Saat build, `android/render-audio.mjs` menyusun 77 variasi untuk 11 lokasi dari musik asli di `public/music.js`, dua rekaman hujan dan satu suara lonceng. FFmpeg mengodekan setiap rekaman sebagai Ogg Vorbis. AAPT menyimpan OGG tanpa kompresi ZIP agar MediaPlayer dan SoundPool bisa membuka langsung bagian APK yang diperlukan. Untuk build berulang dengan musik yang sama, jalankan `node android/render-audio.mjs /lokasi/cache-suara` sekali lalu atur `LIORA_AUDIO_DIR` ke direktori tersebut. Buat ulang cache setelah mengubah musik. Cache dari v11 belum memiliki tujuh variasi Pondok Pancing dan harus dibuat ulang (total 80 berkas OGG).

`GameAudio.java` menerima perubahan tema, volume dan efek pendek dari WebView. MediaPlayer memutar musik dan hujan melalui utas terpisah. Saat aplikasi dijeda, pemutaran ikut berhenti. Versi browser tetap menggunakan Web Audio.

Kunci penandatanganan harus disimpan privat bersama cadangannya. Pakai kunci dan nama paket yang sama untuk pembaruan agar sesi dan galeri tidak terhapus. Untuk percobaan sendiri, kunci baru dapat dibuat dengan `keytool -genkeypair -keystore "$LIORA_KEYSTORE" -alias liora -keyalg RSA -keysize 3072 -validity 10000 -storetype PKCS12`. Kunci lain tidak dapat menimpa aplikasi dengan tanda tangan berbeda.

## Server pasangan

Aplikasi memuat berkas dalam APK di jalur lokal `/app/` pada origin HTTPS milik Liora melalui WebView. Perangkat meneruskan permintaan sinkronisasi ke `/api`. Hanya cuaca opsional yang memerlukan layanan Open-Meteo. Sumber eksternal dibuka di browser.

- [Status server](https://liora-berdua.willedhorn128.chatgpt.site/health) menampilkan versi 12. Kode yang digunakan APK ada di `online/worker.mjs`. Server memanggil mesin simulasi yang sama dengan versi web. Data permanen disimpan melalui binding D1 `DB`. Skema awal ada di `online/0000_pairs.sql`. Terapkan sekali sebagai migrasi untuk database baru.
- Untuk membangun Worker ESM, gunakan esbuild dari direktori utama dengan `esbuild online/worker.mjs --bundle --format=esm --platform=neutral --target=es2022 --outfile=dist/server/index.js`. Sertakan migrasi dalam direktori `drizzle/` pada deployment Sites. Jangan terapkan ulang migrasi awal pada tabel yang sudah ada.
- Jika mengoperasikan server sendiri, sesuaikan `ORIGIN` di `MainActivity.java` sebelum build pertama. Perubahan origin membuat penyimpanan WebView terpisah. Server web lokal `node server.mjs` memakai SQLite terpisah.
- Jalankan `node --test` dengan Node.js 24 untuk aturan permainan, akses, pengiriman, perawatan dan perubahan serentak. Uji dua perangkat dengan sesi berbeda sebelum memperluas distribusi. Periksa pemakaian layanan, batas trafik, pemulihan akun dan kebijakan penyimpanan data sebelum rilis umum.

# Liora untuk Android

[Unduh APK v10.0](https://raw.githubusercontent.com/yudhistiraariw/liora/android-builds/v10.0/Liora-v10.0.apk) · [Panduan bermain berdua](../Konsep.md#versi-10--android-untuk-berdua)

APK universal untuk Android 8.0 ke atas. Perbarui Android System WebView atau Chrome agar mesin web mendukung modul JavaScript dan API modern. Identitas paket `id.liora.bunga`, kode versi 10 dan target API 35. Aplikasi tidak membutuhkan instalasi Node.js atau server di HP.

## Membuat APK dari kode sumber

Gunakan Linux, Bash, zip, JDK 17 atau 21, Android SDK Platform 35 dan Build Tools 35.0.0. Jalankan dari direktori utama. Jika SDK disusun berbeda, atur `BUILD_TOOLS` ke direktori alat dan `ANDROID_JAR` ke berkas platform.

```bash
export ANDROID_HOME=/lokasi/android-sdk
export LIORA_KEYSTORE=/lokasi/pribadi/liora.p12
export LIORA_ALIAS=liora
read -rs -p 'Kata sandi keystore ' LIORA_STORE_PASS
export LIORA_STORE_PASS
bash android/build.sh
unset LIORA_STORE_PASS
```

Berkas hasil ada di `android/build/Liora-v10.0.apk`. Skrip memeriksa tanda tangan, keselarasan ZIP dan checksum. Untuk instalasi lokal dengan USB debugging, gunakan `adb install -r android/build/Liora-v10.0.apk`.

Kunci penandatanganan harus disimpan privat bersama cadangannya. Pakai kunci dan nama paket yang sama untuk pembaruan agar sesi dan galeri tidak terhapus. Untuk percobaan sendiri, kunci baru dapat dibuat dengan `keytool -genkeypair -keystore "$LIORA_KEYSTORE" -alias liora -keyalg RSA -keysize 3072 -validity 10000 -storetype PKCS12`. Kunci lain tidak dapat menimpa aplikasi dengan tanda tangan berbeda.

## Server pasangan

Aplikasi memuat berkas dalam APK di jalur lokal `/app/` pada origin HTTPS milik Liora melalui WebView. Perangkat meneruskan permintaan sinkronisasi ke `/api`. Hanya cuaca opsional yang memerlukan layanan Open-Meteo. Sumber eksternal dibuka di browser.

- Server yang digunakan APK ada di `online/worker.mjs`. Server memanggil mesin simulasi yang sama dengan versi web. Data permanen disimpan melalui binding D1 `DB`. Skema awal ada di `online/0000_pairs.sql`. Terapkan sekali sebagai migrasi untuk database baru.
- Untuk membangun Worker ESM, gunakan esbuild dari direktori utama dengan `esbuild online/worker.mjs --bundle --format=esm --platform=neutral --target=es2022 --outfile=dist/server/index.js`. Sertakan migrasi dalam direktori `drizzle/` pada deployment Sites. Jangan terapkan ulang migrasi awal pada tabel yang sudah ada.
- Jika mengoperasikan server sendiri, sesuaikan `ORIGIN` di `MainActivity.java` sebelum build pertama. Perubahan origin membuat penyimpanan WebView terpisah. Server web lokal `node server.mjs` memakai SQLite terpisah.
- Jalankan `node --test` dengan Node.js 24 untuk aturan permainan, akses, pengiriman, perawatan dan perubahan serentak. Uji dua perangkat dengan sesi berbeda sebelum memperluas distribusi. Periksa pemakaian layanan, batas trafik, pemulihan akun dan kebijakan penyimpanan data sebelum rilis umum.

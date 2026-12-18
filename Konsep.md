# Liora · Bunga untukmu

Catatan desain game HP untuk pasangan LDR · Tahap 1

Liora adalah nama kerja untuk kota kecil fiksi dan prototipe ini. Pengirim memilih bunga untuk menyampaikan perasaan. Penerima merawat hadiah dalam waktu nyata. Perawatan yang baik bisa memperpanjang kesegaran bunga. Bunga juga bisa menua secara alami. Kapan melepaskan atau menyimpan tangkai menjadi keputusan penerima.

## Cara mencoba

- **Di browser** pilih Antar Pesanan, lalu Berangkat. Ketuk Rem sesaat sebelum motor sejajar dengan panah di depan pagar tujuan. Buka Toko Bunga dan tambahkan satu tangkai. Geser kepala bunga di meja rangkai, lalu ketuk Kirim hadiah.
- **Solo** pilih Jadi penerima. Di kamar, buka Hadiah baru dan ketuk hadiah. Ketuk foto saat membuka hadiah untuk menyimpan susunan pertama. Gunakan potret kiri atas untuk berganti peran kapan saja di kota atau kamar.
- **Dari ZIP** ekstrak seluruh isi lebih dulu. Buka Liora.html di browser untuk mode solo. Beberapa browser HP membatasi pembukaan berkas lokal dan penyimpanan data. Gunakan versi server untuk perangkat tersebut.
- **Berdua** buka game dari dua browser terpisah yang bisa menjangkau server yang sama. Pengirim memilih potret pemain, Main berdua, lalu Buat kode. Penerima membuka Main berdua dan memasukkan kode sekali pakai. Mode berdua dimulai dengan progresnya sendiri. Kode pasangan menghubungkan sesi di dalam game. Akses ke server mengikuti izin penyedia hosting.
- **Menjalankan dari kode sumber** gunakan Node.js 24. Di dalam folder hasil ekstraksi, jalankan `node server.mjs` dan buka `http://localhost:3000`. Untuk menguji dari HP pada Wi-Fi yang sama, buka alamat IP lokal komputer dengan port 3000. Untuk dua lokasi berbeda dibutuhkan server yang dapat diakses kedua pemain.

## Keputusan desain

### Pengirim dan toko

- Si cowok menjadi kurir toko bunga. Motor melaju otomatis. Pemain membaca petunjuk rumah dan mengerem dengan satu jempol. Motor tetap meluncur sebentar. Pelanggan memberi tip jika motor berhenti dekat teras. Upah dasar cukup untuk satu tangkai sederhana meski meleset. Pemain bisa langsung ke toko atau mengambil pesanan lagi.
- Si cowok membeli bunga langsung di toko menggunakan uang dalam game. Arti bunga dapat dibaca sebelum membeli. Deskripsi berupa narasi puitis tentang bunganya. Makna mengacu pada bacaan tentang simbolisme bunga dan bisa dikaitkan dengan bulan kelahiran. Cantumkan sumber setiap makna. Narasi Indonesia ditulis khusus untuk game.
- Tiga bentuk hadiah adalah buket siap pajang, tangkai berkuncup untuk vas dan tanaman berkuncup dalam pot. Buket bisa memuat beberapa jenis bunga. Pengirim memilih jenis, jumlah dan letak tiap tangkai secara manual.

### Menerima dan merawat

- Saat pertama dibuka, hadiah memperlihatkan susunan asli dan arti setiap jenis yang dipilih pengirim. Usia hadiah mulai dihitung pada saat tersebut. Satu jam nyata sama dengan satu jam di game, termasuk saat game ditutup. Setiap hadiah punya waktunya sendiri.
- Si cewek bebas menata ulang tangkai buket, memilih tempat dan merawat banyak hadiah sekaligus. Konsekuensi bergantung pada jenis bunga, bentuk hadiah, kondisi lingkungan dan tindakan pemain. Tanda visual utama meliputi tinggi dan kejernihan air, warna tanah, bukaan kuncup, warna kelopak dan tangkai yang mulai menunduk.
- Arah simulasi mengikuti perawatan di dunia nyata. Bunga potong perlu air bersih dan perlindungan dari panas. Tanaman berakar memerlukan cahaya, kelembapan tanah dan drainase sesuai kebutuhannya. Tiap tangkai dalam satu buket bisa layu pada waktu berbeda.
- Penerima memilih kapan mengangkat tangkai layu dari vas. Ia boleh membiarkannya di sana, melepaskannya atau menyimpannya sebagai kenangan. Foto dapat diambil saat hadiah dibuka dan sepanjang perawatan. Foto mempertahankan tampilan ketika dipotret.
- Pengirim dapat mengikuti susunan dan kondisi terbaru dari kamarnya sendiri. Akses merawat, foto dan galeri hanya untuk penerima. Pasangan bisa saling mengingatkan lewat WhatsApp atau Discord secara mandiri. Fitur pengingat dan obrolan dalam game ditiadakan.

### Dunia, kamera dan waktu

- Kota kecil fiksi bergaya cozy pixel art. Rujukan visual dari diskusi meliputi jalan hijau yang rimbun, kayu hangat, dan cahaya jendela pada malam hari. Bunga menjadi pusat perhatian dengan warna mendekati aslinya, detail lebih tinggi dan kelopak yang sedikit diperbesar.
- Ruang penerima adalah kamar pribadi dengan meja di tepi jendela. Kamar bisa menampung beberapa hadiah. Siang atau malam mengikuti jam lokal masing-masing pemain. Kondisi dan susunan bunga dibagikan. Di versi ini, paparan cahaya untuk simulasi memakai selisih zona waktu penerima ketika membuka hadiah.
- Ketuk vas atau pot kapan saja untuk melihat rangkaian dari dekat. Tampilan awal bebas label bunga. Ketuk tangkai untuk melihat sorotan lembut, nama dan narasi di bawah rangkaian.

## Parameter sementara dan batas tahap 1

- Upah 10 koin dan tip 0, 2 atau 5. Harga 8–15 koin. Sembilan pilihan bunga dan warna langsung tersedia. Satu buket memuat sampai tujuh tangkai. Tiga hadiah ditampilkan per halaman meja. Area penempatan meliputi sisi teduh, cahaya lembut dan dekat kaca.
- Simulasi memperhitungkan usia, cahaya, kebutuhan air, air keruh, tanah kering dan genangan. Durasi tumbuh serta laju layu adalah parameter permainan awal. Simulasi tanaman pot saat ini mencakup satu siklus berbunga. Tahap lanjutan bisa memisahkan siklus hidup akar dan bunga untuk spesies yang bisa berbunga kembali.
- Gambar dan angka koin disiapkan untuk uji permainan. Harga, kecepatan motor, jumlah tangkai, dan waktu biologis perlu diuji dengan pemain. Kamar beralih siang pukul 06.00 dan malam pukul 18.00.
- Mode solo menyimpan progres di localStorage. Mode berdua menyimpan status pasangan di SQLite dan memperbarui tampilan sekitar dua detik sekali. Identitas sesi terikat pada penyimpanan browser. Galeri pribadi memakai IndexedDB lokal di browser penerima. Menghapus data situs dapat menghapus foto atau akses sesi. Pemulihan akun dan distribusi Android/iOS belum tersedia.
- Kode sumber berada di public dan server.mjs. flowers.js memuat sumber makna, harga, dan parameter bunga. game.js menghitung waktu dan tindakan pemain. art.js menggambar vas, tangkai, pot dan foto. app.js menangani kontrol, tampilan dan koneksi. Ilustrasi dibuat khusus untuk prototipe. Font Nunito dan Pixelify Sans disertakan bersama lisensi OFL.

## Rujukan makna untuk koleksi pertama

- Mawar merah dan merah muda persik · https://www.interflora.co.uk/page/flower-types/roses
- Bunga matahari · https://www.interflora.co.uk/page/flower-types/sunflowers
- Tulip merah muda · https://www.interflora.co.uk/page/flower-types/tulips
- Hortensia merah muda dan biru · https://www.appleyardflowers.com/flowerdiaries/hydrangea-facts/
- Daisy putih · https://www.almanac.com/flower-meanings-language-flowers
- Anemon ungu · https://www.interflora.co.uk/page/flower-types/anemones
- Marigold jingga · https://www.almanac.com/october-birth-flowers

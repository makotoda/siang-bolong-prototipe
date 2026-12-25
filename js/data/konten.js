// DATA CONTOH: semua teks dan foto yang bukan produk. Isinya dari docs/ARAH-DESAIN.md bagian 9 dan docs/KATALOG-CONTOH.md 5 dan 6.
(() => {

// ---------- Lookbook: satu hari kerja. koleksi_id menentukan suhu (terik atau teduh) ----------

const tampilan = [ // jam, keterangan, rak, barang, [berkas foto, lebar, tinggi, teks_alt]
  ['06.40', 'Bus pertama lewat, penuh. Duduk lagi.', 'teduh', 'halte',
    ['look-semen-sage', 1100, 1650, 'Pria berkemeja sage duduk di bangku, menoleh ke kiri, dinding semen di belakangnya']],
  ['08.15', 'Jembatan penyeberangan, pilih sisi yang ada temboknya.', 'terik', 'jembatan',
    ['look-tangga', 1800, 1519, 'Perempuan bertopi jerami menuruni tangga beton dengan setelan merah muda pucat']],
  ['09.30', 'Kantor. AC-\u2060nya sudah menyala dari subuh.', 'teduh', 'server',
    ['look-mantel', 1100, 1650, 'Perempuan bertopi pet berdiri menyamping, mantel panjang hijau tua, dinding beton']],
  ['12.00', 'Keluar cari makan. Kesalahan pertama hari ini.', 'terik', 'halte',
    ['look-terang-sage', 1100, 1650, 'Pria berkemeja sage duduk di tempat terbuka yang sangat terang']],
  ['12.40', 'Semua kursi kosong ternyata yang kena matahari.', 'terik', 'lobi',
    ['look-topi-gaun', 1100, 1650, 'Perempuan bertopi jerami dilihat dari belakang, gaun lebar merah muda pucat']],
  ['14.00', 'Kancing lepas sebelum rapat. Masih sempat.', 'teduh', 'genteng',
    ['look-meja-rok', 1100, 1650, 'Perempuan duduk menjahit di meja bundar dekat jendela, rok lebar warna bata']],
  ['15.30', 'Teras belakang kantor. Lima menit, katanya.', 'teduh', 'halte',
    ['look-kaca-hitam', 1100, 1650, 'Pria berkacamata duduk dengan kemeja hitam, latar kaca dan kayu gelap']],
  ['17.10', 'Eskalatornya mati. Tetap disebut eskalator.', 'terik', 'eskalator',
    ['look-kulot', 1000, 1500, 'Perempuan dilihat dari belakang memakai kulot krem lebar dan atasan putih']],
  ['17.45', 'Baru sekarang enak. Sekarang sudah waktunya pulang.', 'teduh', 'halte',
    ['look-daun-hitam', 1100, 1650, 'Pria berkacamata berkemeja hitam di depan dinding tanaman rambat']],
];

DATA.lookbook = tampilan.map(([judul, keterangan, rak, barang], i) => ({
  id: `look-${i + 1}`, judul, keterangan, koleksi_id: 'kol-' + rak, produk_ids: ['prd-' + barang], urutan: i + 1, tayang: true, contoh: true }));

// ---------- FAQ. {batas_bayar_jam} dan {hari_tukar} diisi dari BRAND oleh Api.daftarFaq ----------

DATA.faq = [
  ['pesan', 'Cara pesannya bagaimana?', 'Pilih warna dan ukuran, masukkan keranjang, isi alamat, lalu tekan Buat pesanan. Tidak perlu bikin akun. Setelah itu muncul rekening dan totalnya, dan satu tombol untuk mengirim pesanan ke WA kami.'],
  ['pesan', 'Cek pesanan saya di mana?', 'Buka lagi halaman pesananmu dari HP yang sama, atau tanya lewat WA dengan menyebut kodenya. Kalau sudah dikirim, nomor resi kami kirim lewat WA.'],
  ['pesan', 'Boleh ganti barang atau alamat setelah pesan?', 'Boleh selama belum kami kirim. Kabari lewat WA secepatnya. Kalau belum dibayar, lebih gampang pesan ulang saja.'],
  ['bayar', 'Kenapa totalnya ada angka tambahan?', 'Itu kode unik, paling banyak Rp999, supaya kami tahu transfer yang masuk itu punyamu tanpa minta bukti berlembar-lembar. Karena itu transfernya persis sampai angka terakhir.'],
  ['bayar', 'Sampai kapan saya bisa transfer?', '{batas_bayar_jam} jam sejak pesanan dibuat. Selama itu barangnya kami simpan. Kalau telanjur transfer setelah lewat, uangmu tidak hilang, kabari kami di WA.'],
  ['kirim', 'Ongkirnya berapa?', 'Tergantung provinsi dan berat, muncul di checkout sebelum kamu membayar. Tidak ada biaya yang baru ketahuan di akhir.'],
  ['kirim', 'Kapan sampai?', 'Kami kirim setelah pembayaran dicek pada jam kerja. Lama di jalan tergantung wilayah, perkiraannya tertulis di pilihan kurir.'],
  ['tukar', 'Kalau ukurannya salah?', 'Tukar ukuran bisa sampai {hari_tukar} hari setelah barang sampai. Syaratnya label masih terpasang, belum dicuci, belum dipakai. Ongkir penukaran dari pembeli.'],
  // Ongkir ditanggung toko: usulan, menunggu persetujuan client (C-08)
  ['tukar', 'Kalau barangnya cacat atau salah kirim?', 'Itu salah kami, jadi ongkirnya juga dari kami. Foto barangnya, kirim ke WA paling lambat {hari_tukar} hari setelah sampai.'],
  ['produk', 'Barang yang habis ada lagi tidak?', 'Belum tentu. Tanya lewat WA dengan menyebut barang dan ukurannya, nanti kami jawab ada atau tidak.'],
  ['produk', 'Linen kok kusut?', 'Memang begitu kainnya. Setrika selagi lembap kalau mengganggu. Kalau tidak mengganggu, biarkan.'],
].map(([kelompok, tanya, jawab], i) => ({ id: `faq-${i + 1}`, kelompok, tanya, jawab, urutan: i + 1, contoh: true }));

// ---------- Teks halaman. Kunci diawali nama halamannya: Api.ambilKonten('beranda') mengambil semua 'beranda-...' ----------

DATA.konten_halaman = [ // kunci, judul, isi, tautan_teks?, tautan_tujuan?
  // Judul pembuka dipecah pada |: bagian pertama terik, kedua teduh. Tanpa |: seluruhnya terik.
  ['beranda-pembuka', 'Di luar 33°|Di dalam 18°', 'Baju untuk orang yang sehari-hari pindah dari trotoar ke ruang rapat, lalu balik lagi.', 'Lihat semua baju', '#koleksi'],
  // Baris jam: pakai kunci dengan angka terbesar yang tidak melebihi jam sekarang; sebelum pukul 04 memakai 18.
  ['beranda-jam-04', '', 'Masih sopan. Berangkat sekarang, sebelum mataharinya niat.'],
  ['beranda-jam-09', '', 'Mulai silau. Jalan di sisi yang ada temboknya.'],
  ['beranda-jam-11', '', 'Matahari pas di atas kepala. Bayangan sedang tidak bertugas.'],
  ['beranda-jam-13', '', 'Jam segini parkiran tanpa pohon itu keputusan yang buruk.'],
  ['beranda-jam-15', '', 'Mataharinya sudah miring, tapi belum menyerah.'],
  ['beranda-jam-18', '', 'Sudah gelap. Besok panas lagi, pilih bajunya sekarang.'],
  ['beranda-potongan', 'Satu potongan, dua suhu', 'Kemeja Halte warna hitam dan sage. Kerahnya sama, longgarnya sama. Yang beda cuma siapa yang lebih kelihatan keringatnya.', 'Lihat Kemeja Halte', '#produk-kemeja-halte'],
  ['beranda-kategori', 'Cari menurut jenisnya', ''],
  ['beranda-lookbook', 'Satu hari kerja, sembilan foto', 'Dari bus pertama jam 06.40 sampai pulang jam 17.45.', 'Lihat lookbook', '#lookbook'],
  ['beranda-tentang', 'Kenapa namanya begitu', 'Karena nama yang sejuk sudah banyak yang pakai. Kami ambil jam yang paling dihindari orang.', 'Baca selengkapnya', '#tentang'],

  ['koleksi-pembuka', 'Koleksi', 'Semua yang ada di dua rak. Mulai dari ukuranmu, supaya tidak naksir yang habis.'],
  ['koleksi-sel', '', 'Kantornya dingin sekali? Ada rak sendiri.', 'Rak teduh', '#koleksi-teduh'],

  ['lookbook-pembuka', 'Satu hari kerja', 'Sembilan foto, keluar masuk gedung.'],
  ['lookbook-penutup', '', 'Besok ulang lagi.', 'Lihat semua baju', '#koleksi'],

  ['tentang-nama', 'Jam dua belas tidak bisa dibohongi', 'Pagi hari semua baju terasa enak. Malam juga. Jam dua belas siang, setelah turun dari motor dan jalan ke gedung yang pintunya ternyata di sisi lain, baru ketahuan mana baju yang benar dan mana yang cuma bagus di foto. Kami memakai jam itu sebagai nama supaya tidak lupa.'],
  ['tentang-cara', 'Satu pertanyaan saja', 'Setiap potongan kami tanya hal yang sama: masih enak dipakai setelah berkeringat? Karena itu kerahnya terbuka, pinggangnya karet, dan badannya longgar. Baju yang harus ditarik-tarik setiap lima menit tidak lolos, sebagus apa pun di gantungan.'],
  ['tentang-kain', 'Soal AC', 'Masalahnya, begitu masuk kantor suhunya berubah jadi 18 derajat. Jadi kami bikin rak kedua: rompi, blazer, bahkan mantel. Kami tahu ini kota panas. Kami juga pernah rapat di ruangan itu.'],
  ['tentang-belum', 'Yang tidak kami janjikan', 'Baju kami tidak menurunkan suhu, tidak mengusir macet, dan akan kusut. Kalau ukurannya salah, kami tukar. Kalau warnanya tidak seperti di foto, bilang ke kami, layar HP memang suka mengarang.'],

  ['kontak-pembuka', 'Tanya saja', 'Paling cepat lewat WA. Yang membalas orang, jadi kadang ia juga sedang makan siang.'],

  ['panduan-ukuran-pembuka', 'Panduan ukuran', 'Jangan ukur badan. Ambil baju yang paling enak kamu pakai, bentangkan di lantai, ukur, lalu cari angka yang paling dekat. Selisih sampai 2 cm itu wajar.'],
  ['panduan-ukuran-ragu', 'Di antara dua ukuran?', 'Ambil yang besar. Di sini tidak ada yang mau baju menempel di badan.'],

  // Kebijakan di detail produk. Kota dan angkanya dari BRAND, jadi tidak perlu diubah di sini.
  ['kebijakan-tukar', '', `Salah ukuran boleh ditukar ${BRAND.hari_tukar} hari setelah barang sampai. Ragu M atau L? Ukur kemeja yang paling sering kamu pakai, lalu cocokkan.`],
  ['kebijakan-kirim', 'Kirim dan tukar', `Dikirim dari ${BRAND.kota_asal} setelah pembayaran kami cek di jam kerja. Ongkir muncul di checkout begitu provinsinya dipilih, sebelum kamu membayar apa pun. Tukar ukuran: kabari lewat WA paling lambat ${BRAND.hari_tukar} hari setelah sampai, label masih terpasang, belum dicuci. Ongkir penukaran dari pembeli.`],
].map(([kunci, judul, isi, tautan_teks = null, tautan_tujuan = null]) => ({ kunci, judul, isi, tautan_teks, tautan_tujuan, contoh: true }));

// ---------- Foto milik koleksi, lookbook, dan halaman (pemilik_id = id atau kunci di atas) ----------

const tangga = tampilan[1][4], kaca = tampilan[6][4];
for (const [pemilik_jenis, pemilik_id, [nama, lebar, tinggi, teks_alt]] of [
  ...tampilan.map((t, i) => ['lookbook', `look-${i + 1}`, t[4]]),
  ['koleksi', 'kol-terik', tangga],
  ['koleksi', 'kol-teduh', kaca],
  ['halaman', 'beranda-pembuka', ['hero-dongak', 1200, 1800, 'Pria berkemeja sage mendongak ke kanan atas, di depan dinding tanaman rambat']],
  ['halaman', 'beranda-potongan', ['halte-hitam-3', 960, 1200, 'Kemeja Halte hitam, pemakainya menunduk ke kanan']],
  ['halaman', 'beranda-potongan', ['halte-sage-3', 960, 1200, 'Kemeja Halte sage, pemakainya menoleh ke kiri']],
  ['halaman', 'beranda-lookbook', tangga],
  ['halaman', 'beranda-tentang', ['jahit-tangan', 1000, 1000, 'Dua tangan menjahit tepi kain putih']],
  ['halaman', 'tentang-nama', ['potong-kain', 1100, 1100, 'Orang membungkuk memotong kain abu di meja kerja']],
  ['halaman', 'tentang-cara', ['ruang-jahit', 1000, 1500, 'Ruang jahit dengan jendela besar, kursi rotan, dan mesin jahit']],
  ['halaman', 'tentang-kain', ['rak-toko', 1700, 1111, 'Deretan baju linen putih dan krem di gantungan']],
  ['halaman', 'panduan-ukuran-pembuka', ['tiga-lipat', 1300, 1140, 'Tiga atasan terlipat bertumpuk: biru dongker, krem, putih']],
]) DATA.foto.push({ id: 'foto-' + (DATA.foto.length + 1), pemilik_jenis, pemilik_id, warna_id: null, jalur: `gambar/${nama}.webp`, lebar, tinggi, teks_alt, urutan: DATA.foto.length, contoh: true });

})();

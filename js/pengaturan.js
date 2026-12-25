// SATU TEMPAT GANTI: identitas brand dan fitur per tahap.
// Warna dan huruf ada di css/token.css; teks halaman dan foto ada di js/data/.

// Nama field = entitas pengaturan_toko di docs/ANALISIS.md 5.4
const BRAND = {
  nama_brand: 'Siang Bolong', // sementara
  slogan: 'Baju untuk jam dua belas siang',
  logo_jalur: null, // kosong: nama ditulis sebagai teks
  awalan_kode: 'CTH', // kode pesanan: CTH-K7M2Q. Ganti saat brand sudah pasti
  nomor_wa: null, // bentuk '628...'. Kosong: WhatsApp meminta pembeli memilih kontak sendiri (aman untuk demo)
  instagram: null, // alamat lengkap; kosong: tidak ditampilkan
  tiktok: null,
  email: null,
  jam_balas: 'Senin sampai Sabtu, 09.00 sampai 17.00 WIB',
  kota_asal: 'Bandung',
  zona_waktu: 'Asia/Jakarta',
  rekening: [{ bank: 'Bank Contoh', nomor: '0000000000', atas_nama: 'CONTOH TOKO' }],
  batas_bayar_jam: 24, // yang dilihat pembeli
  tenggang_cek_jam: 48, // tambahan sebelum stok dilepas, hanya transfer_manual
  hari_tukar: 3,
  batas_stok_menipis: 3,
  hari_selesai_otomatis: 16, // perkiraan kirim terlama 12 + hari_tukar + 1
  urutan_ukuran: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '28', '29', '30', '31', '32', '33', '34', '35', '36', 'All size'],
  // Persis ANALISIS.md 3.5 (dari pembeli) dan 4.4 (dari admin, kunci = status pesanan).
  templat_wa: {
    pembeli: `Halo {nama_brand}, saya ingin konfirmasi pesanan.

*Pesanan {kode}*

{daftar_barang}

Subtotal: {subtotal}
Ongkir {nama_kurir}: {ongkir}
Kode unik: {angka_unik}
*Total transfer: {total_bayar}*

Dikirim ke:
{nama}
{nomor_wa}
{alamat}
{kota}, {provinsi}

Bukti transfer saya kirim di chat ini.`,
    // Metode yang pembayarannya tercatat sendiri (qris, va): tanpa kode unik dan tanpa janji bukti transfer.
    pembeli_otomatis: `Halo {nama_brand}, saya ingin konfirmasi pesanan.

*Pesanan {kode}*

{daftar_barang}

Subtotal: {subtotal}
Ongkir {nama_kurir}: {ongkir}
*Total: {total_bayar}*

Dikirim ke:
{nama}
{nomor_wa}
{alamat}
{kota}, {provinsi}`,
    pembeli_telanjur: 'Halo {nama_brand}, saya sudah transfer {total_bayar} untuk pesanan {kode}, tetapi batas bayarnya sudah lewat. Bukti transfer saya kirim di chat ini. Mohon dicek.',
    menunggu_bayar: 'Halo {nama}, pesanan {kode} masih kami simpan sampai {batas_bayar}. Total transfer {total_bayar} ke {bank} {nomor} a.n. {atas_nama}. Kalau sudah transfer, kirim buktinya di sini, ya.',
    masa_tenggang: 'Halo {nama}, batas bayar pesanan {kode} sudah lewat. Kalau Anda sudah transfer {total_bayar}, kirim buktinya di sini dan kami cek. Kalau tidak jadi, abaikan pesan ini.',
    dibayar: 'Halo {nama}, pembayaran {total_bayar} untuk pesanan {kode} sudah kami terima. Pesanan sedang kami siapkan. Nomor resi menyusul di chat ini.',
    dikirim: 'Halo {nama}, pesanan {kode} sudah dikirim dengan {nama_kurir}. Nomor resi: {nomor_resi}. Perkiraan tiba {estimasi}. Kalau ukurannya kurang pas, kabari kami di sini.',
    kedaluwarsa: 'Halo {nama}, pesanan {kode} sudah lewat batas bayar, jadi barangnya kami lepas. Kalau Anda sudah transfer, kirim buktinya di sini dan kami bantu.',
    dibatalkan: 'Halo {nama}, pesanan {kode} kami batalkan. Alasan: {alasan_batal}.',
    dibatalkan_dibayar: 'Halo {nama}, pesanan {kode} kami batalkan. Alasan: {alasan_batal}. Dana {total_bayar} akan kami kembalikan. Mohon kirim nomor rekening dan nama pemiliknya.',
  },
  mode_contoh: true, // false: tanda "contoh" hilang dari semua halaman dan pesan WA
};

const TAHAP = {
  // Tumbuh: tambah { id: 'va', ... } dan { id: 'qris', ... } dengan angka_unik: false.
  metode_bayar: [{ id: 'transfer_manual', nama: 'Transfer bank', angka_unik: true }],

  // Isian checkout, dipakai formulir DAN pemeriksaan di lapisan data.
  // Tumbuh: tambah baris kecamatan dan kode_pos di sini (nama field sudah ada di pesanan.penerima).
  isian_penerima: [
    { nama: 'nama', label: 'Nama penerima', min: 2, maks: 60, atribut: 'autocomplete="name"',
      salah: 'Tulis nama penerima, 2 sampai 60 huruf' },
    { nama: 'nomor_wa', label: 'Nomor WA', atribut: 'type="tel" inputmode="tel" autocomplete="tel"',
      salah: 'Nomor WA diawali 08, 10 sampai 13 angka' },
    { nama: 'alamat', label: 'Alamat lengkap', jenis: 'panjang', min: 10, maks: 250, atribut: 'autocomplete="street-address"',
      petunjuk: 'Jalan, nomor, RT/RW, kelurahan, kecamatan, kode pos',
      salah: 'Tulis alamat lengkap, 10 sampai 250 huruf' },
    { nama: 'kota', label: 'Kota atau kabupaten', min: 3, maks: 50, atribut: 'autocomplete="address-level2"',
      salah: 'Tulis nama kota atau kabupaten, minimal 3 huruf' },
    { nama: 'provinsi', label: 'Provinsi', jenis: 'pilihan', min: 1, maks: 50, atribut: 'autocomplete="address-level1"',
      salah: 'Pilih provinsi dulu' },
  ],
};

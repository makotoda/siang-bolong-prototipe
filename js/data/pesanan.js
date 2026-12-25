// DATA CONTOH: pesanan. Cara mengisi: contohPesanan di pembuat.js. Keadaan yang wajib ada: ANALISIS.md 5.7.
// Semua nama berakhiran "Contoh", semua jalan dan kecamatan karangan, nomor WA-nya sama dan tiruan.

contohPesanan({ kode: 'K7M2Q', nama: 'Rani Contoh', alamat: 'Jl. Contoh Rindang No. 12, RT 03/RW 05, Kel. Contohsari, Kec. Contoh Tengah, 00000', kota: 'Semarang', provinsi: 'Jawa Tengah', angka_unik: 347,
  item: [['prd-halte_sage_m', 1], ['prd-halte_hitam_m', 1]], jejak: [['menunggu_bayar', 3]] });
contohPesanan({ kode: 'H4XP9', nama: 'Bagas Contoh', alamat: 'Jl. Contoh Tanjakan No. 7, RT 01/RW 09, Kel. Contohmulya, Kec. Contoh Utara, 00000', kota: 'Bogor', provinsi: 'Jawa Barat', angka_unik: 118, // hampir lewat batas
  item: [['prd-genteng_bata_m', 1]], jejak: [['menunggu_bayar', 23.2]] });
contohPesanan({ kode: 'D7TGR', nama: 'Wening Contoh', alamat: 'Perumahan Contoh Asri Blok C No. 4, RT 06/RW 02, Kel. Contohrejo, Kec. Contoh Barat, 00000', kota: 'Malang', provinsi: 'Jawa Timur', angka_unik: 481, // masa tenggang
  item: [['prd-eskalator_krem-tua_m', 1]], jejak: [['menunggu_bayar', 30]] });
contohPesanan({ kode: 'S5KRG', nama: 'Dimas Contoh', alamat: 'Gang Contoh Sempit No. 21, RT 04/RW 11, Kel. Contohjaya, Kec. Contoh Timur, 00000', kota: 'Bekasi', provinsi: 'Jawa Barat', angka_unik: 729, // stok variannya kurang
  item: [['prd-jemuran_krem_m', 1]], jejak: [['menunggu_bayar', 10]] });
contohPesanan({ kode: 'V8RBT', nama: 'Tiara Contoh', alamat: 'Jl. Contoh Kali No. 30, RT 02/RW 07, Kel. Contohbaru, Kec. Contoh Selatan, 00000', kota: 'Depok', provinsi: 'Jawa Barat', angka_unik: 156,
  item: [['prd-eskalator_krem-tua_xl', 1]], jejak: [['menunggu_bayar', 5]] });
contohPesanan({ kode: 'Z4PWT', nama: 'Yusuf Contoh', alamat: 'Jl. Contoh Pelabuhan No. 5, RT 08/RW 01, Kel. Contohharja, Kec. Contoh Pesisir, 00000', kota: 'Cirebon', provinsi: 'Jawa Barat', angka_unik: 394, // satu dari dua barangnya sudah dipesan V8RBT
  item: [['prd-eskalator_krem-tua_xl', 2]], jejak: [['menunggu_bayar', 100], ['kedaluwarsa', 28]] });
contohPesanan({ kode: 'QR5CT', nama: 'Made Contoh', alamat: 'Jl. Contoh Sawah No. 18, Banjar Contoh Kelod, Kel. Contohkerta, Kec. Contoh Timur, 00000', kota: 'Denpasar', provinsi: 'Bali', metode: 'qris',
  item: [['prd-server_hijau-tua_m', 1]], jejak: [['menunggu_bayar', 1]] });
contohPesanan({ kode: 'B8N3R', nama: 'Laras Contoh', alamat: 'Apartemen Contoh Menara B Lt. 9 No. 902, Jl. Contoh Raya No. 88, Kel. Contohagung, Kec. Contoh Kota, 00000', kota: 'Surabaya', provinsi: 'Jawa Timur', angka_unik: 72, // tiga barang, satu bernama panjang
  item: [['prd-jembatan_merah-muda_m', 1], ['prd-fotokopi_abu_l', 2], ['prd-peron_dongker_m', 1]], jejak: [['menunggu_bayar', 20], ['dibayar', 15]] });
contohPesanan({ kode: 'W2FJ6', nama: 'Togar Contoh', alamat: 'Jl. Contoh Durian No. 40, Lingkungan 3, Kel. Contohdamai, Kec. Contoh Baru, 00000', kota: 'Medan', provinsi: 'Sumatera Utara', angka_unik: 905, resi: 'CONTOH000001',
  item: [['prd-rapat_krem-tua_l', 1]], jejak: [['menunggu_bayar', 70], ['dibayar', 66], ['dikirim', 50]] });
contohPesanan({ kode: 'T9VGD', nama: 'Yohana Contoh', alamat: 'Jl. Contoh Bukit No. 3, RT 02/RW 04, Kel. Contohpermai, Kec. Contoh Teluk, 00000', kota: 'Jayapura', provinsi: 'Papua', angka_unik: 511, resi: 'CONTOH000002',
  item: [['prd-angkot_krem_l', 1]], jejak: [['menunggu_bayar', 400], ['dibayar', 398], ['dikirim', 380], ['selesai', 212]] });
contohPesanan({ kode: 'Y6KZA', nama: 'Nabila Contoh', alamat: 'Jl. Contoh Pasar Lama No. 9, RT 05/RW 03, Kel. Contohwangi, Kec. Contoh Kulon, 00000', kota: 'Serang', provinsi: 'Banten', angka_unik: 260,
  item: [['prd-parkiran_hitam_s', 1]], jejak: [['menunggu_bayar', 90], ['kedaluwarsa', 18]] });
contohPesanan({ kode: 'M3EUX', nama: 'Bayu Contoh', alamat: 'Jl. Contoh Kampus No. 16, RT 07/RW 12, Kel. Contohtirto, Kec. Contoh Lor, 00000', kota: 'Sleman', provinsi: 'DI Yogyakarta', angka_unik: 633, alasan_batal: 'Kainnya cacat dan stok penggantinya tidak ada', // dana belum kembali
  item: [['prd-trotoar_cokelat_l', 1]], jejak: [['menunggu_bayar', 48], ['dibayar', 44], ['dibatalkan', 40]] });

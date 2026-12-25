// DATA CONTOH: katalog. Menambah produk contoh = menambah satu contohProduk({...}) di bawah.
// Isinya dari docs/KATALOG-CONTOH.md. Bahan, ukuran, harga, dan stok karangan: ganti dengan data client sebelum berjualan.
// Alamat: #kategori-<slug> dan #koleksi-<slug>.
(() => {

const EMPAT = ['S', 'M', 'L', 'XL'];

DATA.kategori = [
  { id: 'kat-kemeja', slug: 'kemeja', nama: 'Kemeja', urutan: 1, ukuran_bawaan: EMPAT, berat_bawaan_gram: 260, panduan_ukuran_id: 'pu-atasan', contoh: true,
    perawatan_bawaan: 'Cuci dingin dengan warna senada, jangan diperas. Jemur terbalik. Kusutnya wajar, setrika selagi lembap kalau mengganggu.' },
  { id: 'kat-atasan', slug: 'atasan', nama: 'Atasan', urutan: 2, ukuran_bawaan: EMPAT, berat_bawaan_gram: 230, panduan_ukuran_id: 'pu-atasan', contoh: true,
    perawatan_bawaan: 'Cuci dingin dengan warna senada, jangan diperas. Jemur terbalik. Setrika selagi lembap kalau kusutnya mengganggu.' },
  { id: 'kat-bawahan', slug: 'bawahan', nama: 'Celana dan rok', urutan: 3, ukuran_bawaan: EMPAT, berat_bawaan_gram: 380, panduan_ukuran_id: 'pu-celana', contoh: true,
    perawatan_bawaan: 'Cuci dingin, balik dulu. Jemur dari pinggang supaya panjangnya tidak berubah.' },
  { id: 'kat-gaun', slug: 'gaun', nama: 'Gaun dan setelan', urutan: 4, ukuran_bawaan: EMPAT, berat_bawaan_gram: 480, panduan_ukuran_id: 'pu-gaun', contoh: true,
    perawatan_bawaan: 'Cuci dingin dalam kantong cuci. Jemur di gantungan, bukan dilipat di tali.' },
  { id: 'kat-luaran', slug: 'luaran', nama: 'Luaran', urutan: 5, ukuran_bawaan: EMPAT, berat_bawaan_gram: 620, panduan_ukuran_id: 'pu-blazer', contoh: true,
    perawatan_bawaan: 'Angin-anginkan setelah dipakai. Cuci seperlunya, dingin, tanpa mesin pengering.' },
];

// ---------- Panduan ukuran: cm, ukuran baju jadi ----------

const CARA = {
  dada: 'Bentangkan di lantai, ukur lurus dari ketiak ke ketiak. Ini lebar, bukan lingkar. Lingkarnya kira-kira dua kali.',
  bahu: 'Dari jahitan bahu kiri ke jahitan bahu kanan, lurus melewati belakang leher.',
  badan: 'Dari titik tertinggi bahu di samping leher sampai ujung bawah.',
  lengan: 'Dari jahitan bahu sampai ujung lengan.',
  pinggang: 'Karet dibiarkan santai, ukur lurus dari ujung ke ujung.',
  ditarik: 'Karet ditarik sampai kain rata. Pastikan masih lebih lebar dari pinggulmu waktu dipakai lewat bawah.',
  paha: 'Dari selangkangan lurus ke sisi luar.',
  bawah: 'Bentangkan sampai rata, ukur lurus dari ujung kiri ke ujung kanan di tepi paling bawah.',
  panjang: 'Dari atas pinggang sampai ujung bawah.',
};
// kolom: { nama kolom: cara mengukurnya }; baris: { ukuran: angka sesuai urutan kolom }
const panduan = (id, nama, kolom, baris) => ({
  id, nama, satuan: 'cm', kolom: Object.keys(kolom),
  baris: Object.entries(baris).map(([ukuran, nilai]) => ({ ukuran, nilai })),
  cara_ukur: Object.entries(kolom).map(([n, penjelasan]) => ({ nama: n, penjelasan })), toleransi_cm: 2, contoh: true,
});

DATA.panduan_ukuran = [
  panduan('pu-atasan', 'Kemeja dan atasan', { 'Lebar dada': CARA.dada, 'Panjang badan': CARA.badan, 'Lebar bahu': CARA.bahu, 'Panjang lengan': CARA.lengan },
    { S: [54, 69, 46, 23], M: [57, 71, 48, 24], L: [60, 73, 50, 25], XL: [63, 75, 52, 26] }),
  panduan('pu-celana', 'Celana dan kulot', { 'Lebar pinggang': CARA.pinggang, 'Pinggang ditarik': CARA.ditarik, 'Lebar paha': CARA.paha, Panjang: CARA.panjang },
    { S: [33, 45, 31, 90], M: [35, 48, 33, 92], L: [38, 51, 35, 94], XL: [41, 54, 37, 96] }),
  panduan('pu-rok', 'Rok', { 'Lebar pinggang': CARA.pinggang, 'Pinggang ditarik': CARA.ditarik, 'Lebar bawah': CARA.bawah, Panjang: CARA.panjang },
    { S: [32, 46, 78, 82], M: [34, 49, 81, 84], L: [37, 52, 84, 86], XL: [40, 55, 87, 88] }),
  panduan('pu-gaun', 'Gaun tanpa lengan', { 'Lebar dada': CARA.dada, 'Lebar bawah': CARA.bawah, Panjang: CARA.badan },
    { S: [47, 70, 118], M: [50, 73, 120], L: [53, 76, 122], XL: [56, 79, 124] }),
  panduan('pu-gaun-lebar', 'Gaun lebar', { 'Lebar dada': CARA.dada, 'Lebar bawah': CARA.bawah, Panjang: CARA.badan },
    { 'All size': [72, 94, 114] }),
  panduan('pu-setelan', 'Setelan', { 'Lebar dada': CARA.dada, 'Panjang kemeja': CARA.badan, 'Lebar pinggang rok': CARA.pinggang, 'Panjang rok': CARA.panjang },
    { S: [56, 60, 32, 84], M: [59, 62, 34, 86], L: [62, 64, 37, 88], XL: [65, 66, 40, 90] }),
  panduan('pu-rompi', 'Rompi', { 'Lebar dada': CARA.dada, 'Lebar bahu': CARA.bahu, 'Panjang depan': CARA.badan, 'Panjang belakang': CARA.badan },
    { S: [52, 40, 62, 69], M: [55, 42, 64, 71], L: [58, 44, 66, 73], XL: [61, 46, 68, 75] }),
  panduan('pu-blazer', 'Blazer', { 'Lebar dada': CARA.dada, 'Lebar bahu': CARA.bahu, 'Panjang badan': CARA.badan, 'Panjang lengan': CARA.lengan },
    { S: [52, 43, 68, 57], M: [55, 45, 70, 58], L: [58, 47, 72, 59], XL: [61, 49, 74, 60] }),
  panduan('pu-mantel', 'Mantel', { 'Lebar dada': CARA.dada, 'Lebar bahu': CARA.bahu, 'Panjang badan': CARA.badan, 'Panjang lengan': CARA.lengan },
    { S: [60, 48, 104, 54], M: [63, 50, 106, 55], L: [66, 52, 108, 56], XL: [69, 54, 110, 57] }),
];

// ---------- Barang. dibuat_pada mundur sehari per barang: urutan Terbaru sengaja menyelang foto gelap dan terang ----------

const foto = (nama, lebar = 960, tinggi = 1200) => [`gambar/${nama}.webp`, lebar, tinggi];
const gantungan = (nama) => foto(nama, 937, 1171), dekat = (nama) => foto(nama, 553, 691);

contohProduk({ id: 'prd-halte', nama: 'Kemeja Halte', kategori_id: 'kat-kemeja', harga: 289000, dibuat_pada: '2026-12-20T02:00:00Z', bahan: 'Linen 55%, katun 45%',
  deskripsi: 'Potongannya longgar, lengannya sampai atas siku, kancingnya penuh sampai bawah. Kerahnya terbuka. Dasi silakan tunggu di rumah.',
  warna: [['sage', 'Sage', '#75817B', 'hijau', [0, 6, 8, 2], foto('halte-sage-4'), foto('halte-sage-1'), foto('halte-sage-2'), foto('halte-sage-3')],
    ['hitam', 'Hitam', '#17181C', 'hitam', [4, 5, 0, 7], foto('halte-hitam-1'), foto('halte-hitam-2'), foto('halte-hitam-3'), foto('halte-hitam-4')]] });

contohProduk({ id: 'prd-loket', nama: 'Kemeja Loket', kategori_id: 'kat-kemeja', harga: 319000, unggulan: true, dibuat_pada: '2026-12-19T02:00:00Z', bahan: 'Linen 100%',
  deskripsi: 'Kerahnya tegak dan tidak dilipat, dengan kancing simpul berderet dari leher sampai bawah. Bisa dikancing penuh, bisa dibuka sebagai luaran di atas kaus.',
  warna: [['biru-muda', 'Biru muda', '#B4BECF', 'biru', [5, 7, 6, 3], gantungan('loket-biru-1'), dekat('loket-biru-2')]] });

contohProduk({ id: 'prd-warteg', nama: 'Atasan Warteg', kategori_id: 'kat-atasan', harga: 229000, unggulan: true, dibuat_pada: '2026-12-18T02:00:00Z', bahan: 'Linen 55%, katun 45%',
  deskripsi: 'Putih, dibawa ke warteg. Kami tidak bisa mencegahmu, jadi kami buat yang lurus, tanpa kerah, dengan tiga kancing simpul. Duduk agak jauh dari kuah gulai.',
  warna: [['putih', 'Putih', '#F1F4F3', 'putih', [5, 3, 1, 2], gantungan('warteg-putih-1'), dekat('warteg-putih-2')]] });

contohProduk({ id: 'prd-genteng', nama: 'Rok Genteng', kategori_id: 'kat-bawahan', panduan_ukuran_id: 'pu-rok', harga: 339000, unggulan: true, dibuat_pada: '2026-12-17T02:00:00Z', bahan: 'Linen 100%',
  deskripsi: 'Warna bata, lebar, jatuh sampai betis. Duduk bersila atau menyilangkan kaki tetap leluasa.',
  warna: [['bata', 'Bata', '#8A3B1E', 'merah', [3, 4, 2, 0], foto('genteng-bata-1'), foto('genteng-bata-2', 720, 901)]] });

contohProduk({ id: 'prd-eskalator', nama: 'Kulot Eskalator', kategori_id: 'kat-bawahan', harga: 299000, unggulan: true, dibuat_pada: '2026-12-16T02:00:00Z', bahan: 'Rayon 70%, linen 30%',
  deskripsi: 'Lebar dari pinggul sampai bawah, pinggang karet. Dari jauh terbaca sebagai rok. Angkat sedikit waktu naik eskalator.',
  warna: [['krem-tua', 'Krem tua', '#A89C82', 'krem', [4, 6, 5, 2], foto('eskalator-krem-1', 912, 1140), foto('eskalator-krem-2')]] });

contohProduk({ id: 'prd-parkiran', nama: 'Rompi Parkiran', kategori_id: 'kat-luaran', panduan_ukuran_id: 'pu-rompi', berat_gram: 240, harga: 249000, unggulan: true, dibuat_pada: '2026-12-15T02:00:00Z', bahan: 'Linen 100%',
  deskripsi: 'Tanpa lengan, kancing depan, bagian belakang lebih panjang. Pakai sendirian di parkiran, pakai di atas kaus begitu masuk ruang rapat.',
  warna: [['hitam', 'Hitam', '#1D2425', 'hitam', [6, 8, 7, 5], gantungan('parkiran-hitam-1'), foto('parkiran-hitam-2', 601, 751)]] });

contohProduk({ id: 'prd-lobi', nama: 'Gaun Lobi', kategori_id: 'kat-gaun', panduan_ukuran_id: 'pu-gaun-lebar', ukuran: ['All size'], harga: 459000, unggulan: true, dibuat_pada: '2026-12-14T02:00:00Z', bahan: 'Linen 100%',
  deskripsi: 'Satu ukuran, lebar sekali, lengannya balon sampai siku. Kerutnya mulai dari leher belakang, jadi jatuhnya lurus dan tidak menempel di badan.',
  warna: [['merah-muda', 'Merah muda pucat', '#D3C1BB', 'merah', [4], foto('lobi-merah-muda-1'), foto('lobi-merah-muda-2', 720, 900)]] });

contohProduk({ id: 'prd-fotokopi', nama: 'Atasan Fotokopi', kategori_id: 'kat-atasan', harga: 239000, unggulan: true, dibuat_pada: '2026-12-13T02:00:00Z', bahan: 'Linen 100%',
  deskripsi: 'Benang terang dan gelapnya ditenun jadi satu, hasilnya abu yang tidak gampang terlihat kotor. Kerah V tanpa kancing, masuk lewat kepala.',
  warna: [['abu', 'Abu', '#9DA1A8', 'abu', [4, 6, 5, 0], gantungan('fotokopi-abu-1'), dekat('fotokopi-abu-2')]] });

contohProduk({ id: 'prd-rapat', nama: 'Blazer Rapat', kategori_id: 'kat-luaran', harga: 489000, unggulan: true, dibuat_pada: '2026-12-12T02:00:00Z', bahan: 'Linen 100%',
  deskripsi: 'Satu kancing dan saku tempel. Warna krem tua, masuk ke celana gelap maupun terang. Dipakai terbuka di jalan, dikancing begitu rapat mulai.',
  warna: [['krem-tua', 'Krem tua', '#B1A897', 'krem', [2, 4, 3, 1], foto('rapat-krem-1')]] });

contohProduk({ id: 'prd-jembatan', nama: 'Setelan Jembatan Penyeberangan yang Tangganya Tinggi Itu', kategori_id: 'kat-gaun', panduan_ukuran_id: 'pu-setelan', berat_gram: 620, harga: 549000, dibuat_pada: '2026-12-11T02:00:00Z', bahan: 'Linen 100%',
  deskripsi: 'Kemeja longgar dan rok panjang dari kain yang sama. Dijual sepasang, tetapi bisa dipakai terpisah: kemejanya dengan celana, roknya dengan kaus.',
  warna: [['merah-muda', 'Merah muda pucat', '#DCCACB', 'merah', [2, 3, 3, 1], foto('penyeberangan-1')]] });

contohProduk({ id: 'prd-peron', nama: 'Atasan Peron', kategori_id: 'kat-atasan', harga: 249000, unggulan: true, dibuat_pada: '2026-12-10T02:00:00Z', bahan: 'Linen 100%',
  deskripsi: 'Kancingnya sembunyi di balik lajur depan, yang kelihatan cuma satu di leher. Ada belahan di samping dan bagian belakangnya lebih panjang, jadi tetap rapi waktu duduk menunggu kereta berikutnya.',
  warna: [['dongker', 'Biru dongker', '#34465C', 'biru', [6, 9, 8, 4], gantungan('peron-navy-1'), dekat('peron-navy-2')]] });

contohProduk({ id: 'prd-teras', nama: 'Atasan Teras', kategori_id: 'kat-atasan', harga: 229000, dibuat_pada: '2026-12-09T02:00:00Z', bahan: 'Linen 100%',
  deskripsi: 'Kerah pendek, dua kancing simpul, badannya lurus. Cukup untuk duduk di teras, cukup juga kalau mendadak ada tamu.',
  warna: [['krem', 'Krem', '#E3E1D8', 'krem', [7, 8, 6, 5], gantungan('teras-krem-1'), dekat('teras-krem-2')]] });

contohProduk({ id: 'prd-server', nama: 'Mantel Ruang Server', kategori_id: 'kat-luaran', panduan_ukuran_id: 'pu-mantel', berat_gram: 1100, harga: 629000, unggulan: true, dibuat_pada: '2026-12-08T02:00:00Z', bahan: 'Wol 60%, poliester 40%',
  deskripsi: 'Ya, mantel, di kota 33 derajat. Bukan untuk di luar, tetapi untuk ruang server, bioskop, dan bus malam. Panjangnya sampai betis, sakunya dalam.',
  warna: [['hijau-tua', 'Hijau tua', '#2B2B21', 'hijau', [2, 5, 4, 2], foto('server-hijau-1'), foto('server-hijau-2', 720, 900)]] });

contohProduk({ id: 'prd-kipas', nama: 'Gaun Kipas Angin', kategori_id: 'kat-gaun', harga: 389000, dibuat_pada: '2026-12-07T02:00:00Z', bahan: 'Linen 55%, katun 45%',
  deskripsi: 'Tanpa lengan dan lurus, dengan satu lipatan panjang di tengah. Berdiri di depan kipas angin sebentar, nanti kamu mengerti namanya.',
  warna: [['abu-muda', 'Abu muda', '#A9ADA6', 'abu', [3, 5, 4, 2], foto('kipas-abu-1'), foto('kipas-abu-2', 660, 825)]] });

contohProduk({ id: 'prd-trotoar', nama: 'Celana Trotoar', kategori_id: 'kat-bawahan', harga: 279000, dibuat_pada: '2026-12-06T02:00:00Z', bahan: 'Linen 100%',
  deskripsi: 'Pinggang karet dengan tali, saku di samping. Ujungnya berhenti di atas mata kaki, jadi tetap jauh dari genangan.',
  warna: [['cokelat', 'Cokelat', '#54432F', 'cokelat', [5, 6, 4, 3], foto('trotoar-cokelat-1'), foto('trotoar-cokelat-2', 696, 870)]] });

contohProduk({ id: 'prd-jemuran', nama: 'Kemeja Jemuran', kategori_id: 'kat-kemeja', harga: 299000, dibuat_pada: '2026-12-05T02:00:00Z', bahan: 'Linen 100%',
  deskripsi: 'Kemeja berkerah untuk hari yang tidak sempat menyetrika. Kainnya memang kusut sejak awal, jadi tidak ada yang bisa menuduhmu malas.',
  warna: [['krem', 'Krem', '#C9C5B8', 'krem', [3, 0, 4, 2], foto('jemuran-krem-1'), foto('jemuran-krem-2')]] });

contohProduk({ id: 'prd-angkot', nama: 'Atasan Angkot', kategori_id: 'kat-atasan', harga: 259000, dibuat_pada: '2026-12-04T02:00:00Z', bahan: 'Linen 100%', // habis total
  deskripsi: 'Ujung bawahnya berkerut, jadi tidak tersangkut pintu dan tidak perlu dimasukkan. Badannya longgar, karena angkot selalu masih muat satu lagi.',
  warna: [['krem', 'Krem', '#DFDCD1', 'krem', [0, 0, 0, 0], gantungan('angkot-krem-1'), dekat('angkot-krem-2')]] });

contohProduk({ id: 'prd-kasir', nama: 'Blus Kasir', kategori_id: 'kat-atasan', harga: 219000, tayang: false, dibuat_pada: '2026-12-03T02:00:00Z', bahan: 'Katun 100%',
  deskripsi: 'Leher lebar, lengan pendek yang jatuh. Dimasukkan ke rok atau celana berpinggang tinggi.',
  warna: [['putih-gading', 'Putih gading', '#EBE7DF', 'putih', [4, 5, 5, 3], foto('kasir-putih-1', 800, 1001)]] });

// ---------- Dua rak. Setiap barang tayang ada di tepat satu rak ----------

DATA.koleksi = [
  { id: 'kol-terik', slug: 'terik', nama: 'Rak terik', suhu: 'terik', urutan: 1, tayang: true, rilis_pada: '2026-12-20T02:00:00Z', contoh: true,
    deskripsi: 'Terang dan tipis, untuk yang masih harus jalan dari halte. Belum termasuk ongkos es teh.',
    produk_ids: ['prd-loket', 'prd-warteg', 'prd-eskalator', 'prd-lobi', 'prd-fotokopi', 'prd-teras', 'prd-jembatan', 'prd-kipas', 'prd-jemuran', 'prd-angkot'] },
  { id: 'kol-teduh', slug: 'teduh', nama: 'Rak teduh', suhu: 'teduh', urutan: 2, tayang: true, rilis_pada: '2026-12-20T02:00:00Z', contoh: true,
    deskripsi: 'Gelap dan berlapis, untuk kantor yang AC-\u2060nya dipegang satu orang dan orangnya selalu kepanasan.',
    produk_ids: ['prd-halte', 'prd-parkiran', 'prd-rapat', 'prd-server', 'prd-genteng', 'prd-peron', 'prd-trotoar'] },
];

})();

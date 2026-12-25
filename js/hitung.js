// Aturan bisnis murni: uang, stok, status, pesan WA. Tidak menyentuh DOM dan penyimpanan.
// Diuji oleh alat/uji.mjs. Server nanti memuat berkas ini juga, jangan menulis ulang aturannya.

const JAM = 3600e3, HARI = 24 * JAM;

// ---------- Isian ----------

// '0812-3456-7890', '+62 812...', '62812...' -> '62812...'; tidak sah -> null
function normalWa(teks) {
  const angka = String(teks ?? '').replace(/\D/g, '').replace(/^0/, '62');
  return /^628\d{8,11}$/.test(angka) ? angka : null;
}
const tampilWa = (nomor) => nomor.replace(/^62/, '0');

// 289000, '289.000', 'Rp289.000' -> 289000; tidak sah, 0, atau lebih dari 9 angka -> null
function bacaHarga(teks) {
  const t = String(teks ?? '').trim().replace(/^rp\.?\s*/i, '');
  const angka = /^(\d+|\d{1,3}(\.\d{3})+)$/.test(t) ? +t.replaceAll('.', '') : 0;
  return angka > 0 && angka < 1e9 ? angka : null;
}
// 12, '12' -> 12; '', ' ', '-1', '1,5', '1e3', lebih dari 5 angka -> null
function bacaStok(teks) {
  const t = String(teks ?? '').trim();
  return /^\d{1,5}$/.test(t) ? +t : null;
}

// Nilai warna[].keluarga_warna yang sah (ANALISIS.md 5). Dipakai filter koleksi dan formulir produk.
const KELUARGA_WARNA = ['hitam', 'putih', 'abu', 'krem', 'cokelat', 'merah', 'kuning', 'hijau', 'biru', 'ungu'];

const buatSlug = (nama) => nama.toLowerCase().normalize('NFD').replace(/[^a-z0-9\s-]/g, '').trim().replace(/[\s-]+/g, '-') || 'barang';
const buatSku = (slug, warna, ukuran) =>
  [slug.split('-').map((k) => k.slice(0, 3)).join(''), buatSlug(warna).slice(0, 3), buatSlug(ukuran)].join('-').toUpperCase();
// Bentrok: tambah -2, -3
function unik(dasar, terpakai) {
  let hasil = dasar;
  for (let i = 2; terpakai.includes(hasil); i++) hasil = dasar + '-' + i;
  return hasil;
}

// ---------- Uang ----------

// Satu-satunya tempat membaca harga. Kalau nanti ukuran besar lebih mahal: varian?.harga ?? produk.harga
const hargaVarian = (produk, varian) => produk.harga;

const hitungOngkir = (hargaPerKg, gram) => hargaPerKg * Math.max(1, Math.ceil(gram / 1000));

// Angka 1-999 sehingga total belum dipakai pesanan lain. Mulai dari titik acak lalu maju.
function pilihAngkaUnik(dasar, totalTerpakai, mulai = crypto.getRandomValues(new Uint32Array(1))[0]) {
  for (let i = 0; i < 999; i++) {
    const angka = (mulai + i) % 999 + 1;
    if (!totalTerpakai.has(dasar + angka)) return angka;
  }
  throw galat('GANGGUAN', 'Pesanan belum bisa dibuat, coba lagi sebentar lagi');
}

// ---------- Status pesanan (ANALISIS.md 4.1) ----------

const NAMA_STATUS = {
  menunggu_bayar: 'Menunggu pembayaran', dibayar: 'Dibayar', dikirim: 'Dikirim',
  selesai: 'Selesai', dibatalkan: 'Dibatalkan', kedaluwarsa: 'Kedaluwarsa',
};

// Perpindahan yang boleh diminta orang. Kedaluwarsa hanya terjadi karena waktu: lihat pesananKini.
const PINDAH = {
  menunggu_bayar: ['dibayar', 'dibatalkan'],
  dibayar: ['dikirim', 'menunggu_bayar', 'dibatalkan'],
  kedaluwarsa: ['dibayar', 'dibatalkan'],
  dikirim: ['selesai', 'dibayar'],
  selesai: [],
  dibatalkan: [],
};

// Tombol yang ditawarkan admin untuk pesanan dari Api.admin (yang membawa stok_kurang).
// Pemakaian: Api.admin.ubahStatusPesanan(p.kode, aksi.ke, { ...aksi.isi, [aksi.butuh]: isian })
// butuh: tampilkan <dialog> dengan satu isian bernama itu, nilai awalnya aksi.awal.
// isi.dari sudah terisi: status yang dilihat admin saat tombolnya digambar.
function aksiPesanan(p) {
  const lunas = { nama: 'Uang sudah masuk', ke: 'dibayar' };
  const batal = { nama: 'Batalkan pesanan', ke: 'dibatalkan', butuh: 'alasan_batal' };
  const danaMasuk = p.stok_kurang?.length
    ? [{ nama: 'Dana masuk, stok habis', ke: 'dibatalkan', isi: { dana_masuk: true }, butuh: 'alasan_batal', awal: 'Stok habis' }] : [];
  const tombol = {
    menunggu_bayar: [lunas, ...danaMasuk, batal],
    kedaluwarsa: [lunas, ...danaMasuk],
    dibayar: [{ nama: 'Kirim', ke: 'dikirim', butuh: 'nomor_resi' }, { nama: 'Urungkan verifikasi', ke: 'menunggu_bayar' }, batal],
    dikirim: [{ nama: 'Tandai selesai', ke: 'selesai' }, { nama: 'Urungkan pengiriman', ke: 'dibayar' }],
  }[p.status] || [];
  return tombol.map((a) => ({ ...a, isi: { dari: p.status, ...a.isi } }));
}

// Batas yang dilihat pembeli adalah batas_bayar_pada. Stok baru dilepas setelah tenggang, supaya uang
// yang masuk saat toko tutup sempat dicek. Metode otomatis tidak perlu tenggang.
const batasKedaluwarsa = (p) => Date.parse(p.pembayaran.batas_bayar_pada)
  + (p.pembayaran.metode === 'transfer_manual' ? BRAND.tenggang_cek_jam * JAM : 0);
const masaTenggang = (p, sekarang = Date.now()) => p.status === 'menunggu_bayar'
  && sekarang > Date.parse(p.pembayaran.batas_bayar_pada) && sekarang <= batasKedaluwarsa(p);

// Pesanan dengan status yang berlaku saat ini. Bila tidak berubah, objek yang sama dikembalikan.
function pesananKini(p, sekarang = Date.now()) {
  const ganti = (status, pada) => ({ ...p, status,
    // Pembayaran yang diurungkan setelah lewat batas: tidak boleh tercatat lebih awal dari kejadian sebelumnya
    riwayat_status: [...p.riwayat_status, { status, pada: new Date(Math.max(pada, Date.parse(p.riwayat_status.at(-1).pada))).toISOString(), oleh: 'sistem', wa_dibuka_pada: null }] });
  const batas = batasKedaluwarsa(p);
  if (p.status === 'menunggu_bayar' && sekarang > batas) return ganti('kedaluwarsa', batas);
  const selesai = Date.parse(p.pengiriman.dikirim_pada) + BRAND.hari_selesai_otomatis * HARI;
  if (p.status === 'dikirim' && sekarang > selesai) return ganti('selesai', selesai);
  return p;
}

const danaPerluKembali = (p) =>
  p.status === 'dibatalkan' && !!p.pembayaran.dibayar_pada && !p.pembayaran.dana_dikembalikan_pada;

// 'All size' di data, "satu ukuran" di layar dan pesan WA
const sebutUkuran = (u, awalKalimat = false) => u !== 'All size' ? u : awalKalimat ? 'Satu ukuran' : 'satu ukuran';

// Masukan: pesanan dari pesananKini(). Hasil: pesanan baru dan arah stok (-1 berkurang, 0 tetap, 1 kembali).
// isi.dari WAJIB: status yang dilihat pemanggil. Berbeda dari status sekarang = layarnya basi atau permintaan datang dua kali.
// Selain itu: { nomor_resi } untuk dikirim; { alasan_batal, dana_masuk? } untuk dibatalkan.
// Kecukupan stok diperiksa pemanggilnya (Api.admin.ubahStatusPesanan) memakai stokKurang().
function pindahStatus(lama, ke, isi = {}, oleh = 'admin', sekarang = Date.now()) {
  if (isi.dari !== lama.status) throw galat('STATUS_DITOLAK', `Status pesanan ini sudah berubah menjadi ${NAMA_STATUS[lama.status]}`);
  if (!PINDAH[lama.status].includes(ke)) {
    throw galat('STATUS_DITOLAK', `Pesanan berstatus ${NAMA_STATUS[lama.status]} tidak bisa menjadi ${NAMA_STATUS[ke] || ke}`);
  }
  const p = structuredClone(lama), pada = new Date(sekarang).toISOString();
  let stok = 0;

  if (ke === 'dibayar' && lama.status === 'dikirim') Object.assign(p.pengiriman, { nomor_resi: null, dikirim_pada: null });
  else if (ke === 'dibayar') {
    stok = -1;
    Object.assign(p.pembayaran, { dibayar_pada: pada, diverifikasi_oleh: oleh === 'admin' ? 'admin' : 'otomatis' });
  }
  if (ke === 'menunggu_bayar') {
    stok = 1;
    Object.assign(p.pembayaran, { dibayar_pada: null, diverifikasi_oleh: null });
  }
  if (ke === 'dikirim') Object.assign(p.pengiriman, { nomor_resi: periksaResi(isi.nomor_resi), dikirim_pada: pada });
  if (ke === 'dibatalkan') {
    if (lama.status === 'kedaluwarsa' && !isi.dana_masuk) throw galat('STATUS_DITOLAK', 'Pesanan kedaluwarsa tidak perlu dibatalkan');
    const alasan = String(isi.alasan_batal ?? '').trim();
    if (!alasan) throw galat('ISIAN_SALAH', 'Alasan belum diisi', { alasan_batal: 'Tulis alasan pembatalan' });
    p.alasan_batal = alasan;
    if (lama.status === 'dibayar') stok = 1;
    // "Dana masuk, stok habis": uang sudah diterima tetapi barangnya tidak ada, stok tidak pernah dikurangi.
    else if (isi.dana_masuk) Object.assign(p.pembayaran, { dibayar_pada: pada, diverifikasi_oleh: 'admin' });
  }
  p.status = ke;
  p.riwayat_status.push({ status: ke, pada, oleh, wa_dibuka_pada: null });
  // Pengiriman diurungkan: resi lama tetap bisa dibaca di Riwayat
  if (ke === 'dibayar' && lama.status === 'dikirim') p.riwayat_status.at(-1).resi_lama = lama.pengiriman.nomor_resi;
  return { pesanan: p, stok };
}

function periksaResi(teks) {
  const resi = String(teks ?? '').trim();
  if (resi.length < 6) throw galat('ISIAN_SALAH', 'Nomor resi belum benar', { nomor_resi: 'Nomor resi minimal 6 karakter' });
  return resi;
}

// ---------- Stok (ANALISIS.md 5.5) ----------

// { varian_id: jumlah } dari pesanan yang masih menunggu bayar
function petaDipesan(daftarPesanan, sekarang = Date.now()) {
  const peta = {};
  for (const p of daftarPesanan) {
    if (pesananKini(p, sekarang).status !== 'menunggu_bayar') continue;
    for (const i of p.item) peta[i.varian_id] = (peta[i.varian_id] || 0) + i.jumlah;
  }
  return peta;
}
// Item yang stoknya tidak cukup untuk diverifikasi, masing-masing dengan `tersedia`.
// menunggu_bayar sudah menahan stoknya sendiri; kedaluwarsa tidak boleh mengambil barang yang dipesan orang lain.
function stokKurang(p, daftarVarian, dipesan) {
  if (!['menunggu_bayar', 'kedaluwarsa'].includes(p.status)) return [];
  return p.item.map((i) => {
    const { stok } = daftarVarian.find((v) => v.id === i.varian_id);
    return { ...i, tersedia: p.status === 'menunggu_bayar' ? stok : Math.max(0, stok - (dipesan[i.varian_id] || 0)) };
  }).filter((i) => i.tersedia < i.jumlah);
}
const hitungTersedia = (varian, dipesan) => varian.aktif ? Math.max(0, varian.stok - (dipesan[varian.id] || 0)) : 0;

// ---------- Pesan WA (ANALISIS.md 3.5, 3.7, 4.4) ----------

// nomor kosong -> https://wa.me/?text=... (WhatsApp meminta memilih kontak)
const tautanWa = (teks, nomor) => `https://wa.me/${nomor || ''}?text=${encodeURIComponent(teks)}`;
// Pesanan contoh tidak boleh membuka chat ke orang asing.
const nomorPembeli = (p) => p.contoh ? null : p.penerima.nomor_wa;
const bersihWa = (teks) => String(teks).replace(/[*_~`]/g, '').replace(/\s*[\r\n]+\s*/g, ', ').trim();

const isiTemplat = (templat, nilai) => templat.replace(/\{(\w+)\}/g, (utuh, k) => nilai[k] ?? utuh);

function pesanWa(p, kunci) {
  const { penerima: k, pembayaran: b } = p;
  return (BRAND.mode_contoh ? '[PESANAN CONTOH, BUKAN TRANSAKSI]\n' : '') + isiTemplat(BRAND.templat_wa[kunci], {
    ...b.tujuan, ...p.pengiriman, nama_brand: BRAND.nama_brand, kode: p.kode, alasan_batal: p.alasan_batal,
    nama: bersihWa(k.nama), nomor_wa: tampilWa(k.nomor_wa), alamat: bersihWa(k.alamat), kota: bersihWa(k.kota), provinsi: k.provinsi,
    subtotal: rupiah(p.subtotal), ongkir: rupiah(p.ongkir), angka_unik: rupiah(p.angka_unik), total_bayar: rupiah(p.total_bayar),
    batas_bayar: waktu(b.batas_bayar_pada),
    daftar_barang: p.item.map((i, n) =>
      `${n + 1}. ${i.nama_produk}\n${i.nama_warna}, ${sebutUkuran(i.ukuran)}, ${i.jumlah} x ${rupiah(i.harga_satuan)} = ${rupiah(i.jumlah * i.harga_satuan)}`).join('\n'),
  });
}
const pesanPembeli = (p) => pesanWa(p, p.status === 'kedaluwarsa' ? 'pembeli_telanjur' : p.pembayaran.metode === 'transfer_manual' ? 'pembeli' : 'pembeli_otomatis');

// Pesan admin sesuai keadaan pesanan; null bila tidak ada yang perlu dikabarkan.
function pesanAdmin(p) {
  // Pengingat bayar berisi rekening, jadi hanya untuk transfer manual. VA dan QRIS: templat bot di tahap Tumbuh.
  if (p.status === 'menunggu_bayar' && p.pembayaran.metode !== 'transfer_manual') return null;
  const kunci = masaTenggang(p) ? 'masa_tenggang' : p.status === 'dibatalkan' && p.pembayaran.dibayar_pada ? 'dibatalkan_dibayar' : p.status;
  return BRAND.templat_wa[kunci] ? pesanWa(p, kunci) : null;
}

// Empat baris untuk ditempel ke formulir kurir (KT-ADR-12)
const teksAlamat = ({ penerima: k }) => [k.nama, tampilWa(k.nomor_wa), k.alamat.replace(/\s*[\r\n]+\s*/g, ', '), `${k.kota}, ${k.provinsi}`].join('\n');

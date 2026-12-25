// Pembuat baris data contoh, dipakai js/data/ dan alat/data-uji/. Datanya sendiri tidak di sini.
// Ikut dihapus bersama js/data/ saat back end sudah ada.

DATA.produk = [];
DATA.varian = [];
DATA.foto = [];
DATA.pesanan = [];

// contohProduk({ id, nama, kategori_id, harga, warna, ... })
//   warna: [id, nama, kode_hex, keluarga_warna, stok per ukuran, foto...]
//   stok mengikuti urutan `ukuran` (bawaan: ukuran_bawaan kategori)
//   foto: [jalur, lebar, tinggi, teks_alt?]
const contohProduk = ({ id, warna, ukuran, ...isi }) => {
  const kategori = DATA.kategori.find((k) => k.id === isi.kategori_id);
  const slug = buatSlug(isi.nama);
  DATA.produk.push({
    id, slug, deskripsi: null, bahan: null, perawatan: null, info_model: null, panduan_ukuran_id: null,
    berat_gram: kategori.berat_bawaan_gram, tayang: true, unggulan: false, ...isi,
    warna: warna.map(([wid, nama, kode_hex, keluarga_warna]) => ({ id: wid, nama, kode_hex, keluarga_warna })), contoh: true,
  });
  for (const [warna_id, nama_warna, , , stok, ...foto] of warna) {
    (ukuran || kategori.ukuran_bawaan).forEach((u, i) => DATA.varian.push({
      id: [id, warna_id, buatSlug(u)].join('_'), produk_id: id, warna_id, ukuran: u,
      sku: unik(buatSku(slug, nama_warna, u), DATA.varian.map((v) => v.sku)), stok: stok[i], aktif: true, contoh: true,
    }));
    for (const [jalur, lebar, tinggi, teks_alt] of foto) DATA.foto.push({
      id: 'foto-' + (DATA.foto.length + 1), pemilik_jenis: 'produk', pemilik_id: id, warna_id, jalur, lebar, tinggi,
      teks_alt: teks_alt || `${isi.nama}, ${nama_warna}`, urutan: DATA.foto.length, contoh: true,
    });
  }
};

// Waktu dihitung mundur dari saat halaman dibuka supaya pesanan contoh tidak semuanya kedaluwarsa.
const jamLalu = (jam) => new Date(Date.now() - jam * JAM).toISOString();

// jejak: [[status, jam yang lalu], ...] urut dari yang paling lama
const contohPesanan = ({ kode, nama, alamat = 'Jl. Contoh No. 1, RT 01/RW 02, Kel. Contoh, Kec. Contoh, 50000', kota, provinsi, item, angka_unik = 0, metode = 'transfer_manual', jejak, resi = null, alasan_batal = null, dana_kembali = null }) => {
  const baris = item.map(([varian_id, jumlah]) => {
    const v = DATA.varian.find((x) => x.id === varian_id), p = DATA.produk.find((x) => x.id === v.produk_id);
    return { varian_id, produk_id: p.id, nama_produk: p.nama, nama_warna: p.warna.find((w) => w.id === v.warna_id).nama, ukuran: v.ukuran,
      sku: v.sku, harga_satuan: hargaVarian(p, v), jumlah, berat: p.berat_gram };
  });
  const saat = Object.fromEntries(jejak), mulai = jejak[0][1];
  const berat_gram = baris.reduce((n, b) => n + b.berat * b.jumlah, 0);
  const wilayah = DATA.wilayah_ongkir.find((w) => w.provinsi.includes(provinsi));
  const tarif = DATA.tarif_ongkir.find((t) => t.wilayah_id === wilayah.id);
  const subtotal = baris.reduce((n, b) => n + b.harga_satuan * b.jumlah, 0), ongkir = hitungOngkir(tarif.harga_per_kg, berat_gram);
  DATA.pesanan.push({
    id: 'psn-' + kode, kode: BRAND.awalan_kode + '-' + kode, status: jejak.at(-1)[0],
    penerima: { nama, nomor_wa: '6281200000000', alamat, kota, provinsi, kecamatan: null, kode_pos: null },
    item: baris.map(({ berat, ...b }) => b),
    pengiriman: { kurir_id: 'jne-reg', nama_kurir: 'JNE Reguler', wilayah_id: wilayah.id, berat_gram, estimasi: tarif.estimasi,
      nomor_resi: resi, dikirim_pada: 'dikirim' in saat ? jamLalu(saat.dikirim) : null },
    subtotal, ongkir, angka_unik, total_bayar: subtotal + ongkir + angka_unik,
    pembayaran: { metode, batas_bayar_pada: jamLalu(mulai - BRAND.batas_bayar_jam),
      tujuan: metode === 'transfer_manual' ? BRAND.rekening[0] : { isi_qris: 'QRIS-CONTOH-BUKAN-PEMBAYARAN' },
      dibayar_pada: 'dibayar' in saat ? jamLalu(saat.dibayar) : null, diverifikasi_oleh: 'dibayar' in saat ? 'admin' : null,
      referensi_luar: null, dana_dikembalikan_pada: dana_kembali && jamLalu(dana_kembali) },
    alasan_batal,
    riwayat_status: jejak.map(([status, jam], i) => ({ status, pada: jamLalu(jam), oleh: i ? (status === 'kedaluwarsa' ? 'sistem' : 'admin') : 'pembeli', wa_dibuka_pada: null })),
    dibuat_pada: jamLalu(mulai), contoh: true,
  });
};

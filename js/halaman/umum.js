// Keadaan yang dipakai semua rute: memuat, tidak ditemukan, gagal. dalam: true = tidak bisa dibuka lewat alamat.

halaman('memuat', {
  dalam: true,
  judul: 'Memuat',
  // Halaman yang isinya foto barang: ruang fotonya sudah di tempat.
  tampil: () => `<h1 class="hanya-pembaca">Memuat</h1><div class="keadaan"><p class="alat" role="status">Sebentar.</p>
    ${/^#?(beranda|koleksi|kategori|lookbook)?(-|$)/.test(location.hash) ? `<div class="memuat-foto">${'<span class="bingkai"></span>'.repeat(4)}</div>` : ''}</div>`,
});

halaman('tidak-ada', {
  dalam: true,
  judul: 'Halaman tidak ditemukan',
  tampil: (data) => keadaan(
    location.hash.startsWith('#admin') ? { judul: 'Tidak ditemukan', isi: `${data?.message || 'Halaman ini tidak ada'}.`, aksi: [['Kembali ke Tugas', 'admin']] }
      : location.hash.startsWith('#produk-') ? { judul: 'Barang ini tidak ada', isi: 'Mungkin sudah tidak dijual, mungkin alamatnya kepotong.', aksi: [['Lihat koleksi', 'koleksi']] }
        : { judul: 'Jalan buntu', isi: 'Halaman ini tidak ada. Putar balik saja, koleksinya di sebelah sini.', aksi: [['Lihat koleksi', 'koleksi']] }),
});

halaman('galat', {
  dalam: true,
  judul: 'Gagal memuat',
  suhu: 'teduh',
  tampil: () => keadaan({ judul: 'Sambungannya putus', isi: 'Halaman ini gagal dimuat. Bisa jadi sinyalmu, bisa jadi kami.', aksi: '<button type="button" class="tombol" id="coba-lagi">Coba lagi</button>' }),
  pasang: (akar, { sinyal }) => $('#coba-lagi', akar).addEventListener('click', Router.cobaLagi, { signal: sinyal }),
});

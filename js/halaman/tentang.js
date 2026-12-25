// #tentang. Semua teks dan foto dari konten_halaman (KT-TTG-01). Susunannya di css/halaman/tentang.css menurut kunci;
// kunci yang belum punya susunan tampil sebagai satu kolom tulisan.
(() => {
  const RASIO = { 'tentang-cara': '2 / 3' }; // selain ini 4:5; foto mendatar diatur di CSS
  // ponytail: suhu dari kunci karena konten_halaman belum punya field suhu. Begitu ada, b.suhu yang dipakai.
  const suhu = (b) => b.suhu ?? (b.kunci === 'tentang-kain' ? 'teduh' : null);

  halaman('tentang', {
    judul: 'Tentang',
    muat: () => Api.ambilKonten('tentang'),
    tampil: (bagian) => `<div class="tentang-atas tepi">${judulHalaman('Tentang')}${penandaContoh('Cerita contoh, menunggu cerita aslinya')}</div>
      ${bagian.map((b, i) => `<section class="cerita tepi" data-bagian="${esc(b.kunci)}" ${suhu(b) ? `data-suhu="${esc(suhu(b))}"` : ''}>
        ${b.foto[0] ? `<figure ${RASIO[b.kunci] ? `style="--rasio-foto: ${RASIO[b.kunci]}"` : ''}>${bingkai(b.foto[0], { segera: !i })}${BRAND.mode_contoh ? '<figcaption class="kecil redup">Foto contoh</figcaption>' : ''}</figure>` : ''}
        <div class="cerita-teks"><h2 class="judul judul-2">${esc(b.judul)}</h2><p class="teks-besar baca">${esc(b.isi)}</p>
          ${i === bagian.length - 1 ? '<div class="cerita-aksi"><a class="tombol" href="#koleksi">Lihat raknya</a><a class="tombol kedua" href="#kontak">Ngobrol dulu</a></div>' : ''}</div></section>`).join('')}`,
  });
})();

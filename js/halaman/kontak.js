// #kontak. Alamat dan jam balas dari BRAND, judul dan kalimatnya dari konten_halaman 'kontak-pembuka'.
halaman('kontak', {
  judul: 'Kontak',
  // Satu halaman yang harus tetap terbuka saat datanya gagal dimuat: di sinilah pembeli mencari pertolongan
  muat: () => Api.ambilKonten('kontak').catch(() => []),
  tampil([pembuka]) {
    const [hari, ...jam] = BRAND.jam_balas.split(', '); // "Senin sampai Sabtu, 09.00 sampai 17.00 WIB"
    const baris = [['Instagram', BRAND.instagram], ['TikTok', BRAND.tiktok], ['Email', BRAND.email && 'mailto:' + BRAND.email]].filter(([, alamat]) => alamat)
      .map(([nama, alamat]) => `<li><a href="${esc(alamat)}" target="_blank" rel="noopener">${nama}</a></li>`)
      .concat('<li><a href="#faq">Pertanyaan umum</a></li>', '<li><a href="#panduan-ukuran">Panduan ukuran</a></li>');
    return `<div class="kontak tepi">
      <div class="kontak-atas">${judulHalaman(pembuka?.judul || 'Kontak')}${pembuka?.isi ? `<p class="teks-besar">${esc(pembuka.isi)}</p>` : ''}</div>
      <div class="kontak-wa">${waToko('Tanya lewat WA')}<p class="kecil redup">${esc(nomorToko())}</p></div>
      <div class="kontak-jam"><h2 class="alat">Jam balas</h2><p class="judul judul-2">${esc(jam.join(', ') || hari)}</p>${jam.length ? `<p class="alat">${esc(hari)}</p>` : ''}</div>
      <ul class="kontak-baris">${baris.join('')}</ul></div>`;
  },
});

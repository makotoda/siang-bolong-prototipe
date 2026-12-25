// #faq. Kelompok berurutan menurut kemunculannya di data. Angka kebijakan sudah diisi Api.daftarFaq (KT-FAQ-02).
(() => {
  const NAMA = { pesan: 'Pesan', bayar: 'Bayar', kirim: 'Kirim', tukar: 'Tukar', produk: 'Barang' };

  halaman('faq', {
    judul: 'Pertanyaan umum',
    muat: Api.daftarFaq,
    tampil: (daftar) => `<div class="tepi faq">${judulHalaman('Pertanyaan umum')}
      ${[...new Set(daftar.map((f) => f.kelompok))].map((k) => `<section class="faq-kelompok"><h2>${esc(NAMA[k] || k)}</h2>
        <div>${daftar.filter((f) => f.kelompok === k).map((f) => lipatan(f.tanya, `<p>${esc(f.jawab)}</p>`, f === daftar[0])).join('')}</div></section>`).join('')}
      <div class="faq-penutup"><p class="judul judul-2">Belum terjawab?</p>${waToko('Tanya lewat WA')}</div></div>`,
  });
})();

// #panduan-ukuran, atau #panduan-ukuran-<id> supaya tabel itu tampil lebih dulu.

(() => {
  // Barang yang baru saja dilihat, untuk "Kembali ke Kemeja Halte"
  let dariBarang = null;
  document.addEventListener('pindah', ({ detail: { nama, param } }) => { if (nama !== 'panduan-ukuran') dariBarang = nama === 'produk' ? param : null; });

  halaman('panduan-ukuran', {
    param: true,
    judul: 'Panduan ukuran',
    async muat(id) {
      const [daftar, konten, barang] = await Promise.all([Api.daftarPanduanUkuran(), Api.ambilKonten('panduan-ukuran'),
        dariBarang && Api.ambilProduk(dariBarang).catch(() => null)]); // barangnya hilang: cukup "Kembali ke koleksi"
      return { daftar: daftar.sort((a, b) => (b.id === id) - (a.id === id)), barang,
        pembuka: konten.find((k) => k.kunci === 'panduan-ukuran-pembuka'), ragu: konten.find((k) => k.kunci === 'panduan-ukuran-ragu') };
    },
    tampil: ({ daftar, barang, pembuka, ragu }) => `
      <div class="pembuka tepi">
        ${judulHalaman('Panduan ukuran')}
        ${pembuka?.foto[0] ? gambar(pembuka.foto[0], { segera: true }) : ''}
        <div class="pembuka-teks">${pembuka ? `<p class="teks-besar">${esc(pembuka.isi)}</p>` : ''}${penandaContoh('Ukuran contoh')}</div>
      </div>
      <div class="isi-panduan tepi">
        ${daftar.length > 1 ? `<nav aria-label="Jenis barang"><ul>${daftar.map((pu) => `<li><button type="button" class="alat" data-ke="${pu.id}">${esc(pu.nama)}</button></li>`).join('')}</ul></nav>` : ''}
        <div>${daftar.map((pu, i) => `<section id="tabel-${pu.id}" tabindex="-1" aria-label="${esc(pu.nama)}">${tabelUkuran(pu)}${lipatan('Cara mengukurnya', caraUkur(pu), !i)}</section>`).join('')}</div>
      </div>
      <section class="ragu tepi">
        ${ragu ? `<h2 class="judul judul-2">${esc(ragu.judul)}</h2><p class="teks-besar">${esc(ragu.isi)}</p>` : ''}
        <div class="ragu-aksi">${barang ? `<a class="tombol" href="#produk-${barang.slug}">Kembali ke ${esc(barang.nama)}</a>` : '<a class="tombol" href="#koleksi">Kembali ke koleksi</a>'}
          ${waToko('Masih ragu, tanya lewat WA', `Halo ${BRAND.nama_brand}, saya ragu memilih ukuran${barang ? ' ' + barang.nama : ''}.`, 'tautan')}</div>
      </section>`,
    pasang: (akar, { sinyal }) => akar.addEventListener('click', (e) => {
      const ke = e.target.closest('[data-ke]')?.dataset.ke;
      if (!ke) return;
      const tujuan = $('#tabel-' + ke, akar);
      tujuan.focus({ preventScroll: true });
      tujuan.scrollIntoView();
    }, { signal: sinyal }),
  });
})();

// #lookbook: satu hari kerja. Tiap tampilan satu bagian selebar layar, suhunya mengikuti raknya (ARAH-DESAIN.md 9.8).
(() => {
  // Letak foto tegak di desktop: kanan, kiri, kanan, ... Yang terakhir selalu di kanan, supaya halaman tidak berakhir dengan
  // orang memandang ke luar; bila urutannya jatuh di kiri, foto sebelumnya pindah ke tengah.
  function letak(daftar) {
    const tegak = daftar.filter((l) => !(l.foto[0]?.lebar > l.foto[0]?.tinggi)), n = tegak.length;
    return daftar.map((l) => {
      const i = tegak.indexOf(l);
      if (i < 0) return { desktop: 'lebar', hp: 'penuh' };
      const desktop = i === n - 1 ? 'kanan' : i === n - 2 && n > 2 && n % 2 === 0 ? 'tengah' : i % 2 ? 'kiri' : 'kanan';
      return { desktop, hp: ['penuh', 'sela-kanan', 'penuh', 'sela-kiri'][i % 4] }; // HP: berselang antara penuh dan menjorok
    });
  }

  const tampilan = (l, di, i) => `<section class="look ${di.desktop} ${di.hp}" ${l.suhu ? `data-suhu="${esc(l.suhu)}"` : ''}>
    <h2 class="judul ${/^\d\d\.\d\d$/.test(l.judul) ? 'look-jam' : 'judul-2'}">${esc(l.judul)}</h2>
    <div class="look-foto">${bingkai(l.foto[0], { segera: !i })}</div>
    <div class="look-teks">${l.keterangan ? `<p class="teks-besar">${esc(l.keterangan)}</p>` : ''}
      <ul>${l.produk.map((p) => `<li><a class="tautan" href="#produk-${p.slug}">${esc(p.nama)}</a> ${hargaAtauHabis(p)}</li>`).join('')}</ul></div></section>`;

  halaman('lookbook', {
    judul: 'Lookbook',
    async muat() {
      const [daftar, konten] = await Promise.all([Api.daftarLookbook(), Api.ambilKonten('lookbook')]);
      const isi = (kunci) => konten.find((k) => k.kunci === kunci);
      return { daftar, pembuka: isi('lookbook-pembuka'), penutup: isi('lookbook-penutup') };
    },
    tampil({ daftar, pembuka, penutup }) {
      const di = letak(daftar);
      return `<div class="look-pembuka tepi">${judulHalaman(pembuka?.judul || 'Lookbook')}${pembuka ? `<p class="teks-besar">${esc(pembuka.isi)}</p>` : ''}</div>
        ${daftar.map((l, i) => tampilan(l, di[i], i)).join('')}
        ${penutup ? `<div class="look-penutup tepi"><p class="judul judul-2">${esc(penutup.isi)}</p><a class="tombol" href="${esc(penutup.tautan_tujuan)}">${esc(penutup.tautan_teks)}</a></div>` : ''}`;
    },
  });
})();

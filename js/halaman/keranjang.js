// #keranjang
(() => {
  // KT-KRJ-06 dan 07. Pesannya di bawah barangnya sendiri.
  const MASALAH = {
    dikurangi: (b) => `${b.nama_produk} tersisa ${b.tersedia}, jadi jumlahnya kami sesuaikan.`,
    habis: () => 'Sudah habis. Hapus dulu supaya bisa lanjut.',
    tidak_dijual: () => 'Tidak dijual lagi. Hapus dulu supaya bisa lanjut.',
  };

  // Tombol yang mentok memakai aria-disabled, bukan disabled: fokus papan ketik tidak hilang setelah digambar ulang.
  const pengatur = (b) => `<div class="pengatur" role="group" aria-label="Jumlah ${esc(b.nama_produk)}">
    <button type="button" id="kurang-${b.varian_id}" data-ubah="-1" data-varian="${b.varian_id}" data-maks="${b.tersedia}" aria-label="Kurangi" aria-disabled="${b.jumlah <= 1}">−</button><output>${b.jumlah}</output>
    <button type="button" id="tambah-${b.varian_id}" data-ubah="1" data-varian="${b.varian_id}" data-maks="${b.tersedia}" aria-label="Tambah" aria-disabled="${b.jumlah >= b.tersedia}">+</button></div>`;

  const baris = (b) => barisBarang({ slug: b.masalah === 'tidak_dijual' ? null : b.slug, foto: b.foto, nama: b.nama_produk,
    ket: [b.nama_warna, b.ukuran && sebutUkuran(b.ukuran)].filter(Boolean).join(', ') + (b.jumlah > 1 ? `, ${rupiah(b.harga_satuan)} per barang` : ''),
    harga: b.jumlah ? `<b class="harga">${rupiah(b.jumlah_harga)}</b>` : `<b class="harga habis-teks">${b.masalah === 'habis' ? 'Habis' : 'Tidak dijual'}</b>`,
    isi: `${b.masalah ? `<p class="masalah">${esc(MASALAH[b.masalah](b))}</p>` : b.jumlah === b.tersedia ? '<p class="masalah redup">Ini semua stok yang ada.</p>' : ''}
      <div class="baris-aksi">${b.jumlah ? pengatur(b) : ''}<button type="button" class="tautan" data-hapus="${b.varian_id}" aria-label="Hapus ${esc(b.nama_produk)}">Hapus</button></div>` });

  // Halaman digambar ulang setelah tiap perubahan, jadi kabarnya lewat #kabar yang tetap: hanya untuk pembaca layar.
  let diubah = null; // barang yang baru ditambah, dikurangi, atau dihapus
  function kabariPembaca(h) {
    const kini = diubah && h.baris.find((b) => b.varian_id === diubah.varian_id);
    const teks = [...h.baris.filter((b) => b.masalah === 'dikurangi').map(MASALAH.dikurangi),
      diubah && `${diubah.nama_produk} ${kini ? kini.jumlah : 'dihapus'}, ${h.baris.length ? `subtotal ${rupiah(h.subtotal)}` : 'keranjang kosong'}`].filter(Boolean).join(' ');
    diubah = null;
    if (teks) $('#kabar').innerHTML = `<p class="hanya-pembaca">${esc(teks)}</p>`;
  }

  document.addEventListener('pindah', (e) => { if (e.detail.nama !== 'keranjang') $('#kabar .hanya-pembaca')?.remove(); });

  const belumBayar = (daftar) => daftar.length ? `<div class="belum-bayar tepi"><div data-suhu="marka">${daftar.map((p) =>
    `<p>Pesanan ${p.kode} masih menunggu pembayaran. <a class="tautan" href="#pesanan-${p.kode.toLowerCase()}">Lihat pesanan</a></p>`).join('')}</div></div>` : '';

  halaman('keranjang', {
    suhu: 'netral',
    judul: 'Keranjang',
    async muat() {
      const [h, belumDibayar, { koleksi }] = await Promise.all([Api.hitungKeranjang(Keranjang.isi()), Api.pesananBelumDibayar(), Api.daftarKelompok()]);
      // Stok turun sejak dimasukkan: jumlah ikut turun, keterangannya dari b.masalah (KT-KRJ-06)
      h.baris.filter((b) => b.masalah === 'dikurangi').forEach((b) => Keranjang.atur(b.varian_id, b.jumlah));
      return { h, belumDibayar, rak: koleksi.filter((k) => k.suhu).sort((a, b) => b.suhu.localeCompare(a.suhu)) }; // terik dulu
    },
    tampil({ h, belumDibayar, rak }) {
      if (!h.baris.length) return belumBayar(belumDibayar) + keadaan({ judul: 'Keranjangmu masih adem', isi: 'Belum ada isinya. Mulai dari rak yang sesuai cuaca di tempatmu sekarang.',
        aksi: rak.length ? rak.map((k, i) => [k.nama, 'koleksi-' + k.slug, i ? 'kedua' : '']) : [['Lihat koleksi', 'koleksi']] });
      return `${belumBayar(belumDibayar)}
        <div class="keranjang">
          ${judulHalaman('Keranjang')}
          <ul class="daftar-barang">${h.baris.map(baris).join('')}</ul>
          <section class="ringkasan" data-suhu="malam" aria-label="Ringkasan">
            <p class="subtotal"><span>Subtotal</span> <b class="harga">${rupiah(h.subtotal)}</b></p>
            <p class="${h.bisa_checkout ? 'redup' : 'awas'}">${h.bisa_checkout ? 'Ongkir dihitung di checkout, sebelum kamu bayar.' : 'Hapus dulu barang yang tidak bisa dibeli.'}</p>
            ${h.bisa_checkout ? '<a class="tombol" href="#checkout">Lanjut ke checkout</a>' : '<button type="button" class="tombol" disabled>Lanjut ke checkout</button>'}
          </section>
        </div>`;
    },
    pasang(akar, { data: { h }, sinyal }) {
      kabariPembaca(h);
      akar.addEventListener('click', (e) => {
        const hapus = e.target.closest('[data-hapus]')?.dataset.hapus, ubah = e.target.closest('[data-ubah]');
        if (hapus) Keranjang.atur(hapus, 0);
        else if (ubah && ubah.getAttribute('aria-disabled') !== 'true') {
          const { varian, maks } = ubah.dataset, kini = Keranjang.isi().find((i) => i.varian_id === varian)?.jumlah;
          if (!kini) return Router.muatUlang(); // sudah dihapus di tab lain
          Keranjang.atur(varian, Math.max(1, Math.min(+maks, kini + +ubah.dataset.ubah)));
        } else return;
        diubah = h.baris.find((b) => b.varian_id === (hapus || ubah.dataset.varian));
        Router.muatUlang();
      }, { signal: sinyal });
    },
  });
})();

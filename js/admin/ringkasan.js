// #admin: Tugas, antrean kerja. Tata letak: ARAH-DESAIN.md bagian 10. CSS: css/admin.css

(() => {
  const { tanggal, pendek, wa } = Kelola;
  const siapa = (p) => `<a href="#admin-pesanan-${p.kode.toLowerCase()}">${esc(p.penerima.nama)}, ${p.kode}</a>`;

  const kartu = {
    dana_kembali: (p) => `<p class="uang awas">${rupiah(p.total_bayar)}</p>
      <p class="sisa">Batal ${tanggal(p.riwayat_status.at(-1).pada)}</p>
      <div class="siapa">${siapa(p)}<p class="redup">Alasan: ${esc(p.alasan_batal)}</p></div>
      <div class="sebaris">${wa(p, 'Minta nomor rekening lewat WA')}</div>
      <div class="aksi"><button type="button" class="tombol" data-aksi="kembali">Sudah dikembalikan</button></div>`,

    cek_transfer: (p, galat) => `<p class="uang">${totalBayar(p)}</p>
      <p class="sisa ${masaTenggang(p) ? 'awas' : ''}">${Kelola.sisaWaktu(p)}</p>
      <div class="siapa">${siapa(p)}<p class="redup">Pesan ${pendek(p.dibuat_pada)}</p></div>
      <p class="isi-pesanan redup">${p.item.map((i) => `${i.jumlah} ${esc(i.nama_produk)}, ${esc(i.nama_warna.toLowerCase())}, ${esc(sebutUkuran(i.ukuran))}`).join('<br>')}</p>
      ${galat ? `<p class="galat-kartu" role="alert">Belum ditandai. ${esc(galat)}. <a href="#admin-stok">Tambah stoknya</a> dulu, atau kembalikan uangnya.</p>` : ''}
      <div class="aksi"><button type="button" class="tombol" data-aksi="lunas">Uang sudah masuk</button>
        ${p.stok_kurang.length ? '<button type="button" class="tombol kedua" data-aksi="habis">Dana masuk, stok habis</button>' : ''}</div>`,

    // resi: nomor dari pengiriman yang baru diurungkan, supaya tidak perlu diketik lagi
    kirim: (p, galat, resi = '') => `<ul class="kemas">${p.item.map((i) => `<li><span>${i.jumlah}</span><span>${esc(i.nama_produk)}, ${esc(i.nama_warna.toLowerCase())}, ${esc(sebutUkuran(i.ukuran))}</span></li>`).join('')}</ul>
      <div class="tujuan"><pre class="alamat">${esc(teksAlamat(p))}</pre>
        <div class="sebaris"><button type="button" class="tautan" data-aksi="salin">Salin alamat</button>
          <span class="redup"><a href="#admin-pesanan-${p.kode.toLowerCase()}">${p.kode}</a>, ${esc(p.pengiriman.nama_kurir)}</span></div></div>
      <form class="resi" novalidate><label for="resi-${p.kode}">Nomor resi</label>
        <div><input id="resi-${p.kode}" name="nomor_resi" value="${esc(resi)}" autocomplete="off" autocapitalize="characters" aria-describedby="salah-${p.kode}"><button class="tombol" data-aksi="kirim">Kirim</button></div>
        <p class="salah" id="salah-${p.kode}">${esc(galat)}</p></form>`,
  };
  const JUDUL = { dana_kembali: 'Dana perlu dikembalikan', cek_transfer: 'Cek transfer', kirim: 'Kemas dan kirim' };

  // aksi -> [teks hasil, lakukan, urungkan]. Tanpa urungkan: status akhir.
  const ubah = Api.admin.ubahStatusPesanan;
  const AKSI = {
    lunas: [(p) => `Uang masuk, ${rupiah(p.total_bayar)}`, (kode) => ubah(kode, 'dibayar', { dari: 'menunggu_bayar' }), (kode) => ubah(kode, 'menunggu_bayar', { dari: 'dibayar' })],
    kirim: [(p) => `Dikirim, resi ${p.pengiriman.nomor_resi}`, (kode, isi) => ubah(kode, 'dikirim', { dari: 'dibayar', ...isi }), (kode) => ubah(kode, 'dibayar', { dari: 'dikirim' })],
    kembali: [(p) => `Dana kembali, ${rupiah(p.total_bayar)}`, (kode) => Api.admin.tandaiDanaKembali(kode), (kode) => Api.admin.tandaiDanaKembali(kode, false)],
    habis: [(p) => `Dibatalkan, ${rupiah(p.total_bayar)} perlu dikembalikan`, (kode, isi) => ubah(kode, 'dibatalkan', { dari: 'menunggu_bayar', dana_masuk: true, ...isi })],
  };
  // Urutannya: hasil, WA, Urungkan. Fokus pindah ke kartunya, jadi satu Tab ke WA dan dua Tab ke Urungkan.
  const kecil = (aksi, p) => `<b>${esc(AKSI[aksi][0](p))}</b><div class="sebaris">${aksi === 'kembali' ? '' : wa(p)}</div>
    ${AKSI[aksi][2] ? '<button type="button" class="tautan urung" data-aksi="urung">Urungkan</button>' : ''}`;

  const judul = (n) => n ? `${n} tugas` : 'Semua beres';

  halaman('admin', {
    suhu: 'netral',
    judul: 'Tugas',
    muat: Api.admin.ringkasan,
    tampil: (r) => `<div class="kepala-kerja tepi"><h1 id="jumlah-tugas">${judul(r.jumlah_tugas)}</h1>${Kelola.isianCari('cari-tugas', 'Cari total, kode, atau nama')}</div>
      <p class="beres tepi" ${r.jumlah_tugas ? 'hidden' : ''}>Tidak ada transfer yang perlu dicek dan tidak ada paket yang perlu dikirim.</p>
      ${Object.keys(kartu).filter((jenis) => r[jenis].length).map((jenis) => `<section class="kelompok tepi" data-jenis="${jenis}"><h2>${JUDUL[jenis]} <span class="jumlah">${r[jenis].length}</span></h2>
        ${r[jenis].map((p) => `<article class="tugas" tabindex="-1" aria-label="${JUDUL[jenis]}, ${p.kode}" data-kode="${p.kode}">${kartu[jenis](p)}</article>`).join('')}</section>`).join('')}
      <div class="antrean-baru tepi" hidden><p></p><button type="button" class="tautan" id="tampilkan">Tampilkan</button></div>
      <section class="hasil-cari tepi" aria-live="polite" hidden></section>
      ${r.perlu_dilihat.length ? `<section class="dilihat tepi"><h2>Perlu dilihat</h2><p>Bukan tugas. Stok ${BRAND.batas_stok_menipis} atau kurang.</p>
        <ul>${r.perlu_dilihat.slice(0, 5).map((v) => `<li><a href="#admin-stok"><span>${esc(v.nama_produk)}, ${esc(v.nama_warna.toLowerCase())}, ${esc(sebutUkuran(v.ukuran))}</span>${v.tersedia ? `<b>Sisa ${v.tersedia}</b>` : '<b class="awas">Habis</b>'}</a></li>`).join('')}
          <li><a href="#admin-stok"><b>Semua di Stok</b></a></li></ul></section>` : ''}
      ${Kelola.dialog}`,

    // Kartu yang sudah dikerjakan tetap di tempatnya dalam bentuk ringkas sampai halaman dibuka lagi (KT-ADR-02 sampai 13).
    pasang(akar, { sinyal }) {
      const dialog = $('dialog', akar);
      Kelola.catatWa(akar, sinyal);

      // Isi kartu diganti, tingginya ikut mengecil .18 detik
      const ganti = (el, html) => {
        const tadi = el.offsetHeight;
        el.innerHTML = html;
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) el.animate([{ height: tadi + 'px', overflow: 'clip' }, { height: el.offsetHeight + 'px', overflow: 'clip' }], { duration: 180, easing: 'ease-out' });
      };
      const hitung = () => {
        const sisa = (di) => $$('article:not([data-ringkas])', di).length, kini = (aksi) => $$(`[data-ringkas="${aksi}"]`, akar).length;
        $$('section[data-jenis]', akar).forEach((s) => { $('.jumlah', s).textContent = sisa(s); s.toggleAttribute('data-beres', !sisa(s)); });
        $('#jumlah-tugas', akar).textContent = judul(sisa(akar));
        $('.beres', akar).hidden = sisa(akar) > 0;
        // Yang baru dibayar pindah ke antrean kemas, tetapi baru terlihat setelah halaman digambar ulang
        const baru = [kini('lunas') && `${kini('lunas')} pesanan baru dibayar, siap dikemas`, kini('habis') && `${kini('habis')} dana perlu dikembalikan`].filter(Boolean);
        $('.antrean-baru', akar).hidden = !baru.length;
        $('.antrean-baru p', akar).textContent = baru.join(', ');
      };

      async function jalankan(el, aksi, isi) {
        const { kode } = el.dataset, gambar = kartu[el.closest('section').dataset.jenis];
        try {
          if (aksi === 'urung') {
            const resi = el.dataset.resi, p = await AKSI[el.dataset.ringkas][2](kode);
            delete el.dataset.ringkas;
            ganti(el, gambar(p, '', resi));
          } else {
            const p = await AKSI[aksi][1](kode, isi);
            if (dialog.open) dialog.close();
            el.dataset.ringkas = aksi;
            el.dataset.resi = isi?.nomor_resi || '';
            ganti(el, kecil(aksi, p));
          }
          hitung();
          if (!sinyal.aborted) el.focus({ preventScroll: true }); // ke kartunya, bukan ke tombolnya: Enter kedua tidak boleh langsung mengurungkan
        } catch (g) {
          if (g.kode === 'ISIAN_SALAH') return tandaiSalah(dialog.open ? $('form', dialog) : $('form', el), aksi === 'kirim' ? { nomor_resi: g.rincian.nomor_resi, [kode]: g.rincian.nomor_resi } : g.rincian);
          if (dialog.open) dialog.close();
          if (g.kode === 'STOK_KURANG') return ganti(el, gambar(await Api.admin.ambilPesanan(kode), g.message)); // stok_kurang terbaru
          kabar(g.message);
          if (g.kode === 'STATUS_DITOLAK' && !sinyal.aborted) await Router.muatUlang(); // kartu ini basi
        }
      }

      akar.addEventListener('click', (e) => {
        const tombol = e.target.closest('[data-aksi]'), el = tombol?.closest('article');
        if (e.target.closest('#tampilkan')) return Router.muatUlang();
        if (!el) return;
        const { aksi } = tombol.dataset, { kode } = el.dataset;
        if (aksi === 'salin') return salin($('.alamat', el).textContent, $('.alamat', el));
        sekali(kode, tombol, async () => {
          if (aksi !== 'habis') return jalankan(el, aksi, aksi === 'kirim' ? isian($('form', el)) : undefined);
          const p = await Api.admin.ambilPesanan(kode);
          dialog.dataset.untuk = kode;
          if (!sinyal.aborted) Kelola.bukaDialog(dialog, p, { butuh: 'alasan_batal', awal: 'Stok habis', isi: { dana_masuk: true } });
        });
      }, { signal: sinyal });
      $('form', dialog).addEventListener('kirim', () => {
        const kode = dialog.dataset.untuk;
        sekali(kode, $('.tombol', dialog), () => jalankan($(`article[data-kode="${kode}"]`, akar), 'habis', isian($('form', dialog))));
      }, { signal: sinyal });

      // Pencarian menyaring kartu di tempat. Pesanan di luar antrean (misal kedaluwarsa yang telanjur ditransfer) ikut ketemu.
      const kata = () => $('#cari-tugas', akar).value.trim(), hasil = $('.hasil-cari', akar);
      const cari = balasanTerakhir(sinyal, async () => kata() && (await Api.admin.daftarPesanan({ teks: kata() })).pesanan, (pesanan) => {
        const kena = pesanan && new Set(pesanan.map((p) => p.kode)), semua = $$('article', akar);
        semua.forEach((el) => { el.hidden = !!kena && !kena.has(el.dataset.kode); });
        $$('section[data-jenis]', akar).forEach((s) => { s.hidden = !$('article:not([hidden])', s); });
        $$('.dilihat, .beres', akar).forEach((el) => { el.classList.toggle('tersembunyi', !!kena); });
        hasil.hidden = !kena;
        if (!kena) return;
        const lain = pesanan.filter((p) => !semua.some((el) => el.dataset.kode === p.kode));
        hasil.innerHTML = lain.length ? `<h2>Di luar antrean</h2>${Kelola.tabelPesanan(lain.map(Kelola.barisPesanan).join(''))}` : pesanan.length ? '' : `<p>${esc(Kelola.tidakKetemu(kata()))}</p>`;
      });
      $('#cari-tugas', akar).addEventListener('input', cari, { signal: sinyal });
    },
  });
})();

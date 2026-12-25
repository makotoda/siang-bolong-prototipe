// #pesanan-<kode huruf kecil>: konfirmasi setelah memesan, lalu status sampai selesai
(() => {
  const tanggal = (iso) => waktu(iso).split(', ')[1]; // "26 Desember 2026"

  // Tombol salin dan teks yang disalin. Teksnya ditulis apa adanya (tanpa titik dan spasi) karena menjadi cadangan
  // yang dipilih bila peramban menolak menyalin: lihat salin() di bagian.js.
  const barisSalin = (label, teks, kelas = '') => `<p class="salin ${kelas}"><span id="salin-${label.replace(/\W/g, '-').toLowerCase()}">${esc(teks)}</span><button type="button" class="tautan" data-salin>${label}</button></p>`;

  // Cara bayar menurut pembayaran.metode (TS-05). Tumbuh: tambah va di sini.
  const CARA_BAYAR = {
    transfer_manual: { judul: 'Tinggal transfer', wa: 'tombol', isi: (p) => `
      <p class="alat">Total transfer</p><p class="total">${totalBayar(p)}</p>
      ${barisSalin('Salin total', p.total_bayar, 'redup-teks')}
      <p>Transfer persis sampai angka terakhir.${p.angka_unik ? ` Kode unik ${rupiah(p.angka_unik)} membantu kami mengenali transfer Anda.` : ''}</p>
      <div class="rekening">${penandaContoh('Rekening contoh, jangan transfer')}
        <p class="alat">${esc(p.pembayaran.tujuan.bank)}, a.n. ${esc(p.pembayaran.tujuan.atas_nama)}</p>
        ${barisSalin('Salin rekening', p.pembayaran.tujuan.nomor.replace(/\D/g, ''), 'angka')}</div>
      <p class="batas">Paling lambat ${waktu(p.pembayaran.batas_bayar_pada)}.</p>` },
    qris: { judul: 'Tinggal pindai', wa: 'tombol kedua', isi: (p) => `
      <div class="qris"><p class="kode-qris">Kode QRIS${BRAND.mode_contoh ? ' contoh, bukan pembayaran' : ''}</p>
        <div><p class="alat">Total</p><p class="total">${totalBayar(p)}</p>
          <p>Pindai kode ini dari aplikasi bank atau dompet digital. Pastikan nominalnya ${rupiah(p.total_bayar)}.</p>
          <p class="batas">Paling lambat ${waktu(p.pembayaran.batas_bayar_pada)}.</p>
          <p class="redup">Statusnya berubah sendiri setelah pembayaran masuk. Kalau belum, buka lagi halaman ini.</p></div></div>` },
  };

  const resi = (p) => p.pengiriman.nomor_resi ? `<div class="resi"><p class="alat">Nomor resi ${esc(p.pengiriman.nama_kurir)}</p>${barisSalin('Salin resi', p.pengiriman.nomor_resi, 'angka')}</div>` : '';

  // Judul dan isi tiap status. bayar: ruang pembayaran, hanya selama rekeningnya boleh tampil (KT-KON-08).
  function keadaanPesanan(p) {
    const b = p.pembayaran;
    if (masaTenggang(p)) return { judul: 'Batas bayar sudah lewat', isi: '<p>Kalau Anda sudah transfer, tidak perlu pesan ulang. Kami cek pada jam kerja.</p>' };
    return {
      menunggu_bayar: () => ({ judul: CARA_BAYAR[b.metode]?.judul || 'Menunggu pembayaran', bayar: CARA_BAYAR[b.metode]?.isi(p) }),
      dibayar: () => ({ judul: 'Pembayaran diterima', isi: `<p>Kami terima ${tanggal(b.dibayar_pada)}. Nomor resi menyusul lewat WA.</p>` }),
      dikirim: () => ({ judul: 'Sudah dikirim', isi: `<p>${esc(p.pengiriman.nama_kurir)}, perkiraan tiba ${esc(p.pengiriman.estimasi)}.</p>${resi(p)}` }),
      selesai: () => ({ judul: 'Pesanan selesai', isi: `<p>Terima kasih. Kalau ada yang tidak beres dengan barangnya, kabari kami lewat WA.</p>${resi(p)}` }),
      dibatalkan: () => ({ judul: 'Pesanan dibatalkan', isi: `<p>Alasan: ${esc(p.alasan_batal.replace(/\.$/, ''))}.</p>${b.dibayar_pada
        ? `<p>Dana ${rupiah(p.total_bayar)} ${b.dana_dikembalikan_pada ? `sudah kami kembalikan tanggal ${tanggal(b.dana_dikembalikan_pada)}` : 'sedang kami kembalikan'}.</p>` : ''}` }),
      kedaluwarsa: () => ({ judul: 'Pesanan kedaluwarsa', isi: '<p>Barangnya sudah kami lepas ke rak. Kalau telanjur transfer, uang Anda tidak hilang, kabari kami.</p>' }),
    }[p.status]();
  }

  // Selalu tampil bersama tombolnya: situs tidak bisa tahu WA terbuka atau tidak (ANALISIS 3.6)
  const nomorHtml = () => BRAND.nomor_wa ? barisSalin('Salin nomor WA', nomorToko()) : `<p class="redup">${nomorToko()}</p>`;
  const kirimWa = (p, label, kelas, sesudah = '') => `<section class="kirim-wa" aria-label="Kirim lewat WA">
    <div class="aksi">${waToko(label, pesanPembeli(p), kelas)}${sesudah}</div>
    <div class="wa-gagal"><p>WA tidak terbuka? Salin pesan ini lalu kirim ke WhatsApp kami.</p><button type="button" class="tautan" id="salin-wa">Salin pesan</button></div>${nomorHtml()}</section>`;

  const tanyaWa = (kode, label, kelas) => waToko(label, `Halo ${BRAND.nama_brand}, saya ingin bertanya tentang pesanan ${kode}.`, kelas);

  halaman('pesanan', {
    suhu: 'netral',
    param: true,
    judul: (d) => 'Pesanan' + (d.p ? ' ' + d.p.kode : ''),
    async muat(kode) {
      try { return { p: await Api.ambilPesanan(kode) }; } catch (g) {
        if (g.kode === 'TIDAK_DITEMUKAN') return { p: null }; // keterangan sendiri, bukan halaman 404 umum (KT-KON-09)
        throw g;
      }
    },
    tampil({ p }, kode) {
      if (!p) return keadaan({ judul: 'Pesanan tidak ditemukan di perangkat ini', isi: 'Buka dari HP atau peramban yang dipakai saat memesan, atau tanya kami dengan menyebut kodenya.',
        aksi: `${tanyaWa(kode.toUpperCase(), 'Tanya lewat WA')}<div class="nomor">${nomorHtml()}</div>` });
      const k = keadaanPesanan(p), lewat = p.status === 'kedaluwarsa', bisaKirim = p.status === 'menunggu_bayar' || lewat;
      return `<div class="pesanan">
        <div class="kepala-pesanan">${judulHalaman(k.judul)}<p class="alat redup">Pesanan ${p.kode}</p>${k.isi ? `<div class="kabar-status">${k.isi}</div>` : ''}</div>
        <div class="tindakan">
          ${k.bayar ? `<section class="bayar" data-suhu="malam" aria-label="Pembayaran">${k.bayar}</section>` : ''}
          ${bisaKirim ? kirimWa(p, lewat ? 'Sudah telanjur transfer' : 'Kirim pesanan lewat WA', k.bayar ? CARA_BAYAR[p.pembayaran.metode].wa : 'tombol',
            lewat ? '<button type="button" class="tombol kedua" id="pesan-lagi">Pesan lagi</button>' : '')
            : `<section class="kirim-wa" aria-label="Tanya lewat WA">${tanyaWa(p.kode, 'Tanya pesanan ini lewat WA', 'tombol kedua')}${nomorHtml()}</section>`}
        </div>
        <div class="isi-pesanan">
          <h2>Isi pesanan</h2>
          <ul class="daftar-barang">${p.item.map((i) => barisBarang({ foto: i.foto, nama: i.nama_produk, ket: `${i.nama_warna}, ${sebutUkuran(i.ukuran)}, ${i.jumlah} x ${rupiah(i.harga_satuan)}`,
            harga: `<b class="harga">${rupiah(i.jumlah * i.harga_satuan)}</b>` })).join('')}</ul>
          <dl><dt>Subtotal</dt><dd>${rupiah(p.subtotal)}</dd><dt>Ongkir ${esc(p.pengiriman.nama_kurir)}</dt><dd>${rupiah(p.ongkir)}</dd>
            ${p.angka_unik ? `<dt>Kode unik<small>Penanda transfer Anda</small></dt><dd>${rupiah(p.angka_unik)}</dd>` : ''}
            <dt class="besar">Total</dt><dd class="besar">${rupiah(p.total_bayar)}</dd></dl>
          <h2>Dikirim ke</h2>
          <p class="alamat">${esc(teksAlamat(p))}</p>
        </div>
        ${bisaKirim ? `<section class="pesan"><h2>Pesan untuk WA</h2><pre id="teks-wa">${esc(pesanPembeli(p))}</pre></section>` : ''}</div>`;
    },
    pasang(akar, { data: { p }, sinyal }) {
      akar.addEventListener('click', (e) => {
        const teks = e.target.closest('[data-salin]')?.previousElementSibling;
        if (teks) salin(teks.textContent, teks);
      }, { signal: sinyal });
      $('#salin-wa', akar)?.addEventListener('click', () => salin(pesanPembeli(p), $('#teks-wa', akar)), { signal: sinyal });
      $('#pesan-lagi', akar)?.addEventListener('click', async () => {
        try {
          const h = await Api.hitungKeranjang(p.item.map(({ varian_id, jumlah }) => ({ varian_id, jumlah })));
          if (sinyal.aborted) return;
          const ada = h.baris.filter((b) => b.jumlah), habis = h.baris.filter((b) => !b.jumlah).map((b) => b.nama_produk).join(', ');
          if (habis) kabar(ada.length ? `Tidak ikut karena habis: ${habis}.` : 'Semua barang di pesanan ini sudah habis.');
          if (!ada.length) return;
          ada.forEach((b) => Keranjang.tambah(b.varian_id, b.jumlah, b.tersedia));
          Router.pergi('keranjang');
        } catch (g) { kabar(g.message); }
      }, { signal: sinyal });
    },
  });
})();

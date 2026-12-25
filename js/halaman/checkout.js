// #checkout
(() => {
  const KE_KERANJANG = '<a class="tautan" href="#keranjang">Sesuaikan di keranjang</a>';
  const PETUNJUK = { nomor_wa: 'Kabar pembayaran dan nomor resi dikirim ke sini.' };

  const pilihanKurir = (h, provinsi) => h.kurir.length ? `<div class="pilih-baris" role="radiogroup" aria-labelledby="judul-kurir">${h.kurir.map((k) => `
      <label><input type="radio" name="kurir_id" value="${k.kurir_id}" ${k.kurir_id === h.kurir_id ? 'checked' : ''}><span>${esc(k.nama_kurir)}</span><span class="harga">${rupiah(k.ongkir)}</span><small>${esc(k.estimasi)}</small></label>`).join('')}</div>`
    : provinsi ? `<p>Belum ada kurir yang melayani provinsi ini. ${waToko('Tanya lewat WA', undefined, 'tautan')}</p>` : '<p class="redup">Pilih provinsi dulu</p>';

  // Subtotal di luar #total: angkanya tidak berubah selama ongkir dihitung ulang
  const rincian = (ongkir, total, nama = '') => `<dl><dt>Ongkir ${esc(nama)}</dt> <dd>${ongkir}</dd><dt class="besar">Total</dt> <dd class="besar">${total}</dd></dl>`;
  const total = (h) => h.total === null ? rincian('Pilih provinsi dulu', '<span class="tunggu">Menunggu ongkir</span>')
    : rincian(rupiah(h.ongkir), rupiah(h.total), h.kurir.find((k) => k.kurir_id === h.kurir_id).nama_kurir);

  // "Kemeja Loket (biru muda, M) baru saja habis." Barang yang tersisa sebagian menyebut sisanya.
  const sebutKurang = (baris) => baris.filter((b) => b.masalah).map((b) =>
    `${b.nama_produk}${b.nama_warna ? ` (${b.nama_warna.toLowerCase()}, ${sebutUkuran(b.ukuran)})` : ''} ${b.tersedia ? `tinggal ${b.tersedia}` : b.masalah === 'habis' ? 'baru saja habis' : 'tidak dijual lagi'}.`).join(' ');

  const barang = (h) => h.baris.map((b) => barisBarang({ foto: b.foto, nama: b.nama_produk, ket: `${b.nama_warna}, ${sebutUkuran(b.ukuran)}, ${b.jumlah} x ${rupiah(b.harga_satuan)}`,
    harga: `<b class="harga">${rupiah(b.jumlah_harga)}</b>` })).join('');
  const ringkasan = (h) => `<details class="ringkas"><summary><span class="ringkas-foto">${h.baris.slice(0, 3).map((b) => bingkai(b.foto && { ...b.foto, teks_alt: '' })).join('')}</span>
      <span>${h.jumlah_barang} barang, <b class="harga" data-isi="subtotal">${rupiah(h.subtotal)}</b></span><span class="buka"></span></summary>
    <ul class="daftar-barang">${barang(h)}</ul></details>`;

  // Satu cara bayar: cukup kalimatnya. Lebih dari satu: baris pilihan.
  const caraBayar = (daftar) => daftar.length === 1 ? `<input type="hidden" name="metode" value="${daftar[0].id}"><p>${esc(daftar[0].nama)}. ${daftar[0].id === 'transfer_manual'
      ? 'Nomor rekening dan total persisnya muncul setelah pesanan dibuat.' : 'Cara membayarnya muncul setelah pesanan dibuat.'}</p>`
    : `<div class="pilih-baris" role="radiogroup" aria-labelledby="judul-bayar">${daftar.map((m, i) => `<label><input type="radio" name="metode" value="${m.id}" ${i ? '' : 'checked'}><span>${esc(m.nama)}</span></label>`).join('')}</div>`;

  // Kunci yang sama selama isi pesanannya sama, juga setelah halaman dimuat ulang: percobaan kedua tidak membuat pesanan
  // kedua. Isian atau keranjang berubah, atau sudah lewat batas bayar: kunci baru, supaya server tidak mengembalikan
  // pesanan dengan alamat lama atau yang sudah kedaluwarsa.
  function kunciSekali(isi) {
    const untuk = JSON.stringify(isi), lama = Simpan.baca('kunci_checkout', null);
    if (lama?.untuk === untuk && Date.now() - lama.pada < BRAND.batas_bayar_jam * JAM) return lama.kunci;
    const kunci = acak(12);
    Simpan.tulis('kunci_checkout', { untuk, kunci, pada: Date.now() });
    return kunci;
  }

  halaman('checkout', {
    suhu: 'netral',
    judul: 'Checkout',
    async muat() {
      const draf = Simpan.baca('isian_checkout', {});
      const [h, provinsi] = await Promise.all([Api.hitungKeranjang(Keranjang.isi(), draf), Api.daftarProvinsi()]);
      // Ada barang yang jumlahnya turun atau habis: keranjang yang menyesuaikan dan menjelaskannya (KT-KRJ-06)
      return h.bisa_checkout && !h.baris.some((b) => b.masalah) ? { h, draf, provinsi } : Router.alih('keranjang');
    },
    tampil: ({ h, draf, provinsi }) => `<form class="checkout" novalidate>
      <div class="isian-checkout">
        ${judulHalaman('Checkout')}
        ${ringkasan(h)}
        <h2 id="judul-kirim">Dikirim ke siapa</h2>
        <div role="group" aria-labelledby="judul-kirim">${TAHAP.isian_penerima.map((f) => isianHtml({ petunjuk: PETUNJUK[f.nama], ...f }, draf[f.nama], provinsi)).join('')}</div>
        <fieldset><h2 id="judul-kurir">Kurir</h2>${penandaContoh('Tarif contoh')}
          <div id="pilihan-kurir">${pilihanKurir(h, draf.provinsi)}</div><p class="salah" id="salah-kurir_id"></p></fieldset>
        <fieldset><h2 id="judul-bayar">Bayar</h2>${caraBayar(TAHAP.metode_bayar)}<p class="salah" id="salah-metode"></p></fieldset>
      </div>
      <section class="bayar" data-suhu="malam" aria-label="Total">
        <dl><dt>Subtotal</dt> <dd data-isi="subtotal">${rupiah(h.subtotal)}</dd></dl>
        <div id="total" role="status" tabindex="-1">${total(h)}</div>
        <p role="alert" id="gagal"></p>
        <button class="tombol" data-sibuk="Membuat pesanan...">Buat pesanan</button>
        <p class="redup">Pesanan disimpan ${BRAND.batas_bayar_jam} jam. Belum ada uang yang keluar di langkah ini.</p>
      </section></form>`,
    pasang(akar, { data, sinyal }) {
      const form = $('form', akar), kurir = $('#pilihan-kurir', form), gagal = $('#gagal', form);
      // Yang dihitung dan dipesan adalah barang di layar ini, walaupun keranjang berubah di tab lain
      const item = data.h.baris.map(({ varian_id, jumlah }) => ({ varian_id, jumlah }));
      let hitungan = data.h; // total di layar sesuai isian sekarang; null = pesanan tidak bisa dikirim

      const simpanDraf = () => Simpan.tulis('isian_checkout', isian(form));
      const hitung = balasanTerakhir(sinyal, () => Api.hitungKeranjang(item, isian(form)), (h) => {
        if (!$('input', kurir)) kurir.innerHTML = pilihanKurir(h, isian(form).provinsi); // radio yang masih berlaku tidak digambar ulang, fokusnya tetap
        $('#total', form).innerHTML = total(h);
        $$('[data-isi=subtotal]', form).forEach((el) => { el.textContent = rupiah(h.subtotal); }); // harga bisa ikut berubah
        $('.ringkas ul', form).innerHTML = barang(h);
        hitungan = h;
        simpanDraf(); // kurir yang terpilih otomatis ikut tersimpan
        gagal.innerHTML = h.baris.some((b) => b.masalah) ? esc(sebutKurang(h.baris)) + ' ' + KE_KERANJANG : '';
      }, (g) => {
        if (!$('input', kurir)) kurir.innerHTML = '<p class="redup">Ongkir belum bisa dihitung.</p>';
        $('#total', form).innerHTML = `<p>${esc(g.message)}.</p><button type="button" class="tautan" id="hitung-lagi">Hitung ulang ongkir</button>`;
      });
      const mulaiHitung = () => {
        hitungan = null; // total lama langsung hilang, tidak menunggu balasan
        gagal.textContent = $('#salah-kurir_id', form).textContent = '';
        $('#total', form).innerHTML = rincian('Menghitung ongkir...', '<span class="tunggu">Menunggu ongkir</span>');
        hitung();
      };

      form.addEventListener('input', (e) => {
        simpanDraf();
        // Sedang diperbaiki: tandanya dilepas, diperiksa lagi saat dikirim
        if (e.target.getAttribute('aria-invalid')) { e.target.removeAttribute('aria-invalid'); $('#salah-' + e.target.name, form).textContent = ''; }
      }, { signal: sinyal });
      form.addEventListener('change', (e) => {
        if (e.target.name === 'provinsi') kurir.innerHTML = '<p class="redup">Menghitung ongkir...</p>';
        if (['provinsi', 'kurir_id'].includes(e.target.name)) mulaiHitung();
      }, { signal: sinyal });
      form.addEventListener('click', (e) => { if (e.target.closest('#hitung-lagi')) { mulaiHitung(); $('#total', form).focus(); } }, { signal: sinyal });

      form.addEventListener('kirim', () => {
        if (!hitungan) { gagal.textContent = 'Ongkir belum selesai dihitung. Tunggu sebentar, atau tekan "Hitung ulang ongkir".'; return; }
        sekali('checkout', $('button:not([type=button])', form), async () => {
          const { kurir_id, metode, ...penerima } = isian(form), isi = { item, penerima, kurir_id, metode };
          gagal.textContent = '';
          try {
            const p = await Api.buatPesanan({ ...isi, total: hitungan.total, kunci_sekali: kunciSekali(isi) });
            Simpan.tulis('kunci_checkout', null);
            // Yang ditambahkan di tab lain selagi memesan tetap di keranjang
            Keranjang.ganti(Keranjang.isi().map((i) => ({ ...i, jumlah: i.jumlah - (item.find((x) => x.varian_id === i.varian_id)?.jumlah || 0) })).filter((i) => i.jumlah > 0));
            const rute = 'pesanan-' + p.kode.toLowerCase();
            if (sinyal.aborted) kabar(`Pesanan ${p.kode} sudah dibuat`, [['Lihat pesanan', rute]]);
            else Router.alih(rute);
          } catch (g) {
            if (sinyal.aborted) return kabar('Pesanan belum dibuat. ' + g.message, [['Kembali ke checkout', 'checkout']]);
            if (g.kode === 'TOTAL_BERUBAH') { kabar(g.message, [], 12); return Router.muatUlang(); }
            if (g.kode === 'ISIAN_SALAH') {
              if (g.rincian?.provinsi) delete g.rincian.kurir_id; // kurir baru ada setelah provinsinya dipilih
              return tandaiSalah(form, g.rincian);
            }
            gagal.innerHTML = g.kode === 'STOK_KURANG' ? `Pesanan belum dibuat. ${esc(sebutKurang(g.rincian))} ${KE_KERANJANG}`
              : g.kode === 'GANGGUAN' ? 'Pesanan belum terkirim karena sambungan terputus. Isian Anda masih ada, coba lagi.' : esc(g.message) + '.';
          }
        });
      }, { signal: sinyal });
    },
  });
})();

// #admin-pesanan (daftar) dan #admin-pesanan-<kode huruf kecil> (detail)
(() => {
  const saring = { status: '', teks: '' };
  let catatan = null; // { kode, teks, resi }: keterangan yang bertahan satu kali gambar ulang

  // ---------- Daftar ----------

  const hasil = (pesanan) => pesanan.map(Kelola.barisPesanan).join('');
  const kosong = () => saring.teks.trim() ? Kelola.tidakKetemu(saring.teks.trim()) : saring.status ? `Tidak ada pesanan berstatus ${NAMA_STATUS[saring.status]}.` : 'Belum ada pesanan. Pesanan yang dibuat di toko langsung muncul di sini.';
  const semua = (jumlah) => Object.values(jumlah).reduce((a, b) => a + b, 0);

  const daftar = ({ pesanan, jumlah }) => `<form class="saringan" novalidate>
      <div class="kepala-kerja tepi"><h1>Pesanan</h1>${Kelola.isianCari('cari-pesanan', 'Cari total, kode, atau nama', saring.teks)}</div>
      <fieldset class="pilah tepi" id="saring-status"><legend class="hanya-pembaca">Status</legend>
        ${[['', 'Semua'], ...Object.entries(NAMA_STATUS)].map(([s, n]) => `<label><input type="radio" name="status" value="${s}" ${s === saring.status ? 'checked' : ''}><span>${n} <b data-jumlah-status="${s}">${s ? jumlah[s] : semua(jumlah)}</b></span></label>`).join('')}</fieldset></form>
    <div class="tepi isi-tabel">${Kelola.tabelPesanan(hasil(pesanan), 'hasil-pesanan')}<p class="kosong" role="status" ${pesanan.length ? 'hidden' : ''}>${esc(kosong())}</p></div>`;

  function pasangDaftar(akar, sinyal) {
    const form = $('form', akar);
    const cari = balasanTerakhir(sinyal, () => Api.admin.daftarPesanan(saring), ({ pesanan, jumlah }) => {
      $('#hasil-pesanan', akar).innerHTML = hasil(pesanan);
      $$('[data-jumlah-status]', akar).forEach((el) => { el.textContent = el.dataset.jumlahStatus ? jumlah[el.dataset.jumlahStatus] : semua(jumlah); });
      $('.tabel', akar).hidden = !pesanan.length;
      Object.assign($('.kosong', akar), { hidden: pesanan.length > 0, textContent: kosong() });
    });
    // Baris saringan bergeser di HP: yang terpilih selalu terlihat, tanpa menggeser halamannya
    const keTengah = () => { const di = $('.pilah', akar), l = $(':checked', di).parentElement; di.scrollLeft = l.offsetLeft - (di.clientWidth - l.offsetWidth) / 2; };
    keTengah();
    form.addEventListener('input', (e) => { Object.assign(saring, isian(form)); if (e.target.type === 'radio') keTengah(); cari(); }, { signal: sinyal });
  }

  // ---------- Detail ----------

  const oleh = { pembeli: 'pembeli', admin: 'admin', sistem: 'otomatis' };
  const keterangan = (p) => {
    const { pembayaran: b, pengiriman: k } = p;
    return {
      menunggu_bayar: masaTenggang(p) ? 'Batas bayarnya sudah lewat, stoknya masih kami tahan. Cek mutasi dulu.' : `${Kelola.sisaWaktu(p)}. Batas bayar ${Kelola.pendek(b.batas_bayar_pada)}.`,
      dibayar: `Uang masuk ${b.dibayar_pada && Kelola.pendek(b.dibayar_pada)}. Kemas barangnya, lalu isi resi.`,
      dikirim: `${k.nama_kurir}, dikirim ${k.dikirim_pada && Kelola.pendek(k.dikirim_pada)}. Selesai sendiri ${BRAND.hari_selesai_otomatis} hari setelah dikirim.`,
      selesai: 'Tidak ada yang perlu dikerjakan lagi.',
      kedaluwarsa: 'Stoknya sudah dilepas. Kalau transfernya ternyata masuk, tandai di sini.',
      dibatalkan: `Alasan: ${p.alasan_batal}.${danaPerluKembali(p) ? ` Dana ${rupiah(p.total_bayar)} belum dikembalikan.` : b.dana_dikembalikan_pada ? ` Dana dikembalikan ${Kelola.pendek(b.dana_dikembalikan_pada)}.` : ''}`,
    }[p.status];
  };

  // Tombol hanya dari aksiPesanan(), supaya tidak pernah menawarkan perpindahan terlarang (KT-ADP-01)
  const aksiHtml = (p) => {
    const daftar = aksiPesanan(p).map((a, i) => ({ ...a, kunci: i }));
    if (p.status === 'dikirim') daftar.splice(1, 0, { nama: 'Perbaiki resi', kunci: 'resi' });
    if (danaPerluKembali(p)) daftar.push({ nama: 'Sudah dikembalikan', kunci: 'kembali' });
    else if (p.pembayaran.dana_dikembalikan_pada) daftar.push({ nama: 'Urungkan pengembalian dana', kunci: 'belum-kembali', biasa: true });
    const tombol = (a, kelas) => `<button type="button" class="${kelas}" data-aksi="${a.kunci}">${a.nama}</button>`;
    const utama = daftar.filter((a, i) => !a.biasa && (i === 0 || a.isi?.dana_masuk)), lain = daftar.filter((a) => !utama.includes(a));
    return `${utama.map((a, i) => tombol(a, i ? 'tombol kedua' : 'tombol')).join('')}${lain.length ? `<div class="aksi-lain">${lain.map((a) => tombol(a, 'tautan')).join('')}</div>` : ''}`;
  };

  const baris = (label, nilai) => nilai ? `<div><dt>${label}</dt><dd>${nilai}</dd></div>` : '';
  const detail = (p) => {
    const { pembayaran: b, pengiriman: k } = p, pesan = pesanAdmin(p), pesanku = catatan?.kode === p.kode && catatan;
    return `<div class="detail tepi">
      <div class="detail-atas"><a class="tautan" href="#admin-pesanan">Semua pesanan</a>
        <div class="detail-judul"><h1>${p.kode}</h1>${statusPesanan(p)}</div>
        <p class="uang">${Kelola.total(p)}</p>
        <p>${esc(p.penerima.nama)}. ${esc(keterangan(p))}</p>
        ${pesanku ? `<p class="catatan ${pesanku.awas ? 'awas' : ''}" role="alert">${esc(pesanku.teks)}</p>` : ''}
        <div class="aksi">${aksiHtml(p)}</div></div>

      <section class="detail-pesan">${pesan ? `<h2>Pesan untuk pembeli</h2><pre id="pesan-wa">${esc(pesan)}</pre>
        <div class="sebaris">${Kelola.wa(p, 'Kirim lewat WA', 'tombol kedua')}<button type="button" class="tautan" data-salin="pesan-wa">Salin pesan</button></div>
        ${nomorPembeli(p) ? '' : '<p class="redup">Pesanan contoh: WhatsApp akan meminta memilih kontak.</p>'}` : ''}</section>

      <section class="detail-barang"><h2>Barang</h2>
        <ul class="daftar-barang">${p.item.map((i) => barisBarang({ foto: i.foto, nama: i.nama_produk, ket: `${i.nama_warna}, ${sebutUkuran(i.ukuran)}, ${i.jumlah} x ${rupiah(i.harga_satuan)}`, harga: `<span class="harga">${rupiah(i.jumlah * i.harga_satuan)}</span>` })).join('')}</ul>
        <dl class="rincian">${baris('Subtotal', rupiah(p.subtotal))}${baris(`Ongkir ${esc(k.nama_kurir)}`, rupiah(p.ongkir))}${baris('Kode unik', p.angka_unik && rupiah(p.angka_unik))}${baris('Total', `<b>${rupiah(p.total_bayar)}</b>`)}</dl></section>

      <section class="detail-kirim"><h2>Dikirim ke</h2><pre id="alamat-kirim">${esc(teksAlamat(p))}</pre>
        <button type="button" class="tautan" data-salin="alamat-kirim">Salin alamat</button>
        <dl class="rincian">${baris('Kurir', esc(k.nama_kurir))}${baris('Perkiraan', esc(k.estimasi))}${baris('Berat', `${k.berat_gram.toLocaleString('id-ID')} gram`)}${baris('Resi', k.nomor_resi && `<b id="nomor-resi">${esc(k.nomor_resi)}</b>`)}</dl>
        ${k.nomor_resi ? '<button type="button" class="tautan" data-salin="nomor-resi">Salin resi</button>' : ''}</section>

      <section class="detail-bayar"><h2>Pembayaran</h2>
        <dl class="rincian">${baris('Cara bayar', esc(TAHAP.metode_bayar.find((m) => m.id === b.metode)?.nama || b.metode.toUpperCase()))}
          ${baris('Ke rekening', b.tujuan.nomor && `${esc(b.tujuan.bank)} ${esc(b.tujuan.nomor)}`)}${baris('Batas bayar', Kelola.pendek(b.batas_bayar_pada))}
          ${baris('Uang masuk', b.dibayar_pada ? Kelola.pendek(b.dibayar_pada) : 'Belum')}${baris('Dana kembali', b.dana_dikembalikan_pada && Kelola.pendek(b.dana_dikembalikan_pada))}</dl></section>

      <section class="detail-riwayat"><h2>Riwayat</h2>
        <ol>${[...p.riwayat_status].reverse().map((r) => `<li><b>${NAMA_STATUS[r.status]}</b> <span>${Kelola.pendek(r.pada)}, ${oleh[r.oleh] || esc(r.oleh)}</span>${r.resi_lama ? `<span class="redup">Pengiriman diurungkan, resi lama ${esc(r.resi_lama)}</span>` : ''}${r.wa_dibuka_pada ? `<span class="redup">${Kelola.waDibuka(r.wa_dibuka_pada)}</span>` : ''}</li>`).join('')}</ol></section>
    </div>${Kelola.dialog}`;
  };

  // Semua ketukan lewat sekali(kode, ...), termasuk yang hanya membuka dialog: ketuk ganda tidak boleh
  // mengenai tombol di dialog atau tombol status berikutnya.
  function pasangDetail(akar, p, kode, sinyal) {
    const dialog = $('dialog', akar), form = $('form', dialog);
    const resiTadi = catatan?.kode === p.kode ? catatan.resi : '';
    catatan = null;
    let aksi;
    const KHUSUS = {
      resi: { nama: 'Perbaiki resi', butuh: 'nomor_resi', awal: p.pengiriman.nomor_resi, lakukan: (isi) => Api.admin.ubahResi(kode, isi.nomor_resi) },
      kembali: { lakukan: () => Api.admin.tandaiDanaKembali(kode) },
      'belum-kembali': { lakukan: () => Api.admin.tandaiDanaKembali(kode, false) },
    };
    const jalankan = async () => {
      try {
        if (aksi.lakukan) await aksi.lakukan(isian(form));
        else await Api.admin.ubahStatusPesanan(kode, aksi.ke, { ...aksi.isi, ...isian(form) });
        // Resinya sudah lepas dari pesanan dan hanya diingat di sini: salah tekan cukup diperbaiki dengan Kirim, Simpan
        if (aksi.isi?.dari === 'dikirim' && aksi.ke === 'dibayar') catatan = { kode: p.kode, resi: p.pengiriman.nomor_resi, teks: `Pengiriman diurungkan. Pesanan kembali ke antrean kemas. Resi ${p.pengiriman.nomor_resi} masih terisi di "Kirim" sampai halaman ini ditinggalkan.` };
      } catch (g) {
        if (g.kode === 'ISIAN_SALAH') return tandaiSalah(form, g.rincian);
        if (g.kode === 'STOK_KURANG') catatan = { kode: p.kode, awas: true, teks: `Belum ditandai. ${g.message}. Tambah stoknya dulu, atau kembalikan uangnya.` };
        else kabar(g.message);
        if (!['STATUS_DITOLAK', 'STOK_KURANG'].includes(g.kode)) return dialog.close();
      }
      if (!sinyal.aborted) await Router.muatUlang(); // status atau stok berubah sejak layar digambar: tampilkan yang terbaru
    };
    Kelola.catatWa(akar, sinyal);
    akar.addEventListener('click', (e) => {
      const teks = e.target.closest('[data-salin]')?.dataset.salin, tombol = e.target.closest('[data-aksi]');
      if (teks) salin($('#' + teks, akar).textContent, $('#' + teks, akar));
      if (tombol) sekali(kode, tombol, () => {
        aksi = KHUSUS[tombol.dataset.aksi] || aksiPesanan(p)[tombol.dataset.aksi];
        if (aksi.butuh) return Kelola.bukaDialog(dialog, p, { ...aksi, awal: aksi.awal || (aksi.butuh === 'nomor_resi' ? resiTadi : '') });
        $('input', form).name = '';
        return jalankan();
      });
    }, { signal: sinyal });
    form.addEventListener('kirim', () => sekali(kode, $('button', form), jalankan), { signal: sinyal });
  }

  halaman('admin-pesanan', {
    suhu: 'netral',
    param: true,
    judul: (d) => d.kode || 'Pesanan',
    muat: (kode) => kode ? Api.admin.ambilPesanan(kode) : Api.admin.daftarPesanan(saring),
    tampil: (d, kode) => kode ? detail(d) : daftar(d),
    pasang: (akar, { data, param: kode, sinyal }) => kode ? pasangDetail(akar, data, kode, sinyal) : pasangDaftar(akar, sinyal),
  });
})();

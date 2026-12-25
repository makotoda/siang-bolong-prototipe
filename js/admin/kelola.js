// Dipakai semua halaman admin: tanggal, WA, baris tabel pesanan, dialog satu isian. Dimuat sebelum berkas admin lain.
const Kelola = (() => {
  const timeZone = BRAND.zona_waktu;
  const tanggal = (iso) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone });
  const jam = (iso) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone });
  const pendek = (iso) => `${tanggal(iso)}, ${jam(iso)}`; // "24 Des, 08.31"
  const panggilan = (p) => p.penerima.nama.trim().split(/\s+/)[0];

  // "WA dibuka 14.33", bukan "terkirim": situs tidak tahu pesannya jadi dikirim atau tidak (KT-ADP-06)
  const waDibuka = (iso) => iso ? `WA dibuka ${tanggal(iso) === tanggal(Date.now()) ? jam(iso) : pendek(iso)}` : '';
  const wa = (p, label = `Kabari ${panggilan(p)} lewat WA`, kelas = 'tautan') => pesanAdmin(p)
    ? `${waPembeli(p, label, kelas)}<span class="redup wa-dibuka">${waDibuka(p.riwayat_status.at(-1).wa_dibuka_pada)}</span>` : '';

  const total = (p) => p.status === 'menunggu_bayar' ? totalBayar(p) : rupiah(p.total_bayar); // marka = perlu dikerjakan sekarang

  function sisaWaktu(p) {
    if (masaTenggang(p)) return 'Lewat batas, cek mutasi';
    const menit = Math.max(1, Math.ceil((Date.parse(p.pembayaran.batas_bayar_pada) - Date.now()) / 60e3));
    return menit < 60 ? `Sisa ${menit} menit` : `Sisa ${Math.floor(menit / 60)} jam`;
  }

  // Satu <tr> pesanan. Seluruh barisnya bisa ditekan lewat satu tautan di kodenya.
  const barisPesanan = (p) => `<tr><td class="kode"><a href="#admin-pesanan-${p.kode.toLowerCase()}">${p.kode}</a></td>
    <td class="nama">${esc(p.penerima.nama)}</td>
    <td class="barang">${esc(p.item[0].nama_produk)}, ${esc(sebutUkuran(p.item[0].ukuran))}${p.item.length > 1 ? ` + ${p.item.length - 1} lagi` : ''}</td>
    <td class="kota">${esc(p.penerima.kota)}</td><td class="pada">${tanggal(p.dibuat_pada)}<span class="jam">, ${jam(p.dibuat_pada)}</span></td>
    <td class="keadaan-pesanan">${statusPesanan(p)}</td><td class="angka">${total(p)}</td></tr>`;
  const tabelPesanan = (isi, id = '') => `<table class="tabel tabel-pesanan"><thead><tr>${['Kode', 'Nama', 'Barang', 'Kota', 'Dipesan', 'Status', 'Total'].map((k) => `<th scope="col">${k}</th>`).join('')}</tr></thead>
    <tbody ${id && `id="${id}"`}>${isi}</tbody></table>`;

  // Satu dialog untuk semua aksi yang butuh satu isian (aksi.butuh). Tombol kirimnya <button> pertama di dalam dialog.
  const dialog = `<dialog class="dialog" id="dialog-aksi" aria-labelledby="judul-aksi"><form novalidate>
    <h2 class="judul-3" id="judul-aksi"></h2><p class="keterangan"></p>
    <div class="isian"><label for="isi-aksi"></label><input id="isi-aksi" autocomplete="off"><p class="salah"></p></div>
    <div class="dialog-aksi"><button class="tombol"></button><button type="button" class="tautan" data-tutup>Tidak jadi</button></div></form></dialog>`;

  function bukaDialog(el, p, a) {
    const resi = a.butuh === 'nomor_resi', tulis = (pilih, teks) => { $(pilih, el).textContent = teks; };
    tulis('h2', resi ? `${a.nama} ${p.kode}` : `Batalkan pesanan ${p.kode}?`);
    tulis('.keterangan', resi ? `${p.pengiriman.nama_kurir}, ke ${p.penerima.nama} di ${p.penerima.kota}.`
      : a.isi.dana_masuk ? `Uangnya sudah masuk, jadi ${rupiah(p.total_bayar)} akan tampil di tugas "Dana perlu dikembalikan".`
        : p.status === 'dibayar' ? `Stoknya kembali, dan ${rupiah(p.total_bayar)} akan tampil di tugas "Dana perlu dikembalikan".`
          : 'Barang yang ditahan untuk pesanan ini kembali bisa dijual.');
    tulis('label', resi ? 'Nomor resi' : 'Alasan, akan dibaca pembeli');
    tulis('.tombol', resi ? 'Simpan' : 'Batalkan pesanan');
    const masukan = $('input', el);
    masukan.name = a.butuh;
    masukan.value = a.awal || '';
    $('.salah', el).id = 'salah-' + a.butuh;
    tandaiSalah($('form', el), {}); // sisa pesan salah dari percobaan sebelumnya
    el.showModal();
  }

  // Tulisan "WA dibuka" langsung muncul; pencatatannya di mulai.js
  const catatWa = (akar, sinyal) => akar.addEventListener('click', (e) => {
    const di = e.target.closest('[data-wa]')?.parentElement.querySelector('.wa-dibuka');
    if (di) di.textContent = waDibuka(new Date().toISOString());
  }, { signal: sinyal });

  const tidakKetemu = (teks) => `Tidak ada pesanan dengan "${teks}". Cek lagi angkanya, atau cari dengan nama.`;
  const isianCari = (id, label, nilai = '') => `<input class="cari" type="search" name="teks" id="${id}" aria-label="${label}" placeholder="${label}" value="${esc(nilai)}" autocomplete="off" enterkeyhint="search">`;

  return { tanggal, pendek, wa, waDibuka, total, sisaWaktu, barisPesanan, tabelPesanan, dialog, bukaDialog, catatWa, tidakKetemu, isianCari };
})();

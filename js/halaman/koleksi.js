// #koleksi (semua), #koleksi-<slug> (rak), dan #kategori-<slug>: satu tampilan.
(() => {
  // Saringan ikut entri riwayat (history.state), bukan alamat: tombol Kembali memulihkannya, juga setelah halaman
  // dimuat ulang (KT-KOL-08), sedangkan tautan baru ke halaman yang sama selalu mulai tanpa saringan.
  const KOSONG = { ukuran: [], kategori: [], warna: [], tersedia: false };
  const saring = { ...KOSONG, urut: '' };

  // Contoh warna untuk keluarga warna. Hanya petunjuk di kotak saringan, bukan warna barangnya.
  const HEX = { hitam: '#1D2425', putih: '#FFFFFF', abu: '#9DA1A8', krem: '#DDD3BC', cokelat: '#6B4F35', merah: '#9A4632', kuning: '#E0B13A', hijau: '#4C6B50', biru: '#5D7E9E', ungu: '#6F587C' };
  const adaSaring = () => saring.tersedia || ['ukuran', 'kategori', 'warna'].some((j) => saring[j].length);

  const kelompok = (jenis, judul, daftar, opsi) => daftar.length < 2 ? '' : `<fieldset class="kelompok-pilihan"><legend>${judul}</legend>
    ${kotakPilihan(jenis, daftar.map((p) => ({ nilai: p.nilai, teks: jenis === 'ukuran' ? sebutUkuran(p.nama, true) : p.nama, id: `saring-${jenis}-${p.nilai}`,
      terpilih: saring[jenis].includes(p.nilai), hex: jenis === 'warna' ? HEX[p.nilai] : null })), { jenis: 'checkbox', ...opsi })}</fieldset>`;

  // Ukuran lebih dulu: ukuran yang habis itulah alasan pembeli batal.
  const formulir = ({ pilihan }) => `<form id="form-saring">
    ${kelompok('ukuran', 'Ukuran', pilihan.ukuran, { kelas: 'ukuran', kolom: Math.min(5, Math.max(1, pilihan.ukuran.filter((u) => u.nilai !== 'All size').length)) })}
    ${kelompok('kategori', 'Kategori', pilihan.kategori, { kolom: 1 })}
    ${kelompok('warna', 'Warna', pilihan.warna, { kolom: 2 })}
    <label class="centang"><input type="checkbox" id="saring-tersedia" name="tersedia" ${saring.tersedia ? 'checked' : ''}> Hanya yang ada stoknya</label></form>`;

  // Rak memakai urutan pilihan pengelola, selain itu terbaru. Keduanya bawaan Api saat `urut` kosong.
  const urutan = (k) => [...(k?.jenis === 'koleksi' ? [['', 'Urutan di rak'], ['terbaru', 'Terbaru']] : [['', 'Terbaru']]), ['harga_rendah', 'Harga terendah'], ['harga_tinggi', 'Harga tertinggi']]
    .map(([n, t]) => `<option value="${n}" ${saring.urut === n ? 'selected' : ''}>${t}</option>`).join('');

  // Bagian yang berubah setiap saringan berubah. Formulirnya tidak digambar ulang, jadi fokus dan laci yang terbuka tetap.
  const jumlahAktif = () => { const n = ['ukuran', 'kategori', 'warna'].reduce((t, j) => t + saring[j].length, +saring.tersedia); return n ? ` (${n})` : ''; };
  const aktif = ({ pilihan }) => {
    const satu = (jenis, nilai, teks) => `<button type="button" data-lepas="${jenis}" data-nilai="${esc(nilai)}">${esc(teks)}, hapus</button>`;
    const daftar = [...['ukuran', 'kategori', 'warna'].flatMap((j) => pilihan[j].filter((p) => saring[j].includes(p.nilai)).map((p) => satu(j, p.nilai, j === 'ukuran' ? sebutUkuran(p.nama, true) : p.nama))),
      ...(saring.tersedia ? [satu('tersedia', '', 'Ada stoknya')] : [])];
    return daftar.join('') + (daftar.length > 1 ? '<button type="button" class="tautan" data-lepas="semua">Hapus semua</button>' : '');
  };
  const sel = (k) => `<li class="sel-kata" data-suhu="teduh"><p>${esc(k.isi)}</p><a class="tautan" href="${esc(k.tautan_tujuan)}">${esc(k.tautan_teks)}</a></li>`;
  const hasil = (d) => {
    if (!d.jumlah) return `<div class="tanpa-hasil"><h2 class="judul judul-2">${adaSaring() ? 'Tidak ada yang cocok' : 'Raknya masih kosong'}</h2>
      ${adaSaring() ? '<p>Coba lepas satu saringan. Biasanya warnanya yang terlalu pilih-pilih.</p><button type="button" class="tombol" id="hapus-filter" data-lepas="semua">Hapus semua filter</button>'
    : '<p>Barangnya belum datang.</p><a class="tombol" href="#koleksi">Lihat semua baju</a>'}</div>`;
    const kisi = d.produk.map((p, i) => `<li>${kartuProduk(p, { segera: i < 2 })}</li>`);
    // Sel kata hanya di #koleksi tanpa saringan. Bukan barang, jadi tidak ikut dihitung.
    if (!d.kelompok && !adaSaring() && d.sel && kisi.length > 6) kisi.splice(6, 0, sel(d.sel));
    // Petak besar baru dipakai bila barangnya cukup untuk mengisi sela di sekitarnya
    return `<ul class="kisi ${d.jumlah >= 8 ? 'ramai' : ''}">${kisi.join('')}</ul>`;
  };

  const judulKelompok = (d) => d.kelompok?.nama || d.pembuka?.judul || 'Koleksi';
  const minta = (jenis, slug) => Api.daftarProduk({ ...saring, dari: slug ? { jenis, slug } : null });

  for (const jenis of ['koleksi', 'kategori']) halaman(jenis, {
    param: true,
    judul: judulKelompok,
    suhu: (d) => d.kelompok?.suhu,
    async muat(slug) {
      Object.assign(saring, KOSONG, { urut: '' }, history.state?.saring);
      const [d, konten, { koleksi }] = await Promise.all([minta(jenis, slug), Api.ambilKonten('koleksi'), Api.daftarKelompok()]);
      const isi = (kunci) => konten.find((k) => k.kunci === kunci);
      return { ...d, pembuka: isi('koleksi-pembuka'), sel: isi('koleksi-sel'), rak: koleksi.filter((k) => k.suhu) };
    },
    tampil(d) {
      const judul = judulKelompok(d), kalimat = d.kelompok ? d.kelompok.deskripsi : d.pembuka?.isi;
      const pendek = d.kelompok?.suhu === 'teduh' && judul.length < 10; // muat sebaris dengan ukuran raksasa
      return `<div class="koleksi-kepala tepi">${judulHalaman(judul, pendek ? 'judul-rak' : '')}${kalimat ? `<p class="teks-besar">${esc(kalimat)}</p>` : ''}</div>
        ${jenis === 'koleksi' && d.rak.length ? `<nav class="rak-tab tepi" aria-label="Rak"><a href="#koleksi">Semua</a>${d.rak.map((k) => `<a href="#koleksi-${k.slug}" data-lebar="${esc(k.suhu)}">${esc(k.nama)}</a>`).join('')}</nav>` : ''}
        <div class="koleksi-isi tepi">
          <div class="saring-kolom"><h2 class="alat">Saring</h2></div>
          <div class="koleksi-hasil">
            <div class="saring-baris">
              <button type="button" class="tautan" id="buka-saring" data-buka="laci-saring" aria-haspopup="dialog"><span>Saring<span data-isi="aktif">${jumlahAktif()}</span></span></button>
              <p role="status" id="jumlah-barang" tabindex="-1">${d.jumlah} barang</p>
              <select name="urut" id="saring-urut" aria-label="Urutkan">${urutan(d.kelompok)}</select>
            </div>
            <div class="saring-aktif">${aktif(d)}</div>
            <div data-isi="hasil">${hasil(d)}</div>
          </div>
        </div>
        ${dialogHtml('laci-saring', 'Saring', formulir(d), { kelas: 'laci', kaki: `<button type="button" class="tombol" data-tutup data-isi="lihat">Lihat ${d.jumlah} barang</button><button type="button" class="tautan" data-lepas="semua">Hapus semua</button>` })}`;
    },
    pasang(akar, { data, param: slug, sinyal }) {
      const form = $('#form-saring', akar), laci = $('#laci-saring', akar), isi = (nama) => $(`[data-isi="${nama}"]`, akar);

      // Satu formulir, dua tempat: kolom kiri di desktop, laci di HP
      const lebar = matchMedia('(min-width: 60rem)');
      const taruh = () => {
        if (lebar.matches && laci.open) laci.close();
        (lebar.matches ? $('.saring-kolom', akar) : $('.dialog-isi', laci)).append(form);
      };
      taruh();
      lebar.addEventListener('change', taruh, { signal: sinyal });

      const perbarui = balasanTerakhir(sinyal, () => minta(jenis, slug), (d) => {
        Object.assign(data, d);
        isi('hasil').innerHTML = hasil(data);
        isi('aktif').textContent = jumlahAktif();
        isi('lihat').textContent = `Lihat ${data.jumlah} barang`;
        $('.saring-aktif', akar).innerHTML = aktif(data);
        $('#jumlah-barang', akar).textContent = `${data.jumlah} barang`;
        const wadah = $('.koleksi-hasil', akar);
        if (wadah.getBoundingClientRect().top < 0) wadah.scrollIntoView(); // hasil baru dibaca dari awal
      });

      akar.addEventListener('change', () => {
        const f = new FormData(form);
        for (const j of ['ukuran', 'kategori', 'warna']) saring[j] = f.getAll(j);
        saring.tersedia = f.has('tersedia');
        saring.urut = $('#saring-urut', akar).value;
        history.replaceState({ ...history.state, saring: { ...saring } }, '');
        perbarui();
      }, { signal: sinyal });

      akar.addEventListener('click', (e) => {
        const tombol = e.target.closest('[data-lepas]');
        if (!tombol) return;
        const { lepas, nilai } = tombol.dataset;
        $$('input', form).filter((i) => lepas === 'semua' || (i.name === lepas && (!nilai || i.value === nilai))).forEach((i) => { i.checked = false; });
        if (!laci.open) $('#jumlah-barang', akar).focus({ preventScroll: true }); // tombolnya sebentar lagi hilang
        form.dispatchEvent(new Event('change', { bubbles: true }));
      }, { signal: sinyal });

      // Tautan ke alamat yang sedang dibuka ("Semua", tab rak, "Koleksi" di kepala dan menu) tidak memicu hashchange.
      // Perlakukan seperti kunjungan baru: tanpa saringan, dari atas.
      document.addEventListener('click', (e) => {
        if (e.target.closest('a')?.getAttribute('href') !== location.hash || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault(); // bawaannya mengosongkan history.state sesudah halaman digambar
        history.replaceState(null, '');
        Router.cobaLagi();
      }, { signal: sinyal });
    },
  });
})();

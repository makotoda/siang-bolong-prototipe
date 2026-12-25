// #admin-produk (daftar), #admin-produk-baru, #admin-produk-<id>
(() => {
  let salinan = null; // id produk yang sedang disalin; dipakai sekali oleh #admin-produk-baru

  // ---------- Daftar ----------

  const daftar = (semua) => `<div class="kepala-kerja tepi"><h1>Produk</h1><a class="tombol" href="#admin-produk-baru">Tambah produk</a></div>
    <div class="tepi isi-tabel"><table class="tabel tabel-produk"><thead><tr>${['Foto', 'Nama', 'Kategori', 'Warna', 'Harga', 'Bisa dijual', 'Salin', 'Tayang'].map((k) => `<th scope="col">${k}</th>`).join('')}</tr></thead>
      <tbody>${semua.map((p) => `<tr class="${p.tayang ? '' : 'mati'}"><td class="foto">${bingkai(p.foto[0] && { ...p.foto[0], teks_alt: '' })}</td>
        <td class="nama"><a href="#admin-produk-${p.id}">${esc(p.nama)}</a></td><td class="kategori">${esc(p.kategori.nama)}</td><td class="warna">${esc(namaWarna(p.warna))}</td>
        <td class="angka harga-baris">${rupiah(p.harga)}</td><td class="angka stok-baris">${p.habis ? '<b class="awas">Habis</b>' : `${p.tersedia}<span class="satuan"> bisa dijual</span>`}</td>
        <td class="salin"><button type="button" class="tautan" data-salin-produk="${p.id}" aria-label="Salin ${esc(p.nama)} jadi barang baru">Salin</button></td>
        <td class="tayang"><label class="sakelar"><input type="checkbox" role="switch" id="tayang-${p.id}" data-tayang="${p.id}" aria-label="${esc(p.nama)} tayang" ${p.tayang ? 'checked' : ''}><i></i><span>Tayang</span></label></td></tr>`).join('')}</tbody></table>
      ${semua.length ? '' : '<p class="kosong">Belum ada produk. Yang pertama cukup foto, nama, harga, kategori, warna, dan stok.</p>'}</div>`;

  const salinProduk = (id) => { salinan = id; Router.pergi('admin-produk-baru'); };

  function pasangDaftar(akar, sinyal) {
    salinan = null;
    akar.addEventListener('change', (e) => {
      const el = e.target;
      sekali('tayang-' + el.dataset.tayang, el, async () => {
        try { await Api.admin.simpanProduk({ id: el.dataset.tayang, tayang: el.checked }); } catch (g) { el.checked = !el.checked; kabar(g.message); }
        el.closest('tr').classList.toggle('mati', !el.checked);
      });
    }, { signal: sinyal });
    akar.addEventListener('click', (e) => {
      const id = e.target.closest('[data-salin-produk]')?.dataset.salinProduk;
      if (id) salinProduk(id);
    }, { signal: sinyal });
  }

  // ---------- Formulir ----------

  // Warna awal untuk "Warna baru": cukup pilih kelompoknya, kotak warnanya ikut
  const HEX = { hitam: '#1b1c1e', putih: '#f1f2ef', abu: '#9da1a3', krem: '#ded6c2', cokelat: '#5a4532', merah: '#9c3f33', kuning: '#d9ab35', hijau: '#5f7358', biru: '#46607c', ungu: '#6a5474' };
  const BARU = '+baru';
  const urutUkuran = (u) => [...new Set(u)].sort((a, b) => BRAND.urutan_ukuran.indexOf(a) - BRAND.urutan_ukuran.indexOf(b));

  const formulir = ({ p, sumber, pilihan }) => {
    const d = p || sumber || {}, k = pilihan.kategori.find((x) => x.id === d.kategori_id);
    const koleksi = d.koleksi_ids || [];
    const tambahan = `
      ${pilihan.koleksi.length ? `<fieldset class="rak"><legend class="alat">Rak</legend>${pilihan.koleksi.map((x) => `<label class="centang"><input type="checkbox" data-koleksi="${x.id}" ${koleksi.includes(x.id) ? 'checked' : ''}> ${esc(x.nama)}</label>`).join('')}</fieldset>` : ''}
      ${isianHtml({ nama: 'deskripsi', label: 'Deskripsi', jenis: 'panjang' }, d.deskripsi)}
      ${isianHtml({ nama: 'bahan', label: 'Bahan', petunjuk: 'Contoh: Linen 55%, katun 45%' }, d.bahan)}
      ${isianHtml({ nama: 'perawatan', label: 'Perawatan', jenis: 'panjang', petunjuk: 'Terisi dari kategori, boleh diubah' }, d.perawatan ?? k?.perawatan_bawaan)}
      ${isianHtml({ nama: 'info_model', label: 'Info model', petunjuk: 'Contoh: Tinggi 172 cm, memakai M' }, p?.info_model)}
      ${isianHtml({ nama: 'berat_gram', label: 'Berat, gram', petunjuk: 'Untuk ongkir, sudah dengan kemasan', atribut: 'inputmode="numeric" autocomplete="off"' }, d.berat_gram)}
      ${isianHtml({ nama: 'panduan_ukuran_id', label: 'Tabel ukuran', jenis: 'pilihan' }, d.panduan_ukuran_id ?? k?.panduan_ukuran_id, pilihan.panduan_ukuran.map((x) => [x.id, x.nama]))}
      <label class="centang"><input type="checkbox" name="unggulan" ${d.unggulan ? 'checked' : ''}> Unggulan, tampil di beranda</label>
      <label class="centang"><input type="checkbox" name="tayang" ${p && !p.tayang ? '' : 'checked'}> Tayang di toko</label>`;
    return `<div class="tepi formulir"><div class="formulir-atas"><a class="tautan" href="#admin-produk">Semua produk</a>${p ? '<button type="button" class="tautan" id="salin-produk">Salin jadi barang baru</button>' : ''}</div>
      <h1>${p ? esc(p.nama) : 'Tambah produk'}</h1>
      ${sumber ? `<p class="catatan">Disalin dari ${esc(sumber.nama)}. Tinggal foto, nama, dan stoknya.</p>` : ''}
      <form novalidate class="form-produk">
        <div class="isian isian-foto"><p class="alat" id="label-foto">Foto</p><p class="petunjuk">Yang pertama jadi foto utama</p>
          <div class="deret-foto"><label class="pilih-foto"><input type="file" name="foto" accept="image/*" multiple aria-labelledby="label-foto"><span>Pilih foto</span></label>
            <ul id="deret-foto"></ul></div>
          <p class="salah" id="salah-foto" role="alert"></p></div>
        <div class="form-kanan">
          ${isianHtml({ nama: 'nama', label: 'Nama', atribut: 'autocomplete="off" maxlength="60"' }, p?.nama)}
          ${isianHtml({ nama: 'harga', label: 'Harga', atribut: 'inputmode="numeric" autocomplete="off" placeholder="Rp"' }, d.harga && rupiah(d.harga))}
          ${isianHtml({ nama: 'kategori_id', label: 'Kategori', jenis: 'pilihan' }, d.kategori_id, pilihan.kategori.map((x) => [x.id, x.nama]))}
          <div id="varian"></div>
          <p class="salah" id="salah-varian" role="alert"></p>
          ${lipatan('Isian tambahan', tambahan)}
          <div class="simpan"><button class="tombol" data-sibuk="Menyimpan...">Simpan</button></div></div></form></div>`;
  };

  function pasangFormulir(akar, { p, sumber, pilihan }, sinyal) {
    salinan = null;
    const form = $('form', akar), d = p || sumber, el = form.elements;
    const kategori = () => pilihan.kategori.find((k) => k.id === el.kategori_id.value);

    // Isi formulir yang berulang disimpan di sini, HTML-nya digambar dari sini.
    // blok = satu warna: { id, warna, baru, tetap (sudah tersimpan), sel: { <ukuran>: { aktif, stok, awal, pernah } } }
    let ukuran = d ? urutUkuran(d.varian.filter((v) => p || v.aktif).map((v) => v.ukuran)) : [];
    let stokSemua = '';
    const blokBaru = (isi = {}) => ({ id: idBaru('wrn'), warna: null, baru: false, tetap: false, sel: {}, ...isi });
    const blok = d ? d.warna.map((w) => blokBaru({ warna: w, tetap: !!p, sel: Object.fromEntries(d.varian.filter((v) => v.warna_id === w.id)
      .map((v) => [v.ukuran, p ? { aktif: v.aktif, stok: String(v.stok), awal: String(v.stok), pernah: v.pernah_dipesan } : { aktif: v.aktif, stok: '' }])) })) : [blokBaru()];
    const foto = p ? p.foto.map((f) => ({ ...f, blok: blok.find((b) => b.warna.id === f.warna_id)?.id })) : [];
    let fotoBerubah = false, unggahan = Promise.resolve();

    const namaBlok = (b) => b.warna?.nama || 'warna baru';

    // ---------- Warna, ukuran, stok ----------

    const selHtml = (b, u) => {
      const s = b.sel[u] ??= p && b.tetap ? { aktif: false, stok: '0' } : { aktif: true, stok: stokSemua }, nama = `${esc(namaBlok(b))} ${esc(sebutUkuran(u))}`;
      return `<div class="sel"><label class="sel-ukuran"><input type="checkbox" data-pakai="${esc(u)}" aria-label="Jual ${nama}" ${s.aktif ? 'checked' : ''}><span>${esc(sebutUkuran(u, true))}</span></label>
        <input inputmode="numeric" autocomplete="off" maxlength="6" data-sel="${esc(u)}" aria-label="Stok ${nama}" value="${esc(s.stok)}" ${s.aktif ? '' : 'disabled'}></div>`;
    };
    const blokHtml = (b, i) => {
      const terpakai = blok.filter((x) => x !== b).map((x) => x.warna?.id);
      const pilih = b.tetap ? `<p class="blok-nama"><i class="contoh-warna" style="background: ${esc(b.warna.kode_hex)}"></i>${esc(b.warna.nama)}</p>`
        : `<div class="isian"><label for="warna-${b.id}">${i ? `Warna ke-${i + 1}` : 'Warna'}</label>
          <select id="warna-${b.id}" data-warna ${i ? '' : 'name="warna"'} aria-describedby="salah-warna"><option value="">Pilih</option>${pilihan.warna.filter((w) => !terpakai.includes(w.id)).map((w) => `<option value="${esc(w.id)}" ${!b.baru && w.id === b.warna?.id ? 'selected' : ''}>${esc(w.nama)}</option>`).join('')}<option value="${BARU}" ${b.baru ? 'selected' : ''}>Warna baru</option></select></div>
          ${b.baru ? `<div class="warna-baru"><div class="isian"><label for="nama-${b.id}">Nama warnanya</label><input id="nama-${b.id}" data-baru="nama" autocomplete="off" value="${esc(b.warna.nama)}"></div>
            <div class="isian"><label for="keluarga-${b.id}">Termasuk</label><select id="keluarga-${b.id}" data-baru="keluarga_warna"><option value="">Pilih</option>${KELUARGA_WARNA.map((w) => `<option ${w === b.warna.keluarga_warna ? 'selected' : ''}>${w}</option>`).join('')}</select></div>
            <div class="isian"><label for="hex-${b.id}">Contoh</label><input type="color" id="hex-${b.id}" data-baru="kode_hex" value="${esc(b.warna.kode_hex)}"></div></div>` : ''}`;
      return `<div class="blok" data-blok="${b.id}" role="group" aria-label="Warna ${esc(namaBlok(b))}">${pilih}
        ${blok.length > 1 || b.tetap ? `<button type="button" class="tautan blok-hapus" data-hapus-blok>${Object.values(b.sel).some((s) => s.pernah) ? 'Berhenti jual' : 'Hapus'}<span class="hanya-pembaca"> ${esc(namaBlok(b))}</span></button>` : ''}
        ${i || p ? '' : '<p class="salah" id="salah-warna"></p>'}
        ${!i && !p ? `<div class="isian"><label for="isi-stok">Stok tiap ukuran</label><p class="petunjuk" id="petunjuk-stok">Satu angka untuk semua, ubah yang berbeda di bawahnya</p><input id="isi-stok" name="stok" inputmode="numeric" autocomplete="off" maxlength="6" value="${esc(stokSemua)}" aria-describedby="petunjuk-stok salah-varian"></div>` : ''}
        ${ukuran.length ? `${i ? '' : '<p class="kecil redup">Ketuk ukuran yang tidak dijual</p>'}<div class="deret-sel">${ukuran.map((u) => selHtml(b, u)).join('')}</div>` : '<p class="redup">Ukurannya muncul setelah kategori dipilih.</p>'}</div>`;
    };
    const gambarVarian = (fokus) => {
      const sisa = BRAND.urutan_ukuran.filter((u) => !ukuran.includes(u));
      $('#varian', akar).innerHTML = `${blok.map(blokHtml).join('')}
        <div class="varian-kaki"><button type="button" class="tautan" id="tambah-warna">Tambah warna lain</button>
          ${ukuran.length ? `<label class="tambah-ukuran"><span class="hanya-pembaca">Tambah ukuran lain</span><select id="tambah-ukuran"><option value="">Tambah ukuran</option>${sisa.map((u) => `<option value="${esc(u)}">${esc(sebutUkuran(u, true))}</option>`).join('')}</select></label>` : ''}</div>`;
      if (fokus) document.getElementById(fokus)?.focus();
    };
    const blokDari = (di) => blok.find((b) => b.id === di.closest('[data-blok]')?.dataset.blok);

    // ---------- Foto ----------

    const gambarFoto = () => {
      $('#deret-foto', akar).innerHTML = foto.map((f, i) => `<li data-foto="${i}">${bingkai({ ...f, teks_alt: f.teks_alt || `Foto ${i + 1}` }, { segera: true })}
        ${i ? '<button type="button" class="tautan" data-utama>Jadikan utama</button>' : '<p class="utama">Utama</p>'}
        ${blok.length > 1 ? `<select data-foto-warna aria-label="Warna di foto ${i + 1}"><option value="">Semua</option>${blok.filter((b) => b.warna).map((b) => `<option value="${b.id}" ${b.id === f.blok ? 'selected' : ''}>${esc(namaBlok(b))}</option>`).join('')}</select>` : ''}
        <button type="button" class="tautan" data-hapus-foto aria-label="Hapus foto ${i + 1}">Hapus</button></li>`).join('');
      $('.pilih-foto span', akar).textContent = foto.length ? 'Tambah foto' : 'Pilih foto';
    };
    el.foto.addEventListener('change', () => {
      const berkas = [...el.foto.files], tulisan = $('.pilih-foto span', akar);
      el.foto.value = ''; // berkas yang sama boleh dipilih lagi setelah dihapus
      if (!berkas.length) return;
      $('#salah-foto', akar).textContent = '';
      tulisan.textContent = 'Menyiapkan...';
      unggahan = unggahan.then(async () => {
        for (const b of berkas) {
          try { foto.push(await Api.admin.unggahFoto(b)); fotoBerubah = true; } catch (g) { $('#salah-foto', akar).textContent = `${b.name}: ${g.rincian?.foto || g.message}`; }
        }
        gambarFoto();
      });
    }, { signal: sinyal });

    // ---------- Perubahan ----------

    let kategoriTadi = kategori();
    form.addEventListener('input', (e) => {
      const t = e.target, b = blokDari(t);
      if (t.name === 'stok') {
        stokSemua = t.value;
        for (const x of blok) for (const u of ukuran) if (x.sel[u].aktif) x.sel[u].stok = t.value;
        $$('[data-sel]:not(:disabled)', akar).forEach((x) => { x.value = t.value; });
      }
      if (t.dataset.sel) b.sel[t.dataset.sel].stok = t.value;
      if (t.dataset.baru) b.warna[t.dataset.baru] = t.value;
    }, { signal: sinyal });
    form.addEventListener('change', (e) => {
      const t = e.target, b = blokDari(t);
      if (t.name === 'harga') { const h = bacaHarga(t.value); if (h) t.value = rupiah(h); }
      if (t.name === 'kategori_id') {
        const k = kategori();
        // Yang masih persis bawaan kategori tadi ikut berganti; yang sudah diubah tangan dibiarkan (KT-ADB-02)
        for (const [nama, kolom] of [['berat_gram', 'berat_bawaan_gram'], ['perawatan', 'perawatan_bawaan'], ['panduan_ukuran_id', 'panduan_ukuran_id']]) {
          if (!el[nama].value || el[nama].value === String(kategoriTadi?.[kolom] ?? '')) el[nama].value = k?.[kolom] ?? '';
        }
        if (!p) { ukuran = k ? [...k.ukuran_bawaan] : []; gambarVarian(); }
        kategoriTadi = k;
      }
      if ('warna' in t.dataset) {
        b.baru = t.value === BARU;
        b.warna = b.baru ? { id: b.id, nama: '', kode_hex: HEX.abu, keluarga_warna: '' } : pilihan.warna.find((w) => w.id === t.value) || null;
        gambarVarian(b.baru ? `nama-${b.id}` : t.id);
        gambarFoto();
      }
      if (t.dataset.baru === 'keluarga_warna' && t.value) { b.warna.kode_hex = HEX[t.value]; $('[data-baru="kode_hex"]', t.closest('.blok')).value = HEX[t.value]; }
      if (t.dataset.pakai) { b.sel[t.dataset.pakai].aktif = t.checked; $('input:not([type])', t.closest('.sel')).disabled = !t.checked; }
      if (t.id === 'tambah-ukuran' && t.value) { ukuran = urutUkuran([...ukuran, t.value]); for (const x of blok) if (x.sel[t.value]) x.sel[t.value].aktif = true; else x.sel[t.value] = { aktif: true, stok: stokSemua }; gambarVarian('tambah-ukuran'); }
      if ('fotoWarna' in t.dataset) { foto[t.closest('li').dataset.foto].blok = t.value; fotoBerubah = true; }
    }, { signal: sinyal });
    akar.addEventListener('click', (e) => {
      const t = e.target.closest('button');
      if (!t) return;
      const b = blokDari(t), i = +t.closest('[data-foto]')?.dataset.foto;
      if (t.id === 'salin-produk') salinProduk(p.id);
      if (t.id === 'tambah-warna') { const baru = blokBaru(); blok.push(baru); gambarVarian(`warna-${baru.id}`); gambarFoto(); }
      if ('hapusBlok' in t.dataset) {
        if (Object.values(b.sel).some((s) => s.pernah)) for (const u in b.sel) b.sel[u].aktif = false; // pernah dipesan: dinonaktifkan, tidak dihapus (KT-ADB-08)
        else blok.splice(blok.indexOf(b), 1);
        gambarVarian('tambah-warna');
        gambarFoto();
      }
      if ('utama' in t.dataset || 'hapusFoto' in t.dataset) {
        const [f] = foto.splice(i, 1);
        if ('utama' in t.dataset) foto.unshift(f);
        fotoBerubah = true;
        gambarFoto();
        el.foto.focus({ preventScroll: true });
      }
    }, { signal: sinyal });

    // ---------- Simpan ----------

    function kumpul() {
      const isi = isian(form), k = kategori(), dipakai = blok.filter((b) => b.warna);
      const atauBawaan = (nilai, bawaan) => nilai === (bawaan ?? '') ? '' : nilai; // sama dengan bawaan: tetap mengikuti kategorinya
      const hasil = {
        nama: isi.nama, harga: isi.harga, kategori_id: isi.kategori_id, deskripsi: isi.deskripsi, bahan: isi.bahan, info_model: isi.info_model, berat_gram: isi.berat_gram,
        perawatan: atauBawaan(isi.perawatan, k?.perawatan_bawaan), panduan_ukuran_id: atauBawaan(isi.panduan_ukuran_id, k?.panduan_ukuran_id),
        unggulan: el.unggulan.checked, tayang: el.tayang.checked, koleksi_ids: $$('[data-koleksi]:checked', form).map((x) => x.dataset.koleksi),
        warna: dipakai.map((b) => b.warna),
        // Stok lama hanya dikirim bila diubah, supaya yang berkurang selagi formulir terbuka tidak tertimpa
        varian: dipakai.flatMap((b) => ukuran.map((u) => ({ u, s: b.sel[u] })).filter(({ s }) => s && (s.aktif || s.awal !== undefined))
          .map(({ u, s }) => ({ warna_id: b.warna.id, ukuran: u, aktif: s.aktif, ...(s.aktif && s.stok !== s.awal ? { stok: s.stok } : {}) }))),
      };
      if (p) hasil.id = p.id;
      if (!p || fotoBerubah) hasil.foto = foto.map(({ blok: di, ...f }) => ({ ...f, warna_id: dipakai.length === 1 ? dipakai[0].warna.id : dipakai.find((b) => b.id === di)?.warna.id || null }));
      return hasil;
    }

    function tandai(rincian) {
      const salah = { ...rincian };
      if (salah.kategori_id || salah.warna) delete salah.varian; // ukurannya memang belum bisa diisi
      if (salah.kategori_id) delete salah.berat_gram; // terisi sendiri dari kategori
      if (salah.berat_gram) $('.lipatan', form).open = true;
      tandaiSalah(form, salah);
      const kosong = salah.varian ? $$('[data-sel]:not(:disabled)', form).filter((x) => bacaStok(x.value) === null) : [];
      kosong.forEach((x) => x.setAttribute('aria-invalid', 'true'));
      if (Object.keys(salah).length === 1) (kosong.length && el.stok && !el.stok.value ? el.stok : kosong[0])?.focus();
    }

    form.addEventListener('kirim', () => sekali('produk', $('.simpan .tombol', form), async () => {
      await unggahan;
      try {
        const jadi = await Api.admin.simpanProduk(kumpul());
        kabar(`${jadi.nama} tersimpan.`, [...(jadi.tayang ? [['Lihat di toko', `produk-${jadi.slug}`]] : []), ...(p ? [] : [['Tambah lagi', 'admin-produk-baru']])]);
        if (!sinyal.aborted) Router.pergi('admin-produk');
      } catch (g) {
        if (g.kode === 'PENYIMPANAN_PENUH' && g.rincian) return tandai({ foto: 'Foto tidak tersimpan karena ruang penyimpanan penuh. Isian lainnya masih ada. Kurangi fotonya, lalu simpan lagi.' });
        if (g.rincian) return tandai(g.rincian);
        kabar(g.message);
      }
    }), { signal: sinyal });

    gambarVarian();
    gambarFoto();
  }

  halaman('admin-produk', {
    suhu: 'netral',
    param: true,
    judul: (d) => Array.isArray(d) ? 'Produk' : d.p?.nama || 'Tambah produk',
    async muat(id) {
      if (!id) return Api.admin.daftarProduk();
      const asal = id === 'baru' ? salinan : id;
      const [d, pilihan] = await Promise.all([asal && Api.admin.ambilProduk(asal), Api.admin.pilihanProduk()]);
      return id === 'baru' ? { p: null, sumber: d, pilihan } : { p: d, sumber: null, pilihan };
    },
    tampil: (d, id) => id ? formulir(d) : daftar(d),
    pasang: (akar, { data, param: id, sinyal }) => id ? pasangFormulir(akar, data, sinyal) : pasangDaftar(akar, sinyal),
  });
})();

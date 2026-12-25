// Potongan tampilan dan perilaku yang dipakai lebih dari satu halaman. Fungsi yang mengembalikan string HTML.

// foto: baris entitas foto atau null. segera=true hanya untuk foto di layar pertama.
const gambar = (foto, { kelas = '', segera = false } = {}) => foto?.jalur
  ? `<img class="${kelas}" src="${esc(foto.jalur)}" width="${foto.lebar}" height="${foto.tinggi}" alt="${esc(foto.teks_alt)}" ${segera ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`
  : gambarKosong(foto?.teks_alt || 'Foto belum ada', kelas);
const gambarKosong = (teks, kelas = '', rasio = '4 / 5') =>
  `<span class="foto-kosong ${kelas}" role="img" aria-label="${esc(teks)}" style="aspect-ratio: ${rasio}">${esc(teks)}</span>`;
// Foto di dalam bingkai 4:5 yang tidak berubah ukuran saat fotonya belum ada, gagal, atau membesar.
const bingkai = (foto, { segera = false, kedua = null } = {}) =>
  `<span class="bingkai">${gambar(foto, { segera })}${kedua ? gambar({ ...kedua, teks_alt: '' }, { kelas: 'foto-kedua' }) : ''}</span>`;

// ---------- Teks ----------

// Judul halaman. Kata 10 huruf ke atas memakai ukuran yang lebih kecil, juga untuk nama buatan admin.
const judulHalaman = (teks, kelas = '') => `<h1 class="judul judul-1 ${/\S{10}/.test(teks) ? 'panjang' : ''} ${kelas}">${esc(teks)}</h1>`;
// Penanda "Tarif contoh", "Ukuran contoh". Hilang sendiri bila mode_contoh = false.
const penandaContoh = (teks) => BRAND.mode_contoh ? `<p><span class="penanda" data-suhu="marka">${esc(teks)}</span></p>` : '';
// "Sage atau hitam"
const namaWarna = (warna) => new Intl.ListFormat('id', { type: 'disjunction' }).format(warna.map((w, i) => i ? w.nama.toLowerCase() : w.nama));
const hargaAtauHabis = (p) => p.habis ? '<span class="harga habis-teks">Habis</span>' : `<span class="harga">${rupiah(p.harga)}</span>`;
// Total dengan tiga angka terakhir berlatar marka: yang membuat transfernya dikenali. Tanpa angka unik: total biasa.
const totalBayar = (p) => {
  const teks = rupiah(p.total_bayar);
  return p.angka_unik ? `${teks.slice(0, -3)}<mark class="unik">${teks.slice(-3)}</mark>` : teks;
};
const statusPesanan = (p) => {
  const nada = danaPerluKembali(p) || masaTenggang(p) || p.status === 'kedaluwarsa' ? 'awas' : ['dikirim', 'selesai'].includes(p.status) ? 'beres' : '';
  return `<span class="status" data-nada="${nada}">${masaTenggang(p) ? 'Lewat batas bayar' : NAMA_STATUS[p.status]}</span>`;
};

// ---------- Barang ----------

const kartuProduk = (p, { besar = false, segera = false } = {}) => `
  <a class="kartu-produk ${besar ? 'besar' : ''}" href="#produk-${p.slug}">
    ${bingkai(p.foto[0], { segera, kedua: besar ? null : p.foto[1] })}
    <span class="kartu-teks"><b>${esc(p.nama)}</b>${hargaAtauHabis(p)}<span class="redup">${esc(namaWarna(p.warna))}</span></span>
  </a>`;

// Satu <li> di dalam <ul class="daftar-barang">. harga dan isi berupa HTML. isi diisi (tombol, pengatur jumlah):
// barisnya besar, foto 88px, dan yang menjadi tautan hanya namanya. slug null: tanpa tautan.
const barisBarang = ({ slug, foto, nama, ket = '', harga = '', isi = '' }) => {
  const teks = `<span class="baris-nama">${esc(nama)}</span>`, kecil = ket ? `<small>${esc(ket)}</small>` : '';
  const petak = bingkai(foto && { ...foto, teks_alt: '' });
  if (!isi && slug) return `<li><a class="baris-barang" href="#produk-${slug}">${petak}<span>${teks}${kecil}</span>${harga}</a></li>`;
  return `<li class="baris-barang ${isi ? 'besar' : ''}">${petak}<div>${slug ? `<a href="#produk-${slug}">${teks}</a>` : teks}${kecil}${isi}</div>${harga}</li>`;
};
const barisProduk = (p) => barisBarang({ slug: p.slug, foto: p.foto[0], nama: p.nama, ket: namaWarna(p.warna), harga: hargaAtauHabis(p) });

// ---------- Pilihan dan isian ----------

// Kotak menyatu. daftar: [{ nilai, teks, catatan?, habis?, terpilih?, id?, hex? }]. jenis: 'radio' atau 'checkbox'.
// kelas 'ukuran': kotak tinggi, hurufnya melebar saat terpilih. Item ber-hex memakai kotak warna 20px.
const kotakPilihan = (nama, daftar, { jenis = 'radio', kelas = '', kolom = Math.min(daftar.length, 5) } = {}) => `
  <div class="kotak-pilihan ${kelas} ${daftar.some((d) => d.hex) ? 'bercontoh' : ''}" style="--kolom: ${kolom}">${daftar.map((d) => `
    <label><input type="${jenis}" name="${nama}" value="${esc(d.nilai)}" ${d.id ? `id="${esc(d.id)}"` : ''} ${d.habis ? 'disabled' : d.terpilih ? 'checked' : ''}>${d.hex ? `<i class="contoh-warna" style="background: ${esc(d.hex)}"></i>` : ''}<span>${esc(d.teks)}</span>${d.catatan ? `<small>${esc(d.catatan)}</small>` : ''}</label>`).join('')}</div>`;

// varian: varian satu warna. terpilih: varian_id. ekor: HTML di kanan judulnya, misal tombol "Tabel ukuran".
// Satu-satunya ukuran yang tersedia langsung terpilih (KT-PRD-04).
const pilihUkuran = (varian, { terpilih, ekor = '' } = {}) => `
  <fieldset class="kelompok-pilihan"><legend>Ukuran</legend>${ekor}
    ${kotakPilihan('varian_id', varian.map((v) => ({
      nilai: v.id, teks: sebutUkuran(v.ukuran, true), habis: !v.tersedia, terpilih: v.id === terpilih || varian.length === 1,
      catatan: !v.tersedia ? 'Habis' : v.tersedia <= BRAND.batas_stok_menipis ? `Sisa ${v.tersedia}` : '',
    })), { kelas: varian.length > 1 ? 'ukuran' : '' })}
    <p class="salah" id="salah-varian_id" role="alert"></p></fieldset>`;

// Satu warna: namanya saja. Warna tanpa foto (produk buatan admin): kotak berisi kode_hex.
const pilihWarna = (p, terpilih = p.warna[0].id) => {
  const nama = esc(p.warna.find((w) => w.id === terpilih).nama);
  if (p.warna.length === 1) return `<p class="alat">Warna <span class="redup">${nama}</span><input type="hidden" name="warna_id" value="${esc(terpilih)}"></p>`;
  return `<fieldset class="kelompok-pilihan"><legend>Warna <span data-isi="warna">${nama}</span></legend>
    <div class="pilih-warna">${p.warna.map((w) => {
      const foto = p.foto.find((f) => f.warna_id === w.id);
      return `<label class="${foto ? '' : 'tanpa-foto'}"><input type="radio" name="warna_id" value="${esc(w.id)}" aria-label="${esc(w.nama)}" ${w.id === terpilih ? 'checked' : ''}>
        ${foto ? bingkai({ ...foto, teks_alt: '' }) : `<i class="contoh-warna" style="background: ${esc(w.kode_hex)}"></i>`}</label>`;
    }).join('')}</div></fieldset>`;
};

// f: satu baris TAHAP.isian_penerima, atau { nama, label, jenis?: 'panjang' | 'pilihan', petunjuk?, atribut? }.
// pilihan: ['Bali', ...] atau [['nilai', 'Teks'], ...]. label, petunjuk, dan atribut ditulis di kode, bukan dari data.
const isianHtml = (f, nilai = '', pilihan = []) => {
  const pasti = `id="isi-${f.nama}" name="${f.nama}" ${f.atribut || ''} aria-describedby="${f.petunjuk ? `petunjuk-${f.nama} ` : ''}salah-${f.nama}"`;
  return `<div class="isian"><label for="isi-${f.nama}">${f.label}</label>
    ${f.petunjuk ? `<p class="petunjuk" id="petunjuk-${f.nama}">${f.petunjuk}</p>` : ''}
    ${f.jenis === 'panjang' ? `<textarea ${pasti}>${esc(nilai)}</textarea>`
      : f.jenis === 'pilihan' ? `<select ${pasti}><option value="">Pilih</option>${pilihan.map((p) => [].concat(p)).map(([n, teks = n]) => `<option value="${esc(n)}" ${n === nilai ? 'selected' : ''}>${esc(teks)}</option>`).join('')}</select>`
        : `<input ${pasti} value="${esc(nilai)}">`}
    <p class="salah" id="salah-${f.nama}"></p></div>`;
};

// ---------- Lipatan, dialog, keadaan ----------

// isi berupa HTML
const lipatan = (judul, isi, buka = false) => `<details class="lipatan" ${buka ? 'open' : ''}><summary>${esc(judul)}</summary><div class="lipatan-isi">${isi}</div></details>`;

// Dialog bacaan dan laci: "Tutup" di kanan judul, tertutup juga oleh Esc dan ketukan di luar. isi dan kaki berupa HTML.
// Dibuka oleh <button type="button" data-buka="<id>">. kelas 'laci': naik dari bawah.
// Dialog berisi formulir ditulis sendiri supaya ketukan di luar tidak membuang isiannya: lihat docs/KOMPONEN.md.
const dialogHtml = (id, judul, isi, { kelas = '', kaki = '' } = {}) => `
  <dialog class="dialog ${kelas}" id="${id}" aria-labelledby="judul-${id}" closedby="any">
    <div class="dialog-kepala"><h2 class="judul-3" id="judul-${id}">${esc(judul)}</h2><button type="button" class="tautan" data-tutup>Tutup</button></div>
    <div class="dialog-isi">${isi}</div>
    ${kaki ? `<div class="dialog-kaki">${kaki}</div>` : ''}
  </dialog>`;
document.addEventListener('click', (e) => {
  const buka = e.target.closest('[data-buka]');
  if (buka) document.getElementById(buka.dataset.buka).showModal();
  if (e.target.closest('[data-tutup]')) e.target.closest('dialog')?.close();
});

// Halaman kosong, gagal, tidak ditemukan. aksi: [[label, rute, 'kedua'?], ...] atau HTML.
// tingkat: 'h1' bila ini satu-satunya judul halaman, 'p' atau 'h2' bila h1-nya sudah ada.
const keadaan = ({ judul, isi, aksi = '', tingkat = 'h1' }) => `
  <div class="keadaan"><${tingkat} class="judul judul-1 ${/\S{10}/.test(judul) ? 'panjang' : ''}">${esc(judul)}</${tingkat}><p class="teks-besar">${esc(isi)}</p>
    <div class="keadaan-aksi">${Array.isArray(aksi) ? aksi.map(([label, rute, kelas = '']) => `<a class="tombol ${kelas}" href="#${rute}">${esc(label)}</a>`).join('') : aksi}</div></div>`;

// Tautan WA hanya lewat dua fungsi ini (ANALISIS.md 3.7). target=_blank karena WhatsApp menolak dibuka di dalam bingkai.
const tautanWaHtml = (teks, label, nomor, atribut = '', kelas = 'tombol') =>
  `<a class="${kelas}" href="${esc(tautanWa(teks, nomor))}" target="_blank" rel="noopener" ${atribut}>${esc(label)}</a>`;
// kelas: 'tombol', 'tombol kedua', atau 'tautan'
const waToko = (label, teks = `Halo ${BRAND.nama_brand}, saya ingin bertanya.`, kelas) => tautanWaHtml(teks, label, BRAND.nomor_wa, '', kelas);
// Kosong bila status itu tidak perlu dikabari. mulai.js mencatat wa_dibuka_pada saat [data-wa] ditekan.
const waPembeli = (p, label = 'Kabari lewat WA', kelas) => pesanAdmin(p) ? tautanWaHtml(pesanAdmin(p), label, nomorPembeli(p), `data-wa="${p.kode}"`, kelas) : '';
const nomorToko = () => BRAND.nomor_wa ? tampilWa(BRAND.nomor_wa) : 'Nomor toko belum diisi. WhatsApp akan meminta Anda memilih kontak.';

// Tombol WA pendek di baris beli. Ganti warna atau ukuran: $('.wa-barang', akar).outerHTML = waBarang(p, warna, ukuran).
const waBarang = (p, warna, ukuran) => tautanWaHtml(
  `Halo ${BRAND.nama_brand}, saya mau tanya ${[p.nama, warna?.toLowerCase(), ukuran && sebutUkuran(ukuran)].filter(Boolean).join(', ')}.`, 'WA', BRAND.nomor_wa, 'aria-label="WA, tanya barang ini"', 'tombol wa-barang');
const barisBeli = (p, warna, ukuran) => `
  <div class="baris-beli"><button class="tombol" ${p.habis ? 'disabled' : ''}>${p.habis ? 'Habis' : 'Masukkan keranjang'}</button>${waBarang(p, warna, ukuran)}</div>`;

const tabelUkuran = (pu) => `
  <div class="tabel-geser" tabindex="0" role="region" aria-label="Tabel ukuran ${esc(pu.nama)}">
    <table class="tabel-ukuran">
      <caption><b class="judul-3">${esc(pu.nama)}</b> Dalam ${esc(pu.satuan)}, toleransi ${pu.toleransi_cm} ${esc(pu.satuan)}</caption>
      <thead><tr><th scope="col">Ukuran</th>${pu.kolom.map((k) => `<th scope="col">${esc(k)}</th>`).join('')}</tr></thead>
      <tbody>${pu.baris.map((b) => `<tr><th scope="row">${esc(sebutUkuran(b.ukuran, true))}</th>${b.nilai.map((n) => `<td>${n}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>
  </div>`;

// caraUkur(pu): gambar bernomor dan penjelasannya, untuk panduan ukuran dan dialog tabel ukuran.
const caraUkur = (() => {
  // Baju dibentangkan, kanvas 320 x 300. isi: bidang baju; lipit: jahitan yang membuatnya terbaca;
  // garis: nama kolom tabel -> [x1, y1, x2, y2, letak nomornya 0 sampai 1].
  // Tabel tanpa bentuk di sini, atau kolom tanpa garis, tetap tampil: hanya gambarnya yang tidak ada.
  const BENTUK = {
    'pu-atasan': {
      isi: 'M138 30 98 44 42 106 76 134 102 108 100 270H220L218 108 244 134 278 106 222 44 182 30 160 66Z',
      lipit: 'M138 30Q160 40 182 30M98 44 102 108M222 44 218 108M138 30 128 52 146 72 160 66 174 72 192 52 182 30M160 66V270',
      garis: { 'Lebar dada': [102, 116, 218, 116, .24], 'Panjang badan': [188, 30, 188, 270, .72], 'Lebar bahu': [98, 44, 222, 44, .5], 'Panjang lengan': [232, 36, 288, 98, .5] },
    },
    'pu-celana': {
      isi: 'M116 48H204L236 284H176L160 138 144 284H84Z',
      lipit: 'M115 60H205M124 48V60M136 48V60M148 48V60M160 48V60M172 48V60M184 48V60M196 48V60M160 60V138',
      garis: { 'Lebar pinggang': [116, 48, 204, 48, .5], 'Pinggang ditarik': [98, 20, 222, 20, .5], 'Lebar paha': [160, 138, 216, 138, .5], Panjang: [62, 48, 62, 284, .5] },
    },
    'pu-rok': {
      isi: 'M118 48H202L260 270H60Z',
      lipit: 'M115 60H205M128 48V60M139 48V60M150 48V60M170 48V60M181 48V60M192 48V60M132 62 104 270M188 62 216 270M160 62V270',
      garis: { 'Lebar pinggang': [118, 48, 202, 48, .5], 'Pinggang ditarik': [96, 20, 224, 20, .5], 'Lebar bawah': [60, 270, 260, 270, .5], Panjang: [36, 48, 36, 270, .5] },
    },
    'pu-gaun': {
      isi: 'M138 20 116 26Q126 58 110 82L86 278H234L210 82Q194 58 204 26L182 20Q160 60 138 20Z',
      lipit: 'M160 40V278',
      garis: { 'Lebar dada': [110, 84, 210, 84, .3], 'Lebar bawah': [86, 278, 234, 278, .3], Panjang: [184, 20, 184, 278, .55] },
    },
    'pu-gaun-lebar': {
      isi: 'M140 24 92 34Q40 60 28 116L62 132 84 96 60 276H260L236 96 258 132 292 116Q280 60 228 34L180 24Q160 42 140 24Z',
      lipit: 'M92 34 84 96M228 34 236 96M144 40 124 140M160 36V150M176 40 196 140M28 116 38 106 66 120 62 132M292 116 282 106 254 120 258 132',
      garis: { 'Lebar dada': [84, 100, 236, 100, .25], 'Lebar bawah': [60, 276, 260, 276, .3], Panjang: [184, 24, 184, 276, .6] },
    },
    'pu-setelan': {
      isi: 'M72 40 44 50 8 98 32 116 48 100 46 210H134L132 100 148 116 172 98 136 50 108 40 90 66ZM216 76H280L308 270H188Z',
      lipit: 'M72 40Q90 48 108 40M44 50 48 100M136 50 132 100M90 66V210M214 86H282M224 76V86M232 76V86M240 76V86M248 76V86M256 76V86M264 76V86M272 76V86M230 88 218 270M266 88 278 270',
      garis: { 'Lebar dada': [48, 106, 132, 106, .22], 'Panjang kemeja': [112, 40, 112, 210, .7], 'Lebar pinggang rok': [216, 76, 280, 76, .5], 'Panjang rok': [268, 76, 268, 270, .6] },
    },
    'pu-rompi': {
      isi: 'M136 28 108 38Q124 84 96 112L94 276H226L224 112Q196 84 212 38L184 28 160 118Z',
      lipit: 'M136 28Q160 40 184 28M94 246H226M160 118V246M160 144H168M160 172H168M160 200H168M160 228H168',
      garis: { 'Lebar dada': [96, 116, 224, 116, .5], 'Lebar bahu': [108, 38, 212, 38, .5], 'Panjang depan': [196, 32, 196, 246, .62], 'Panjang belakang': [124, 32, 124, 276, .62] },
    },
    'pu-blazer': {
      isi: 'M138 28 100 42Q84 62 76 104L52 214 82 222 104 124 98 266H222L216 124 238 222 268 214 244 104Q236 62 220 42L182 28 160 150Z',
      lipit: 'M138 28Q160 38 182 28M100 42 104 124M220 42 216 124M138 28 116 62 128 72 118 80 160 150 202 80 192 72 204 62 182 28M160 150V266M166 164H172M112 196H142M178 196H208',
      garis: { 'Lebar dada': [104, 124, 216, 124, .5], 'Lebar bahu': [100, 42, 220, 42, .5], 'Panjang badan': [186, 28, 186, 266, .84], 'Panjang lengan': [236, 40, 284, 210, .5] },
    },
    'pu-mantel': {
      isi: 'M142 18 108 30Q92 48 86 80L66 172 94 180 112 98 98 288H222L208 98 226 180 254 172 234 80Q228 48 212 30L178 18 160 110Z',
      lipit: 'M142 18Q160 26 178 18M108 30 112 98M212 30 208 98M142 18 122 48 134 56 126 64 160 110 194 64 186 56 198 48 178 18M160 110V288M166 124H172M166 152H172M166 180H172M108 176 136 170M184 170 212 176',
      garis: { 'Lebar dada': [112, 98, 208, 98, .5], 'Lebar bahu': [108, 30, 212, 30, .5], 'Panjang badan': [182, 18, 182, 288, .8], 'Panjang lengan': [228, 28, 270, 168, .5] },
    },
  };

  function garisUkur([x1, y1, x2, y2, t], nomor) {
    const jauh = Math.hypot(x2 - x1, y2 - y1), sx = -(y2 - y1) / jauh * 6, sy = (x2 - x1) / jauh * 6; // tegak lurus garisnya
    const x = Math.round(x1 + (x2 - x1) * t), y = Math.round(y1 + (y2 - y1) * t);
    const ujung = (a, b) => `M${(a - sx).toFixed(1)} ${(b - sy).toFixed(1)}L${(a + sx).toFixed(1)} ${(b + sy).toFixed(1)}`;
    return `<path class="garis-ukur" d="M${x1} ${y1}L${x2} ${y2}${ujung(x1, y1)}${ujung(x2, y2)}"/><rect x="${x - 11}" y="${y - 11}" width="22" height="22"/><text x="${x}" y="${y + 5}">${nomor}</text>`;
  }

  // Gambar bernomor dan daftar penjelasan dengan nomor yang sama. Urutannya urutan kolom tabel.
  return (pu) => {
    const b = BENTUK[pu.id];
    return `<div class="cara-ukur">
      ${b ? `<svg viewBox="0 0 320 300" aria-hidden="true"><path class="baju" d="${b.isi}"/><path class="lipit" d="${b.lipit}"/>${pu.cara_ukur.map((c, i) => b.garis[c.nama] ? garisUkur(b.garis[c.nama], i + 1) : '').join('')}</svg>` : ''}
      <ol>${pu.cara_ukur.map((c) => `<li><b>${esc(c.nama)}</b> ${esc(c.penjelasan)}</li>`).join('')}</ol></div>`;
  };
})();

// Pemberitahuan singkat, tetap ada saat pindah halaman kecuali ke barang lain.
// kabar('Masuk keranjang', [['Lihat keranjang', 'keranjang'], ['Checkout', 'checkout']])
let kabarTutup;
function kabar(teks, tautan = [], detik = 6) {
  const el = $('#kabar'), tutup = () => { el.innerHTML = ''; };
  clearTimeout(kabarTutup);
  el.innerHTML = `<div class="kabar-isi" data-suhu="malam"><p>${esc(teks)}</p>${tautan.map(([nama, rute]) => `<a class="tautan" href="#${rute}">${esc(nama)}</a>`).join(' ')}</div>`;
  $$('a', el).forEach((a) => a.addEventListener('click', tutup));
  kabarTutup = setTimeout(tutup, detik * 1000);
}
document.addEventListener('pindah', (e) => { if (e.detail.nama === 'produk') $('#kabar').innerHTML = ''; });

// Satu aksi per kunci (misal kode pesanan) pada satu waktu, dan jeda setengah detik sesudahnya: ketukan kedua dari
// ketuk ganda tidak boleh mengenai tombol baru yang muncul di tempat yang sama. Selama berjalan tombolnya aria-busy.
// <button data-sibuk="Membuat pesanan...">: tulisannya berganti selama berjalan, lebarnya tetap.
const sedang = new Set();
async function sekali(kunci, tombol, fn) {
  if (sedang.has(kunci)) return;
  sedang.add(kunci);
  const semula = tombol.innerHTML;
  tombol.setAttribute('aria-busy', 'true');
  if (tombol.dataset.sibuk) { tombol.style.minWidth = tombol.offsetWidth + 'px'; tombol.textContent = tombol.dataset.sibuk; }
  try { await fn(); } finally {
    tombol.removeAttribute('aria-busy');
    if (tombol.dataset.sibuk) { tombol.innerHTML = semula; tombol.style.minWidth = ''; }
    setTimeout(() => sedang.delete(kunci), 500);
  }
}

// Fungsi yang boleh dipanggil beruntun (mengetik, mengganti pilihan): hanya balasan dari panggilan terakhir yang dipakai,
// dan tidak ada yang dipakai setelah pindah halaman.
function balasanTerakhir(sinyal, minta, pakai, gagal = (g) => kabar(g.message)) {
  let urutan = 0;
  return async () => {
    const ini = ++urutan, basi = () => sinyal.aborted || ini !== urutan;
    try {
      const hasil = await minta();
      if (!basi()) pakai(hasil);
    } catch (g) { if (!basi()) gagal(g); }
  };
}

// Salin teks. Kalau peramban menolak (selalu, di dalam bingkai sandbox), elemen cadangan yang isinya teks yang sama
// dibuat terpilih supaya bisa disalin manual. pre-line: barisnya ikut tersalin apa pun gaya halamannya.
async function salin(teks, cadangan) {
  try {
    await navigator.clipboard.writeText(teks);
    kabar('Tersalin');
  } catch {
    cadangan.style.whiteSpace = 'pre-line';
    cadangan.scrollIntoView({ block: 'nearest' });
    getSelection().selectAllChildren(cadangan);
    kabar(`Teks sudah terpilih, ${matchMedia('(pointer: coarse)').matches ? 'tekan lama lalu pilih Salin' : 'tekan Ctrl+C untuk menyalin'}`);
  }
}

// Menandai isian yang salah dari galat ISIAN_SALAH lalu memindahkan fokus ke yang pertama.
// Tiap isian butuh <p class="salah" id="salah-<nama>"> di dekatnya.
function tandaiSalah(form, rincian) {
  $$('.salah', form).forEach((p) => { p.textContent = ''; });
  $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
  for (const [nama, pesan] of Object.entries(rincian || {})) {
    const id = `salah-${nama}`, tempat = $('#' + id, form);
    if (tempat) tempat.textContent = pesan;
    $$(`[name="${nama}"]`, form).forEach((el) => {
      el.setAttribute('aria-invalid', 'true');
      const ket = el.getAttribute('aria-describedby') || '';
      if (!ket.split(' ').includes(id)) el.setAttribute('aria-describedby', `${ket} ${id}`.trim()); // petunjuknya tetap dibacakan
    });
  }
  const pertama = $('[aria-invalid]:not(:disabled)', form);
  pertama?.focus();
  // Pesannya ada di bawah isian: jangan sampai tertutup baris beli atau tepi layar
  pertama?.closest('fieldset, .isian')?.querySelector('.salah')?.scrollIntoView({ block: 'nearest' });
}

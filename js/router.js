// Rute hash polos. Tiap halaman mendaftar lewat halaman(nama, def):
//
//   halaman('produk', {
//     param: true,                                // menerima ekor rute: #produk-<slug> -> param '<slug>'
//     judul: (data) => data.nama,                 // atau string
//     suhu: (data) => data.suhu,                  // opsional, atau string: menjadi <main data-suhu> (lihat token.css)
//     muat: (param) => Api.ambilProduk(param),    // opsional, async
//     tampil: (data, param) => `<h1>...</h1>`,    // string HTML, wajib punya satu <h1>
//     pasang: (akar, { data, param, sinyal }) =>  // opsional; sinyal melepas pendengar saat pindah halaman
//       akar.addEventListener('click', fn, { signal: sinyal }),
//   });

const Halaman = {};
const halaman = (nama, def) => { Halaman[nama] = def; };

// Nama terpanjang yang cocok menang: #admin-pesanan bukan "admin" dengan param "pesanan".
function bacaRute(hash) {
  const rute = hash.replace(/^#/, '') || 'beranda';
  if (Object.hasOwn(Halaman, rute) && !Halaman[rute].dalam) return { nama: rute, param: '' };
  for (let i = rute.lastIndexOf('-'); i > 0; i = rute.lastIndexOf('-', i - 1)) {
    const nama = rute.slice(0, i);
    if (Object.hasOwn(Halaman, nama) && Halaman[nama].param) return { nama, param: rute.slice(i + 1) };
  }
  return { nama: 'tidak-ada', param: rute };
}

const Router = (() => {
  const posisi = new Map();  // kunci entri riwayat -> posisi gulir
  let giliran = 0;           // muatan yang lebih tua dari ini sudah basi
  let kendali = new AbortController(); // pelepas pendengar halaman yang tampak
  let pernah = false;        // sudah pernah menampilkan halaman; fokus tidak dipindah saat situs baru dibuka
  let tampak = null;         // kunci riwayat halaman yang tampak

  // Entri baru (klik tautan) belum punya state; entri lama (tombol Kembali) sudah.
  function kunciRiwayat() {
    if (!history.state?.kunci) history.replaceState({ kunci: Date.now() + Math.random() }, '');
    return history.state.kunci;
  }

  // Satu-satunya tempat isi layar berganti, termasuk saat memuat dan gagal: gaya dan judul selalu ikut.
  function pasangIsi(nama, html, judul, suhu) {
    kendali.abort();
    kendali = new AbortController();
    if (suhu) $('#isi').dataset.suhu = suhu; else delete $('#isi').dataset.suhu;
    $('#isi').innerHTML = html;
    document.body.dataset.halaman = nama;
    document.body.dataset.area = location.hash.startsWith('#admin') ? 'admin' : 'toko';
    document.title = `${judul} | ${BRAND.nama_brand}`;
  }

  async function buka(ulang) {
    const ini = ++giliran, isi = $('#isi');
    if (tampak) posisi.set(tampak, scrollY);
    const kunci = kunciRiwayat();
    let { nama, param } = bacaRute(location.hash), data, html;

    isi.setAttribute('aria-busy', 'true');
    // Data cepat: halaman lama diganti langsung tanpa kedip. Data lambat: tampilkan keadaan memuat.
    const tunda = setTimeout(() => {
      if (ulang || ini !== giliran) return;
      tampak = null;
      const { memuat, suhu } = Halaman[nama]; // tanpa memuat() sendiri: tampilan "memuat" di umum.js
      pasangIsi(memuat ? nama : 'memuat', (memuat || Halaman.memuat.tampil)(param), Halaman.memuat.judul, typeof suhu === 'string' && suhu);
    }, 150);
    try {
      data = await Halaman[nama].muat?.(param);
      html = Halaman[nama].tampil(data, param);
    } catch (g) {
      if (g.kode !== 'TIDAK_DITEMUKAN') console.warn(g);
      nama = g.kode === 'TIDAK_DITEMUKAN' ? 'tidak-ada' : 'galat';
      data = g;
      html = Halaman[nama].tampil(data, param);
    }
    clearTimeout(tunda);
    if (ini !== giliran) return; // pengguna sudah pindah selagi data dimuat

    const def = Halaman[nama], nilai = (x) => typeof x === 'function' ? x(data) : x;
    const fokus = isi.contains(document.activeElement) && document.activeElement;
    pasangIsi(nama, html, nilai(def.judul), nilai(def.suhu));
    isi.removeAttribute('aria-busy');
    tampak = kunci;
    document.dispatchEvent(new CustomEvent('pindah', { detail: { nama, param } }));
    def.pasang?.(isi, { data, param, sinyal: kendali.signal });

    scrollTo({ top: posisi.get(kunci) ?? 0, behavior: 'instant' });
    // Pindah halaman: fokus ke judul. Gambar ulang: kembali ke elemen ber-id yang sama, atau ke judul kalau sudah tidak ada.
    if (ulang ? fokus : pernah) {
      let tujuan = ulang && fokus.id && document.getElementById(fokus.id);
      if (!tujuan) (tujuan = $('h1', isi)).tabIndex = -1;
      tujuan.focus({ preventScroll: true });
    }
    pernah = true;
  }

  return {
    mulai() {
      history.scrollRestoration = 'manual';
      addEventListener('hashchange', () => buka(false));
      return buka(false);
    },
    // Gambar ulang halaman ini setelah aksi yang selesai dengan klik. Posisi gulir tetap; fokus tetap bila elemennya
    // punya id. JANGAN dari `change` isian teks atau angka: klik dan fokus berikutnya ikut hilang (ARSITEKTUR 2.2).
    muatUlang: () => buka(true),
    // Membuka lagi dari awal, dengan keadaan memuat. Dipakai "Coba lagi".
    cobaLagi: () => buka(false),
    pergi(rute) { location.hash = rute; },
    // Pindah tanpa jejak di tombol Kembali. `return Router.alih('keranjang')` di dalam muat() membuat
    // halaman ini tidak pernah tampil.
    alih(rute) { location.replace('#' + rute); return new Promise(() => {}); },
  };
})();

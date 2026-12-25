// Pita, kepala, menu HP, navigasi admin, dan kaki. Digambar sekali, lalu hanya tandanya yang berubah.
// Tidak boleh ada <form> atau tombol kirim di sini: halaman mencari 'form button' miliknya sendiri.

// Huruf o pertama berisi matahari (ARAH-DESAIN.md bagian 2). Nama tanpa o tampil biasa.
const namaBrandHtml = () => esc(BRAND.nama_brand).replace('o', '<span class="matahari">o</span>');

// Lebar nama brand dalam em, diukur dari hurufnya: M dan W hampir dua kali e, jadi jumlah huruf tidak cukup.
// --lebar: satu baris (kaki). --lebar-logo: baris terlebar di kepala; nama yang lebih lebar dari 13em dibagi dua baris.
const ukurMerek = () => {
  const alat = document.createElement('span'), kata = BRAND.nama_brand.split(' ');
  alat.className = 'kaki-merek alat-ukur';
  document.body.append(alat); // bukan #kaki: kaki tersembunyi di admin, lebarnya jadi 0
  const em = (...k) => { alat.textContent = k.join(' '); return alat.getBoundingClientRect().width / 100; };
  const satu = em(...kata), dua = Math.min(satu, ...kata.slice(1).map((_, i) => Math.max(em(...kata.slice(0, i + 1)), em(...kata.slice(i + 1)))));
  alat.remove();
  document.body.style.setProperty('--lebar', satu);
  document.body.style.setProperty('--lebar-logo', satu > 13 ? dua : satu);
};

const Kerangka = {
  mulai() {
    const tautan = ([rute, nama, atribut = '']) => `<a href="#${rute}" ${atribut}>${esc(nama)}</a>`;
    const merek = `<a href="#beranda" class="merek">${BRAND.logo_jalur
      ? `<img src="${esc(BRAND.logo_jalur)}" alt="${esc(BRAND.nama_brand)}">` : `<span>${namaBrandHtml()}</span>`}</a>`;
    const contoh = BRAND.mode_contoh;

    $('#kepala').innerHTML = `
      ${contoh ? '<p class="pita-contoh" data-suhu="malam">Toko contoh, datanya juga contoh.</p>' : ''}
      <div class="kepala-baris">${merek}
        <nav class="kepala-nav khusus-toko" aria-label="Utama">
          ${[['koleksi', 'Koleksi'], ['lookbook', 'Lookbook'], ['tentang', 'Tentang']].map(([r, n]) => tautan([r, n, 'class="lebar-saja"'])).join('')}
          <button type="button" class="hp-saja" id="buka-menu" aria-haspopup="dialog">Menu</button>
          <a href="#keranjang"><span>Keranjang<span id="jumlah-keranjang"></span></span></a>
        </nav>
        <div class="kepala-nav khusus-checkout">${tautan(['keranjang', 'Kembali ke keranjang', 'class="bergaris"'])}</div>
        <div class="kepala-nav khusus-admin">${tautan(['beranda', 'Lihat toko', 'class="bergaris"'])}</div>
      </div>
      <nav class="nav-admin" data-suhu="malam" aria-label="Pengelola">
        ${[['admin', 'Tugas'], ['admin-pesanan', 'Pesanan'], ['admin-produk', 'Produk'], ['admin-stok', 'Stok']].map(tautan).join('')}
      </nav>`;

    const sosmed = [['Instagram', BRAND.instagram], ['TikTok', BRAND.tiktok], ['Email', BRAND.email && 'mailto:' + BRAND.email]].filter(([, alamat]) => alamat)
      .map(([nama, alamat]) => `<a href="${esc(alamat)}" target="_blank" rel="noopener">${nama}</a>`).join('');
    $('#kaki').innerHTML = `
      <p class="kaki-merek">${namaBrandHtml()}</p>
      <div class="kaki-isi">
        <nav aria-label="Belanja"><h2>Belanja</h2>${tautan(['koleksi', 'Koleksi'])}<span data-rak></span>${tautan(['lookbook', 'Lookbook'])}</nav>
        <nav aria-label="Bantuan"><h2>Bantuan</h2>${[['faq', 'Pertanyaan umum'], ['panduan-ukuran', 'Panduan ukuran'], ['kontak', 'Kontak']].map(tautan).join('')}</nav>
        <div><h2>Balas WA</h2><p>${esc(BRAND.jam_balas).replace(/ (\S+)$/, '&nbsp;$1')}</p>${waToko('Tanya lewat WA')}${sosmed}</div>
        <p>Dikirim dari ${esc(BRAND.kota_asal)}. Salah ukuran boleh ditukar ${BRAND.hari_tukar} hari setelah sampai.</p>
      </div>
      ${contoh ? `<p class="kaki-bawah redup">Foto: Unsplash, untuk contoh. ${tautan(['admin', 'Admin (contoh)'])}</p>` : ''}`;

    // Menu HP. Di ujung <body>, supaya `dialog` pertama di dokumen tetap milik halamannya.
    document.body.insertAdjacentHTML('beforeend', `
      <dialog class="menu" id="menu" data-suhu="marka" aria-label="Menu">
        <div class="kepala-baris">${merek}
          <div class="kepala-nav"><button type="button" data-tutup autofocus>Tutup</button><a href="#keranjang"><span>Keranjang<span data-jumlah></span></span></a></div></div>
        <nav class="menu-besar" aria-label="Menu">${tautan(['koleksi', 'Koleksi'])}<span data-rak></span>${[['lookbook', 'Lookbook'], ['tentang', 'Tentang'], ['kontak', 'Kontak']].map(tautan).join('')}</nav>
        <nav class="menu-kecil" aria-label="Bantuan">${[['faq', 'Pertanyaan umum'], ['panduan-ukuran', 'Panduan ukuran']].map(tautan).join('')}${waToko('Tanya lewat WA', undefined, '')}</nav>
      </dialog>`);
    const menu = $('#menu');
    $('#buka-menu').addEventListener('click', () => {
      menu.style.paddingTop = Math.max(0, $('.kepala-baris').getBoundingClientRect().top) + 'px'; // "Tutup" tepat di tempat "Menu"
      menu.showModal();
    });
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.close(); });

    // Hurufnya baru tampak setelah termuat (font-display: block), jadi ukurannya tidak terlihat berganti.
    document.fonts.load('800 1em Anybody').then(ukurMerek, ukurMerek);

    // Rak dari data: koleksi yang punya suhu. Gagal dimuat: menunya tetap jalan tanpa rak.
    Api.daftarKelompok().then(({ koleksi }) => $$('[data-rak]').forEach((el) => {
      el.outerHTML = koleksi.filter((k) => k.suhu).map((k) => tautan([`koleksi-${k.slug}`, k.nama, `data-lebar="${esc(k.suhu)}"`])).join('');
      tandai();
    })).catch(() => {});

    let tadi = Keranjang.jumlah();
    const hitung = () => {
      const n = Keranjang.jumlah(), isi = n ? ` ${n}<span class="hanya-pembaca"> barang</span>` : '';
      $('#jumlah-keranjang').innerHTML = n > tadi ? `<b>${isi}</b>` : isi; // elemen baru = hurufnya melebar sekali
      $('[data-jumlah]', menu).textContent = n ? ' ' + n : '';
      tadi = n;
    };
    hitung();
    document.addEventListener('keranjang', hitung);

    // Halaman yang sama: page. Induknya (rak dan kategori di bawah Koleksi): true.
    let sini = {};
    const tandai = () => $$('nav a').forEach((a) => {
      const { nama, param } = sini, induk = nama === 'kategori' ? 'koleksi' : nama;
      const nilai = a.hash === `#${nama}${param ? '-' + param : ''}` ? 'page' : a.hash === '#' + induk && 'true';
      if (nilai) a.setAttribute('aria-current', nilai); else a.removeAttribute('aria-current');
    });
    document.addEventListener('pindah', (e) => { sini = e.detail; tandai(); menu.close(); }); // menu ikut tertutup oleh tombol Kembali
  },
};

// #beranda. Delapan bagian, susunannya sengaja berbeda-beda (ARAH-DESAIN.md 9.1).
// Teksnya dari konten_halaman 'beranda-...'. Bagian yang isinya belum ada tidak digambar.
(() => {
  const tautanKonten = (k, kelas) => k.tautan_teks ? `<a class="${kelas}" href="${esc(k.tautan_tujuan)}">${esc(k.tautan_teks)}</a>` : '';

  // 'Di luar 33°|Di dalam 18°': tiap kata satu <span>, supaya baris dan lebar hurufnya diatur CSS. Tanpa |: judul biasa.
  const kata = (teks) => teks.trim().split(/\s+/).map((k) => `<span>${esc(k).replace('°', '<span class="derajat">°</span>')}</span>`).join(' ');
  const judulPembuka = (judul) => {
    const [terik, teduh] = judul.split('|');
    const huruf = Math.max(...(teduh || '').split(/\s+/).map((k) => k.length)); // kata terpanjang menentukan ukuran di lajur sempit
    return teduh
      ? `<h1 class="hero-judul"><span class="hero-terik" data-suhu="marka"><span class="judul">${kata(terik)}</span></span> <span class="hero-teduh" data-suhu="teduh" style="--huruf: ${huruf}"><span class="judul">${kata(teduh)}</span></span></h1>`
      : `<div class="hero-judul polos" data-suhu="marka">${judulHalaman(terik)}</div>`;
  };

  // Kalimat menurut jam perangkat: kunci dengan angka terbesar yang tidak melebihi jam sekarang, sebelum yang pertama memakai yang terakhir.
  const barisJam = (konten) => {
    const jam = konten.filter((k) => k.kunci.startsWith('beranda-jam-')), kini = new Date();
    const k = jam.findLast((x) => +x.kunci.slice(-2) <= kini.getHours()) || jam.at(-1);
    return k ? `<p class="jam tepi" data-suhu="malam"><b>${[kini.getHours(), kini.getMinutes()].map((n) => String(n).padStart(2, '0')).join('.')}</b> ${esc(k.isi)}</p>` : '';
  };

  // 'Rak terik' menjadi 'rak terik' di tengah kalimat; nama diri seperti 'Rilis Lebaran' dibiarkan.
  const sebut = (nama) => /[A-Z]/.test(nama.slice(1)) ? nama : nama.toLowerCase();
  const semua = (r) => `<a class="tautan" href="#${r.rute}">Semua di ${esc(sebut(r.nama))}, ${r.jumlah} barang</a>`;

  const rakTerik = (r) => `<section class="rak-terik tepi">
    <div class="rak-kepala"><h2 class="judul judul-2">${esc(r.nama)}</h2><p>${esc(r.deskripsi)}</p></div>
    <div class="petak">${r.produk.map((p, i) => kartuProduk(p, { besar: !i })).join('')}</div>
    ${semua(r)}</section>`;

  const rakTeduh = (r) => `<section class="rak-teduh" data-suhu="teduh">
    <div class="rak-teduh-foto">${bingkai(r.foto)}</div>
    <div class="rak-teduh-isi">
      <h2 class="judul">${esc(r.nama)}</h2><p>${esc(r.deskripsi)}</p>
      <div class="rak-teduh-daftar"><ul class="daftar-barang">${r.produk.map(barisProduk).join('')}</ul>${semua(r)}</div>
    </div></section>`;

  const bagianKategori = (k, kategori) => `<section class="kategori tepi">
    <h2 class="judul judul-2">${esc(k?.judul || 'Kategori')}</h2>
    <ul>${kategori.map((x) => `<li><a href="#kategori-${x.slug}"><span>${esc(x.nama)}</span><small>${x.jumlah}<span class="hanya-pembaca"> barang</span></small></a>
      ${bingkai(x.foto && { ...x.foto, teks_alt: '' })}</li>`).join('')}</ul></section>`;

  const potongan = (k) => `<section class="potongan">
    ${k.foto.slice(0, 2).map((f) => bingkai(f)).join('')}
    <div class="potongan-teks" data-suhu="malam"><h2 class="judul">${esc(k.judul)}</h2><p>${esc(k.isi)}</p>${tautanKonten(k, 'tautan')}</div></section>`;

  const cuplikanLookbook = (k) => `<section class="hari">
    ${bingkai(k.foto[0])}
    <div class="hari-teks"><h2 class="judul">${esc(k.judul)}</h2><p>${esc(k.isi)}</p>${tautanKonten(k, 'tautan')}</div></section>`;

  const cuplikanTentang = (k) => `<section class="nama tepi">
    <div class="nama-teks"><h2 class="judul judul-2">${esc(k.judul)}</h2><p class="teks-besar">${esc(k.isi)}</p>${tautanKonten(k, 'tautan')}</div>
    ${bingkai(k.foto[0])}</section>`;

  // Lima barang unggulan yang ada stoknya. Tidak ada unggulan: yang terbaru (KT-BRD-04).
  async function isiRak(k) {
    const dari = k && { jenis: 'koleksi', slug: k.slug };
    const [unggulan, terbaru, { jumlah }] = await Promise.all([
      Api.daftarProduk({ dari, unggulan: true, tersedia: true, batas: 5 }),
      Api.daftarProduk({ dari, urut: 'terbaru', tersedia: true, batas: 5 }), Api.daftarProduk({ dari })]);
    return { nama: k?.nama || 'Koleksi', deskripsi: k?.deskripsi, foto: k?.foto[0], rute: k ? 'koleksi-' + k.slug : 'koleksi', jumlah,
      produk: (unggulan.jumlah ? unggulan : terbaru).produk };
  }

  halaman('beranda', {
    judul: BRAND.slogan,
    async muat() {
      const [konten, { kategori, koleksi }] = await Promise.all([Api.ambilKonten('beranda'), Api.daftarKelompok()]);
      const k = (suhu) => koleksi.find((x) => x.suhu === suhu);
      // Tanpa rak terik, tempatnya diisi semua barang: beranda selalu menampilkan barang.
      const [terik, teduh] = await Promise.all([isiRak(k('terik')), k('teduh') && isiRak(k('teduh'))]);
      return { konten, kategori, terik, teduh };
    },
    tampil({ konten, kategori, terik, teduh }) {
      const isi = Object.fromEntries(konten.map((k) => [k.kunci.replace('beranda-', ''), k])), { pembuka } = isi;
      return `<section class="hero">
          ${judulPembuka(pembuka.judul)}
          <div class="hero-foto">${gambar(pembuka.foto[0], { segera: true })}</div>
          <div class="hero-ajak" data-suhu="teduh"><p>${esc(pembuka.isi)}</p>${tautanKonten(pembuka, 'tombol')}</div>
        </section>
        ${barisJam(konten)}
        ${terik.produk.length ? rakTerik(terik) : ''}
        ${teduh?.produk.length ? rakTeduh(teduh) : ''}
        ${bagianKategori(isi.kategori, kategori)}
        ${isi.potongan ? potongan(isi.potongan) : ''}
        ${isi.lookbook ? cuplikanLookbook(isi.lookbook) : ''}
        ${isi.tentang ? cuplikanTentang(isi.tentang) : ''}`;
    },
  });
})();

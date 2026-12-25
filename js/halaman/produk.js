// #produk-<slug>
(() => {
  const warnaBarang = (p, id) => p.warna.find((w) => w.id === id).nama;
  const kecil = (teks) => teks.toLowerCase();
  const varianWarna = (p, warna_id) => p.varian.filter((v) => v.warna_id === warna_id);

  // Foto warna itu dan foto umum. Warna yang tidak punya keduanya memakai semua foto barang.
  function galeri(p, warna_id) {
    const milik = p.foto.filter((f) => f.warna_id === warna_id || !f.warna_id), foto = milik.length ? milik : p.foto;
    return `<div class="galeri-geser" role="region" aria-label="Foto ${esc(p.nama)}">${(foto.length ? foto : [null]).map((f, i) => bingkai(f, { segera: !i })).join('')}</div>
      ${foto.length > 1 ? `<p class="galeri-nomor" aria-hidden="true"><span>1</span> / ${foto.length}</p>` : ''}`;
  }

  const ukuranHtml = (p, warna_id, terpilih) => pilihUkuran(varianWarna(p, warna_id), { terpilih,
    ekor: p.panduan_ukuran ? '<button type="button" class="tautan" data-buka="tabel-ukuran">Tabel ukuran</button>' : '' });

  // Dua ukuran di tengah: yang paling sering bikin ragu
  const ragu = ({ ukuran, panduan_ukuran }) => {
    const i = Math.max(1, Math.floor(ukuran.length / 2));
    return ukuran.length > 1 && panduan_ukuran ? ` Ragu ${esc(ukuran[i - 1])} atau ${esc(ukuran[i])}? Ukur baju yang paling sering kamu pakai, lalu cocokkan.` : '';
  };

  halaman('produk', {
    param: true,
    judul: (d) => d.p.nama,
    suhu: (d) => d.p.suhu,
    async muat(slug) {
      const p = await Api.ambilProduk(slug);
      const lain = await Api.daftarProduk({ kategori: [p.kategori.slug], kecuali: p.id, batas: 4 });
      return { p, lain: lain.produk };
    },
    tampil: ({ p, lain }) => {
      const warna = p.warna[0], bahan = [p.bahan, p.perawatan].filter(Boolean);
      return `<div class="produk">
        <div class="galeri">${galeri(p, warna.id)}</div>
        <form class="beli">
          <div class="beli-atas"><h1 class="judul nama ${p.nama.length > 28 || /\S{12}/.test(p.nama) ? 'panjang' : ''}">${esc(p.nama)}</h1><p class="harga">${rupiah(p.harga)}</p>
            ${p.deskripsi ? `<p class="deskripsi">${esc(p.deskripsi)}</p>` : ''}</div>
          ${pilihWarna(p, warna.id)}
          <div data-isi="ukuran">${ukuranHtml(p, warna.id)}</div>
          ${p.habis ? `<p class="habis-semua"><b class="habis-teks">Habis semua ukuran.</b> <a class="tautan" href="#kategori-${p.kategori.slug}">Lihat ${esc(kecil(p.kategori.nama))} lain</a></p>` : ''}
          ${barisBeli(p, warna.nama)}
          ${p.habis ? '' : `<p class="janji redup">Salah ukuran boleh ditukar ${BRAND.hari_tukar} hari setelah barang sampai.${ragu(p)}</p>`}
        </form>
        <div class="rincian">
          ${bahan.length ? lipatan('Bahan dan perawatan', bahan.map((b) => `<p>${esc(b)}</p>`).join(''), true) : ''}
          ${lipatan('Kirim dan tukar', `<p>Dikirim dari ${esc(BRAND.kota_asal)} setelah pembayaran kami cek di jam kerja. Ongkir muncul di checkout begitu provinsinya dipilih, sebelum kamu membayar apa pun.</p>
            <p>Tukar ukuran: kabari lewat WA paling lambat ${BRAND.hari_tukar} hari setelah sampai, label masih terpasang, belum dicuci. Ongkir penukaran dari pembeli.</p>`)}
          ${p.info_model ? lipatan('Info model', `<p>${esc(p.info_model)}</p>`) : ''}
        </div>
      </div>
      ${lain.length ? `<section class="lain tepi"><h2 class="judul-3">Dari kategori yang sama</h2><ul class="daftar-barang">${lain.map(barisProduk).join('')}</ul></section>` : ''}
      ${p.panduan_ukuran ? dialogHtml('tabel-ukuran', 'Tabel ukuran', `${penandaContoh('Ukuran contoh')}${tabelUkuran(p.panduan_ukuran)}${caraUkur(p.panduan_ukuran)}
        <a class="tautan" href="#panduan-ukuran-${p.panduan_ukuran.id}">Semua tabel ukuran</a>`, { kelas: 'laci' }) : ''}`;
    },
    pasang(akar, { data: { p }, sinyal }) {
      const form = $('form', akar), wadah = $('.galeri', akar);
      const terpilih = () => p.varian.find((v) => v.id === isian(form).varian_id);

      // Nomor foto mengikuti geseran. Foto yang bisa digeser juga bisa digeser dengan panah.
      const siapGaleri = () => {
        const geser = $('.galeri-geser', wadah), nomor = $('.galeri-nomor span', wadah);
        geser.toggleAttribute('tabindex', geser.scrollWidth > geser.clientWidth + 1);
        if (geser.hasAttribute('tabindex')) geser.tabIndex = 0;
        geser.addEventListener('scroll', () => {
          const foto = [...geser.children], tengah = geser.scrollLeft + geser.clientWidth / 2;
          nomor.textContent = foto.findLastIndex((f) => f.offsetLeft <= tengah) + 1;
        }, { signal: sinyal, passive: true });
      };
      siapGaleri();

      form.addEventListener('change', (e) => {
        const { warna_id } = isian(form);
        if (e.target.name === 'warna_id') {
          const lama = terpilih(), baru = lama && varianWarna(p, warna_id).find((v) => v.ukuran === lama.ukuran);
          const warna = kecil(warnaBarang(p, warna_id));
          wadah.innerHTML = galeri(p, warna_id);
          siapGaleri();
          $('[data-isi=warna]', form).textContent = warnaBarang(p, warna_id);
          $('[data-isi=ukuran]', form).innerHTML = ukuranHtml(p, warna_id, baru?.tersedia && baru.id);
          if (lama && !baru?.tersedia) $('#salah-varian_id', form).textContent = `${lama.ukuran === 'All size' ? '' : 'Ukuran '}${sebutUkuran(lama.ukuran, true)} habis untuk warna ${warna}. Pilih ukuran lain.`;
        } else tandaiSalah(form); // ukuran sudah dipilih: pesannya tidak berlaku lagi
        const v = terpilih();
        $('.wa-barang', form).outerHTML = waBarang(p, warnaBarang(p, warna_id), v?.ukuran);
      }, { signal: sinyal });

      form.addEventListener('kirim', () => {
        const v = terpilih(), { warna_id } = isian(form), warna = kecil(warnaBarang(p, warna_id));
        if (!v) return tandaiSalah(form, { varian_id: varianWarna(p, warna_id).some((x) => x.tersedia) ? 'Pilih ukuran dulu' : `Warna ${warna} habis semua ukuran. Pilih warna lain.` });
        kabar(Keranjang.tambah(v.id, 1, v.tersedia) ? `${p.nama}, ${warna}, ${sebutUkuran(v.ukuran)} masuk keranjang.` : 'Semua stok barang ini sudah ada di keranjangmu.',
          [['Lihat keranjang', 'keranjang'], ['Checkout', 'checkout']]);
      }, { signal: sinyal });
    },
  });
})();

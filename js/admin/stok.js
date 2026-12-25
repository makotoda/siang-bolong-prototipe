// #admin-stok. Halaman ini tidak pernah digambar ulang seluruhnya: pencarian mengganti isi daftar, simpan stok hanya mengganti selnya.
// Satu varian = satu <tr>, lalu CSS menjajarkannya per warna: dua sebaris di HP, empat di desktop.
(() => {
  const saring = { teks: '', keadaan: '' };

  const peringatan = (v) => v.stok < v.dipesan ? `Stok ${v.stok}, tetapi ${v.dipesan} sudah dipesan. ${v.dipesan - v.stok} barang tidak akan terpenuhi.` : '';
  const sel = (v) => {
    const nama = `${esc(v.nama_produk)}, ${esc(v.nama_warna.toLowerCase())}, ${esc(sebutUkuran(v.ukuran))}`;
    // Tombol − dan + di luar urutan Tab: dari papan ketik cukup panah atas dan bawah di isiannya, dan Tab langsung ke ukuran berikutnya.
    return `<tr role="row" data-keadaan="${v.aktif ? v.keadaan : 'mati'}"><th role="rowheader" scope="row">${esc(sebutUkuran(v.ukuran, true))}</th>
      <td role="cell" class="pengatur"><button type="button" tabindex="-1" data-geser="-1" aria-label="Kurangi stok ${nama}">−</button><input inputmode="numeric" autocomplete="off" maxlength="6" id="stok-${v.id}" data-stok="${v.id}" ${v.stok > 999 ? 'data-panjang' : ''} value="${v.stok}" aria-label="Stok ${nama}"><button type="button" tabindex="-1" data-geser="1" aria-label="Tambah stok ${nama}">+</button></td>
      <td role="cell" class="ket"><span data-isi="dipesan">${v.dipesan}</span> dipesan, ${v.aktif ? `<span data-isi="tersedia">${v.tersedia}</span> bisa dijual` : 'tidak dijual'}</td>
      <td role="cell" class="salah" data-isi="peringatan">${peringatan(v)}</td></tr>`;
  };

  const kelompok = (daftar, kunci) => [...daftar.reduce((peta, v) => peta.set(v[kunci], [...(peta.get(v[kunci]) || []), v]), new Map()).values()];
  const isiDaftar = (daftar) => daftar.length ? kelompok(daftar, 'produk_id').map((milik) => [milik, kelompok(milik, 'warna_id')]).map(([milik, semuaWarna]) => `<section class="stok-barang ${semuaWarna.length > 1 ? '' : 'satu-warna'}">
      <div class="stok-nama">${bingkai(milik[0].foto && { ...milik[0].foto, teks_alt: '' })}<h2><a href="#admin-produk-${milik[0].produk_id}">${esc(milik[0].nama_produk)}</a></h2><p class="redup">${[semuaWarna.length > 1 ? '' : esc(milik[0].nama_warna), milik[0].tayang ? '' : 'Tidak tayang'].filter(Boolean).join('. ')}</p></div>
      <div class="stok-warna">${semuaWarna.map((warna) => `<table role="table" aria-label="${esc(milik[0].nama_produk)}, ${esc(warna[0].nama_warna)}"><caption>${esc(warna[0].nama_warna)}</caption><tbody role="rowgroup">${warna.map(sel).join('')}</tbody></table>`).join('')}</div></section>`).join('')
    : `<p class="kosong">${saring.teks.trim() ? `Tidak ada barang dengan "${esc(saring.teks.trim())}".` : saring.keadaan === 'habis' ? 'Tidak ada yang habis.' : 'Tidak ada yang menipis.'}</p>`;

  halaman('admin-stok', {
    suhu: 'netral',
    judul: 'Stok',
    muat: () => Api.admin.daftarStok(saring),
    tampil: (daftar) => `<form class="saringan" novalidate><div class="kepala-kerja tepi"><h1>Stok</h1>${Kelola.isianCari('cari-stok', 'Cari barang, warna, atau ukuran', saring.teks)}</div>
        <fieldset class="pilah tepi" id="saring-keadaan"><legend class="hanya-pembaca">Keadaan</legend>
          ${[['', 'Semua'], ['menipis', `Sisa 1 sampai ${BRAND.batas_stok_menipis}`], ['habis', 'Habis']].map(([n, t]) => `<label><input type="radio" name="keadaan" value="${n}" ${n === saring.keadaan ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset></form>
      <p class="hanya-pembaca" role="status" id="kabar-stok"></p>
      <div class="tepi" id="daftar-stok">${isiDaftar(daftar)}</div>`,
    pasang(akar, { sinyal }) {
      const form = $('form', akar), isi = $('#daftar-stok', akar);
      const cari = balasanTerakhir(sinyal, () => Api.admin.daftarStok(saring), (daftar) => { isi.innerHTML = isiDaftar(daftar); });
      form.addEventListener('input', () => { Object.assign(saring, isian(form)); cari(); }, { signal: sinyal });

      // Satu simpanan per sel pada satu waktu. Diubah lagi selagi menunggu: disimpan ulang setelahnya, jadi yang terakhir selalu menang.
      async function simpan(el) {
        el.antre = (el.antre || 0) + 1;
        if (el.antre > 1) return;
        while (el.antre) {
          const kali = el.antre, diketik = el.value, baris = el.closest('tr');
          try {
            const v = await Api.admin.ubahStok(el.dataset.stok, diketik);
            el.defaultValue = v.stok;
            for (const nama of ['dipesan', 'tersedia']) { const di = $(`[data-isi="${nama}"]`, baris); if (di) di.textContent = v[nama]; }
            $('[data-isi="peringatan"]', baris).textContent = peringatan(v);
            baris.dataset.keadaan = v.aktif ? v.keadaan : 'mati';
            el.animate([{ background: 'var(--rimbun-muda)', color: 'var(--kapur)' }, {}], { duration: 180, easing: 'steps(1)' });
            $('#kabar-stok', akar)?.replaceChildren(`${el.getAttribute('aria-label')}: ${v.stok}. Tersimpan. ${peringatan(v)}`);
          } catch (g) { kabar(g.message); }
          // Yang ditolak kembali ke semula. Kalau isian ini sudah diketik lagi selagi menunggu, ketikannya dibiarkan.
          if (el.value === diketik) el.value = el.defaultValue;
          el.toggleAttribute('data-panjang', el.value.length > 3);
          el.antre -= kali;
        }
      }
      const geser = (el, n) => {
        el.value = Math.min(99999, Math.max(0, (bacaStok(el.value) ?? +el.defaultValue) + n));
        if (el.value !== el.defaultValue || el.antre) simpan(el);
      };
      // Tersimpan sendiri .6 detik setelah ketikan terakhir, dan seketika bila halamannya ditinggalkan selagi mengetik.
      // Isian kosong atau setengah jadi dibiarkan: baru ditolak saat isiannya ditinggalkan (change).
      let jeda;
      const susul = () => {
        clearTimeout(jeda);
        const el = document.activeElement;
        if (isi.contains(el) && el.dataset.stok && el.value !== el.defaultValue && bacaStok(el.value) !== null) simpan(el);
      };
      isi.addEventListener('input', (e) => { e.target.toggleAttribute('data-panjang', e.target.value.length > 3); clearTimeout(jeda); jeda = setTimeout(susul, 600); }, { signal: sinyal });
      addEventListener('popstate', susul, { signal: sinyal }); // pindah rute dan Kembali; popstate selalu mendahului hashchange milik router
      addEventListener('pagehide', susul, { signal: sinyal });
      isi.addEventListener('change', (e) => { clearTimeout(jeda); if (e.target.value !== e.target.defaultValue || e.target.antre) simpan(e.target); }, { signal: sinyal });
      isi.addEventListener('focusin', (e) => { if (e.target.dataset.stok) e.target.select(); }, { signal: sinyal });
      isi.addEventListener('keydown', (e) => {
        const n = { ArrowUp: 1, ArrowDown: -1 }[e.key];
        if (n && e.target.dataset.stok) { e.preventDefault(); geser(e.target, n); }
        if (e.key === 'Enter' && e.target.dataset.stok) e.target.blur();
      }, { signal: sinyal });
      isi.addEventListener('click', (e) => {
        const tombol = e.target.closest('[data-geser]');
        if (tombol) geser($('input', tombol.closest('tr')), +tombol.dataset.geser);
      }, { signal: sinyal });
    },
  });
})();

// LAPISAN DATA. Satu-satunya jalan halaman membaca dan mengubah data.
// Naik ke back end = isi tiap fungsi di sini diganti fetch(); nama, parameter, hasil, dan galatnya tetap.
// Kontrak lengkap: docs/ARSITEKTUR.md bagian 4. Semua fungsi async dan hasilnya salinan, aman diubah halaman.

const Api = (() => {
  // ---------- "Basis data" sementara: data contoh + perubahan yang tersimpan di perangkat ini ----------

  // Data contoh berubah -> simpanan lama dibuang. Kolom waktu diabaikan karena selalu bergerak.
  const teksAwal = JSON.stringify(DATA, (k, v) => /pada$/.test(k) ? 0 : v);
  const sidik = [...teksAwal].reduce((n, c) => (n * 31 + c.charCodeAt(0)) | 0, 0);

  function buka() {
    const simpanan = Simpan.baca('data', null);
    const lama = simpanan?.sidik === sidik;
    const d = lama ? simpanan.isi : structuredClone(DATA);
    const kini = d.pesanan.map((p) => pesananKini(p));
    const berubah = kini.some((p, i) => p !== d.pesanan[i]);
    d.pesanan = kini;
    // Boleh gagal (ruang penuh): status ini dihitung lagi setiap dibaca.
    if (lama && berubah) try { simpan(d); } catch { /* sengaja */ }
    return d;
  }
  const simpan = (d, ketat = true) => Simpan.tulis('data', { sidik, isi: d }, ketat);

  const cari = (daftar, nilai, sebutan, kolom = 'id') => {
    const hasil = daftar.find((x) => x[kolom] === nilai);
    if (!hasil) throw galat('TIDAK_DITEMUKAN', sebutan + ' tidak ditemukan');
    return hasil;
  };
  const urut = (daftar) => [...daftar].sort((a, b) => a.urutan - b.urutan);
  const urutUkuran = (daftar) => [...new Set(daftar)].sort((a, b) => BRAND.urutan_ukuran.indexOf(a) - BRAND.urutan_ukuran.indexOf(b));
  const fotoMilik = (d, jenis, id) => urut(d.foto.filter((f) => f.pemilik_jenis === jenis && f.pemilik_id === id));
  const varianMilik = (d, id) => d.varian.filter((v) => v.produk_id === id);
  // Foto warna itu, lalu foto umum, lalu foto apa pun
  const fotoVarian = (foto, warna_id) => foto.find((f) => f.warna_id === warna_id) || foto.find((f) => !f.warna_id) || foto[0] || null;

  const sebutBarang = (daftar) => daftar.map((b) => [b.nama_produk, b.nama_warna, b.ukuran && sebutUkuran(b.ukuran)].filter(Boolean).join(', ')).join('; ');

  // Pesanan yang keluar dari lapisan ini: tiap item membawa `foto` yang dibaca dari katalog, tidak ikut tersimpan.
  const keluar = (d, p) => ({ ...p, item: p.item.map((i) => ({ ...i,
    foto: fotoVarian(fotoMilik(d, 'produk', i.produk_id), d.varian.find((v) => v.id === i.varian_id).warna_id) })) });

  // Suhu tampilan ('terik' | 'teduh') diambil dari koleksi tayang pertama yang punya. null: brand ini tidak memakainya.
  const suhuKoleksi = (d, cocok) => urut(d.koleksi.filter((k) => k.tayang && k.suhu && cocok(k)))[0]?.suhu ?? null;

  function ringkas(d, dipesan, p) {
    const varian = varianMilik(d, p.id).filter((v) => v.aktif);
    const k = d.kategori.find((x) => x.id === p.kategori_id);
    return {
      id: p.id, slug: p.slug, nama: p.nama, harga: hargaVarian(p), unggulan: p.unggulan, tayang: p.tayang, dibuat_pada: p.dibuat_pada,
      kategori: { id: k.id, slug: k.slug, nama: k.nama },
      warna: p.warna.filter((w) => varian.some((v) => v.warna_id === w.id)),
      foto: fotoMilik(d, 'produk', p.id), suhu: suhuKoleksi(d, (k) => k.produk_ids.includes(p.id)),
      tersedia: varian.reduce((n, v) => n + hitungTersedia(v, dipesan), 0),
      habis: varian.every((v) => !hitungTersedia(v, dipesan)),
    };
  }

  // Titik sambung layanan kurir (TS-04): tujuan dan berat masuk, daftar kurir dan tarif keluar, termurah dulu.
  function cariOngkir(d, { provinsi }, berat_gram) {
    const wilayah = d.wilayah_ongkir.find((w) => w.provinsi.includes(provinsi));
    if (!wilayah) return [];
    return d.tarif_ongkir.filter((t) => t.wilayah_id === wilayah.id).flatMap((t) => {
      const k = d.kurir.find((x) => x.id === t.kurir_id && x.aktif);
      return k ? [{ kurir_id: k.id, nama_kurir: `${k.nama} ${k.layanan}`, wilayah_id: wilayah.id, ongkir: hitungOngkir(t.harga_per_kg, berat_gram), estimasi: t.estimasi }] : [];
    }).sort((a, b) => a.ongkir - b.ongkir);
  }

  function hitungBaris(d, item) {
    if (item.some((i) => !Number.isInteger(i.jumlah) || i.jumlah < 1)) throw galat('ISIAN_SALAH', 'Jumlah barang harus angka bulat, minimal 1');
    if (new Set(item.map((i) => i.varian_id)).size < item.length) throw galat('ISIAN_SALAH', 'Ada barang yang tertulis dua kali');
    const dipesan = petaDipesan(d.pesanan);
    const baris = item.map(({ varian_id, jumlah: diminta }) => {
      const v = d.varian.find((x) => x.id === varian_id), p = v && d.produk.find((x) => x.id === v.produk_id);
      if (!p) return { varian_id, produk_id: null, slug: null, nama_produk: 'Barang ini', nama_warna: '', ukuran: '', sku: null, foto: null,
        harga_satuan: 0, jumlah: 0, jumlah_diminta: diminta, tersedia: 0, jumlah_harga: 0, masalah: 'tidak_dijual' };
      const dijual = p.tayang && v.aktif, tersedia = dijual ? hitungTersedia(v, dipesan) : 0;
      const jumlah = Math.min(diminta, tersedia), harga_satuan = hargaVarian(p, v);
      return {
        varian_id, produk_id: p.id, slug: p.slug, nama_produk: p.nama, nama_warna: p.warna.find((w) => w.id === v.warna_id).nama, ukuran: v.ukuran, sku: v.sku,
        foto: fotoVarian(fotoMilik(d, 'produk', p.id), v.warna_id), harga_satuan, jumlah, jumlah_diminta: diminta, tersedia,
        jumlah_harga: harga_satuan * jumlah, masalah: !dijual ? 'tidak_dijual' : !tersedia ? 'habis' : jumlah < diminta ? 'dikurangi' : null,
      };
    });
    const jumlahkan = (fn) => baris.reduce((n, b) => n + fn(b), 0);
    return {
      baris, jumlah_barang: jumlahkan((b) => b.jumlah), subtotal: jumlahkan((b) => b.jumlah_harga),
      berat_gram: jumlahkan((b) => b.jumlah && b.jumlah * d.produk.find((p) => p.id === b.produk_id).berat_gram),
      bisa_checkout: baris.length > 0 && baris.every((b) => b.jumlah > 0),
    };
  }

  function periksaPenerima(d, isi) {
    const bersih = { kecamatan: null, kode_pos: null }, salah = {};
    for (const f of TAHAP.isian_penerima) {
      const teks = String(isi?.[f.nama] ?? '').trim();
      bersih[f.nama] = f.nama === 'nomor_wa' ? normalWa(teks) : teks;
      const sah = f.nama === 'nomor_wa' ? bersih.nomor_wa
        : f.nama === 'provinsi' ? d.wilayah_ongkir.some((w) => w.provinsi.includes(teks))
          : bersihWa(teks).length >= f.min && teks.length <= f.maks; // '**' menjadi kosong di pesan WA
      if (!sah) salah[f.nama] = f.salah;
    }
    return { bersih, salah };
  }

  // ---------- Toko ----------

  const toko = {
    daftarProduk(saring = {}) {
      const d = buka(), dipesan = petaDipesan(d.pesanan);
      let kelompok = null, kurasi = null, dasar = d.produk.filter((p) => p.tayang);
      if (saring.dari) {
        const { jenis, slug } = saring.dari;
        const k = jenis === 'kategori' ? cari(d.kategori, slug, 'Kategori', 'slug') : cari(d.koleksi.filter((x) => x.tayang), slug, 'Koleksi', 'slug');
        kelompok = { jenis, slug, nama: k.nama, deskripsi: k.deskripsi ?? null, suhu: k.suhu ?? null };
        if (jenis === 'koleksi') kurasi = k.produk_ids;
        dasar = dasar.filter((p) => jenis === 'kategori' ? p.kategori_id === k.id : k.produk_ids.includes(p.id));
      }
      // Satu varian harus memenuhi ukuran DAN warna sekaligus (KT-KOL-03). Memilih ukuran berarti harus tersedia.
      const isi = (daftar) => daftar?.length ? daftar : null;
      const kategori = isi(saring.kategori), ukuran = isi(saring.ukuran), warna = isi(saring.warna);
      const keluarga = (p, v) => p.warna.find((w) => w.id === v.warna_id).keluarga_warna;
      let hasil = dasar.filter((p) => (!kategori || kategori.includes(d.kategori.find((k) => k.id === p.kategori_id).slug))
        && (!saring.unggulan || p.unggulan) && p.id !== saring.kecuali
        && (!(ukuran || warna || saring.tersedia) || varianMilik(d, p.id).some((v) => v.aktif
          && (!ukuran || ukuran.includes(v.ukuran)) && (!warna || warna.includes(keluarga(p, v)))
          && (!(ukuran || saring.tersedia) || hitungTersedia(v, dipesan)))));
      hasil = hasil.map((p) => ringkas(d, dipesan, p));
      // Tanpa `urut`: koleksi memakai urutan pilihan pengelola (produk_ids), selain itu terbaru.
      const banding = { harga_rendah: (a, b) => a.harga - b.harga, harga_tinggi: (a, b) => b.harga - a.harga }[saring.urut]
        || (!saring.urut && kurasi && ((a, b) => kurasi.indexOf(a.id) - kurasi.indexOf(b.id)))
        || ((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada));
      hasil.sort((a, b) => a.habis - b.habis || banding(a, b));

      const varianDasar = dasar.flatMap((p) => varianMilik(d, p.id).filter((v) => v.aktif).map((v) => ({ ukuran: v.ukuran, warna: keluarga(p, v) })));
      return {
        kelompok, jumlah: hasil.length, produk: hasil.slice(0, saring.batas || undefined),
        pilihan: {
          kategori: urut(d.kategori).filter((k) => dasar.some((p) => p.kategori_id === k.id)).map((k) => ({ nilai: k.slug, nama: k.nama })),
          ukuran: urutUkuran(varianDasar.map((v) => v.ukuran)).map((u) => ({ nilai: u, nama: u })),
          warna: [...new Set(varianDasar.map((v) => v.warna))].sort().map((w) => ({ nilai: w, nama: w[0].toUpperCase() + w.slice(1) })),
        },
      };
    },

    ambilProduk(slug) {
      const d = buka(), dipesan = petaDipesan(d.pesanan);
      const p = cari(d.produk.filter((x) => x.tayang), slug, 'Produk', 'slug');
      const kategori = d.kategori.find((k) => k.id === p.kategori_id);
      const varian = varianMilik(d, p.id).filter((v) => v.aktif);
      return {
        ...ringkas(d, dipesan, p), deskripsi: p.deskripsi, bahan: p.bahan, info_model: p.info_model,
        perawatan: p.perawatan || kategori.perawatan_bawaan || null,
        panduan_ukuran: d.panduan_ukuran.find((x) => x.id === (p.panduan_ukuran_id || kategori.panduan_ukuran_id)) || null,
        ukuran: urutUkuran(varian.map((v) => v.ukuran)),
        varian: varian.map((v) => ({ id: v.id, warna_id: v.warna_id, ukuran: v.ukuran, harga: hargaVarian(p, v), tersedia: hitungTersedia(v, dipesan) })),
      };
    },

    // Kategori yang punya produk tayang, dan koleksi tayang (terbaru dulu)
    daftarKelompok() {
      const d = buka(), tayang = d.produk.filter((p) => p.tayang);
      return {
        kategori: urut(d.kategori).map((k) => {
          const isi = tayang.filter((p) => p.kategori_id === k.id);
          return { jenis: 'kategori', slug: k.slug, nama: k.nama, jumlah: isi.length, foto: isi.length ? fotoMilik(d, 'produk', isi[0].id)[0] || null : null };
        }).filter((k) => k.jumlah),
        koleksi: d.koleksi.filter((k) => k.tayang).sort((a, b) => b.rilis_pada.localeCompare(a.rilis_pada))
          .map((k) => ({ jenis: 'koleksi', slug: k.slug, nama: k.nama, deskripsi: k.deskripsi, suhu: k.suhu ?? null, rilis_pada: k.rilis_pada, foto: fotoMilik(d, 'koleksi', k.id) })),
      };
    },

    daftarPanduanUkuran() {
      const d = buka();
      const terpakai = d.produk.filter((p) => p.tayang).map((p) => p.panduan_ukuran_id || d.kategori.find((k) => k.id === p.kategori_id).panduan_ukuran_id);
      return d.panduan_ukuran.filter((x) => terpakai.includes(x.id));
    },

    daftarLookbook() {
      const d = buka(), dipesan = petaDipesan(d.pesanan);
      return urut(d.lookbook.filter((l) => l.tayang)).map((l) => ({
        ...l, foto: fotoMilik(d, 'lookbook', l.id), suhu: suhuKoleksi(d, (k) => k.id === l.koleksi_id),
        produk: l.produk_ids.map((id) => d.produk.find((p) => p.id === id)).filter((p) => p?.tayang).map((p) => ringkas(d, dipesan, p)),
      }));
    },

    // Angka kebijakan di jawaban selalu dari BRAND (KT-FAQ-02)
    daftarFaq: () => urut(buka().faq).map((f) => ({ ...f, jawab: isiTemplat(f.jawab, BRAND) })),

    // 'tentang' -> semua konten berkunci 'tentang-...', sesuai urutan di data, masing-masing dengan fotonya
    ambilKonten(awalan) {
      const d = buka();
      return d.konten_halaman.filter((k) => k.kunci.startsWith(awalan + '-')).map((k) => ({ ...k, foto: fotoMilik(d, 'halaman', k.kunci) }));
    },

    daftarProvinsi: () => buka().wilayah_ongkir.flatMap((w) => w.provinsi).sort(),

    // item: [{ varian_id, jumlah }]. Tujuan boleh kosong (halaman keranjang): ongkir dan total null.
    hitungKeranjang(item, { provinsi, kurir_id } = {}) {
      const d = buka(), h = hitungBaris(d, item);
      const kurir = provinsi ? cariOngkir(d, { provinsi }, h.berat_gram) : [];
      const dipilih = kurir.find((k) => k.kurir_id === kurir_id) || kurir[0] || null;
      return { ...h, kurir, kurir_id: dipilih?.kurir_id ?? null, ongkir: dipilih?.ongkir ?? null, total: dipilih ? h.subtotal + dipilih.ongkir : null };
    },

    // kunci_sekali: teks acak buatan halaman, sama untuk percobaan ulang -> pesanan yang sama, bukan pesanan kedua.
    // total: subtotal + ongkir yang dilihat pembeli. Berbeda dari hitungan sekarang (harga atau tarif berubah) -> TOTAL_BERUBAH.
    buatPesanan({ item, penerima, kurir_id, metode, total, kunci_sekali }) {
      const d = buka();
      const kembar = d.pesanan.find((p) => p.kunci_sekali && p.kunci_sekali === kunci_sekali);
      if (kembar) return keluar(d, kembar);

      const { bersih, salah } = periksaPenerima(d, penerima);
      const cara = TAHAP.metode_bayar.find((m) => m.id === metode);
      if (!cara) salah.metode = 'Pilih cara bayar';
      const h = hitungBaris(d, item);
      const kurir = cariOngkir(d, bersih, h.berat_gram).find((k) => k.kurir_id === kurir_id);
      if (!kurir) salah.kurir_id = 'Pilih kurir';
      if (Object.keys(salah).length) throw galat('ISIAN_SALAH', 'Masih ada isian yang perlu diperbaiki', salah);
      if (!item.length) throw galat('KERANJANG_KOSONG', 'Keranjang masih kosong');
      const kurang = h.baris.filter((b) => b.masalah);
      if (kurang.length) throw galat('STOK_KURANG', 'Stok berubah: ' + sebutBarang(kurang), kurang);

      const sekarang = Date.now(), dibuat_pada = new Date(sekarang).toISOString(), dasar = h.subtotal + kurir.ongkir;
      if (total !== dasar) throw galat('TOTAL_BERUBAH', 'Harga atau ongkir baru saja berubah. Periksa total yang baru, lalu tekan "Buat pesanan" lagi');
      // Apa pun statusnya, supaya pesanan baru tidak cocok dengan transfer lama di mutasi (5.6 nomor 1)
      const totalTerpakai = new Set(d.pesanan.filter((p) => p.pembayaran.metode === 'transfer_manual'
        && sekarang - Date.parse(p.dibuat_pada) < 14 * HARI).map((p) => p.total_bayar));
      const angka_unik = cara.angka_unik ? pilihAngkaUnik(dasar, totalTerpakai) : 0;
      let kode;
      do kode = BRAND.awalan_kode + '-' + acak(5); while (d.pesanan.some((p) => p.kode === kode));

      const pesanan = {
        id: idBaru('psn'), kode, kunci_sekali: kunci_sekali || null, status: 'menunggu_bayar', penerima: bersih,
        item: h.baris.map((b) => ({ varian_id: b.varian_id, produk_id: b.produk_id, nama_produk: b.nama_produk, nama_warna: b.nama_warna, ukuran: b.ukuran,
          sku: b.sku, harga_satuan: b.harga_satuan, jumlah: b.jumlah })),
        pengiriman: { kurir_id, nama_kurir: kurir.nama_kurir, wilayah_id: kurir.wilayah_id, berat_gram: h.berat_gram, estimasi: kurir.estimasi, nomor_resi: null, dikirim_pada: null },
        subtotal: h.subtotal, ongkir: kurir.ongkir, angka_unik, total_bayar: dasar + angka_unik,
        pembayaran: { metode, batas_bayar_pada: new Date(sekarang + BRAND.batas_bayar_jam * JAM).toISOString(),
          tujuan: metode === 'transfer_manual' ? { ...BRAND.rekening[0] } : {}, // va/qris: diisi server
          dibayar_pada: null, diverifikasi_oleh: null, referensi_luar: null, dana_dikembalikan_pada: null },
        alasan_batal: null, riwayat_status: [{ status: 'menunggu_bayar', pada: dibuat_pada, oleh: 'pembeli', wa_dibuka_pada: null }],
        dibuat_pada, contoh: false,
      };
      d.pesanan.push(pesanan);
      simpan(d, false); // penyimpanan menolak: pesanan hidup di memori sampai halaman ditutup, pembeli tidak tertahan
      Simpan.tulis('pesanan_saya', [kode, ...Simpan.baca('pesanan_saya', [])]);
      return keluar(d, pesanan);
    },

    // kode boleh huruf kecil, karena alamat halaman selalu huruf kecil
    ambilPesanan(kode) {
      const d = buka();
      return keluar(d, cari(d.pesanan, String(kode).toUpperCase(), 'Pesanan', 'kode'));
    },

    // Pesanan menunggu_bayar yang dibuat di perangkat ini, terbaru dulu
    pesananBelumDibayar() {
      const d = buka();
      return Simpan.baca('pesanan_saya', []).map((kode) => d.pesanan.find((p) => p.kode === kode)).filter((p) => p?.status === 'menunggu_bayar').map((p) => keluar(d, p));
    },
  };

  // ---------- Admin. Nanti di balik login: galat HARUS_MASUK ----------

  const PESAN_STOK = 'Stok harus angka bulat, 0 sampai 99999';

  function barisStok(d) {
    const dipesan = petaDipesan(d.pesanan);
    return d.varian.map((v) => {
      const p = d.produk.find((x) => x.id === v.produk_id), tersedia = hitungTersedia(v, dipesan);
      return { ...v, nama_produk: p.nama, slug: p.slug, tayang: p.tayang, nama_warna: p.warna.find((w) => w.id === v.warna_id).nama,
        foto: fotoVarian(fotoMilik(d, 'produk', p.id), v.warna_id), dipesan: dipesan[v.id] || 0, tersedia,
        keadaan: !tersedia ? 'habis' : tersedia <= BRAND.batas_stok_menipis ? 'menipis' : 'aman' };
    });
  }

  function ubahPesanan(kode, ubah) {
    const d = buka(), i = d.pesanan.indexOf(cari(d.pesanan, String(kode).toUpperCase(), 'Pesanan', 'kode'));
    d.pesanan[i] = pesananKini(ubah(d.pesanan[i], d)); // verifikasi yang diurungkan bisa langsung kedaluwarsa
    simpan(d);
    return lengkapi(d)(d.pesanan[i]);
  }

  // Pesanan untuk admin membawa stok_kurang (lihat stokKurang), dipakai aksiPesanan().
  const lengkapi = (d, dipesan = petaDipesan(d.pesanan)) => (p) => ({ ...keluar(d, p), stok_kurang: stokKurang(p, d.varian, dipesan) });

  const admin = {
    // Antrean kerja (ANALISIS.md 2.12), sudah berurutan. perlu_dilihat hanya info, tidak dihitung di jumlah_tugas.
    ringkasan() {
      const d = buka(), menurut = (fn) => (a, b) => fn(a).localeCompare(fn(b));
      const tugas = {
        dana_kembali: d.pesanan.filter(danaPerluKembali).sort(menurut((p) => p.pembayaran.dibayar_pada)),
        cek_transfer: d.pesanan.filter((p) => p.status === 'menunggu_bayar' && p.pembayaran.metode === 'transfer_manual').sort(menurut((p) => p.pembayaran.batas_bayar_pada)),
        kirim: d.pesanan.filter((p) => p.status === 'dibayar').sort(menurut((p) => p.pembayaran.dibayar_pada)),
      };
      for (const k in tugas) tugas[k] = tugas[k].map(lengkapi(d));
      return { ...tugas, jumlah_tugas: Object.values(tugas).flat().length,
        perlu_dilihat: barisStok(d).filter((v) => v.aktif && v.tayang && v.keadaan !== 'aman').sort((a, b) => a.tersedia - b.tersedia) };
    },

    // teks: kode, nama, nomor WA, atau total ('596347' maupun '596.347'). Tiga angka: angka uniknya di akhir total.
    daftarPesanan({ status, teks } = {}) {
      const kata = String(teks ?? '').trim().toLowerCase();
      const angka = /^[\d\s.+rp-]{4,}$/.test(kata) ? kata.replace(/\D/g, '') : '';
      const cocok = (p) => !kata || `${p.kode} ${p.penerima.nama}`.toLowerCase().includes(kata)
        || /^\d{3}$/.test(kata) && String(p.total_bayar).endsWith(kata)
        || !!angka && (String(p.total_bayar).includes(angka) || p.penerima.nomor_wa.includes(angka.replace(/^0/, '62')));
      const d = buka(), semua = d.pesanan.filter(cocok).sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada));
      const jumlah = Object.fromEntries(Object.keys(NAMA_STATUS).map((s) => [s, semua.filter((p) => p.status === s).length]));
      return { pesanan: semua.filter((p) => !status || p.status === status).map(lengkapi(d)), jumlah };
    },

    ambilPesanan(kode) {
      const d = buka();
      return lengkapi(d)(cari(d.pesanan, String(kode).toUpperCase(), 'Pesanan', 'kode'));
    },

    // Satu-satunya jalan mengubah status (TS-07). ke dan isi (isi.dari wajib): lihat aksiPesanan() dan pindahStatus() di hitung.js.
    // "Urungkan" juga lewat sini: dibayar -> menunggu_bayar, dikirim -> dibayar.
    ubahStatusPesanan: (kode, ke, isi) => ubahPesanan(kode, (lama, d) => {
      const { pesanan, stok } = pindahStatus(lama, ke, isi);
      const kurang = stokKurang(lama, d.varian, petaDipesan(d.pesanan));
      if (stok < 0 && kurang.length) throw galat('STOK_KURANG', 'Stok tidak cukup: ' + sebutBarang(kurang), kurang);
      if (isi?.dana_masuk && !kurang.length) throw galat('STATUS_DITOLAK', 'Stoknya masih cukup, tandai saja uangnya sudah masuk');
      for (const i of pesanan.item) d.varian.find((v) => v.id === i.varian_id).stok += stok * i.jumlah;
      return pesanan;
    }),

    ubahResi: (kode, nomor_resi) => ubahPesanan(kode, (p) => {
      if (p.status !== 'dikirim') throw galat('STATUS_DITOLAK', 'Resi hanya bisa diperbaiki selama pesanan dikirim');
      return { ...p, pengiriman: { ...p.pengiriman, nomor_resi: periksaResi(nomor_resi) } };
    }),

    // Dipanggil saat tautan WA ke pembeli ditekan. Artinya chat dibuka, belum tentu terkirim.
    tandaiWaDibuka: (kode) => ubahPesanan(kode, (p) => {
      p.riwayat_status.at(-1).wa_dibuka_pada = new Date().toISOString();
      return p;
    }),

    // sudah=false mengurungkan
    tandaiDanaKembali: (kode, sudah = true) => ubahPesanan(kode, (p) => {
      if (p.status !== 'dibatalkan' || !p.pembayaran.dibayar_pada) throw galat('STATUS_DITOLAK', 'Tidak ada dana yang perlu dikembalikan untuk pesanan ini');
      p.pembayaran.dana_dikembalikan_pada = sudah ? new Date().toISOString() : null;
      return p;
    }),

    // Semua produk termasuk yang tidak tayang, terbaru dulu
    daftarProduk() {
      const d = buka(), dipesan = petaDipesan(d.pesanan);
      return d.produk.map((p) => ringkas(d, dipesan, p)).sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada));
    },

    // Isi formulir ubah produk: data mentah, bukan nilai bawaan kategori
    ambilProduk(id) {
      const d = buka(), p = cari(d.produk, id, 'Produk');
      const pernah = new Set(d.pesanan.flatMap((x) => x.item.map((i) => i.varian_id)));
      return { ...p, koleksi_ids: d.koleksi.filter((k) => k.produk_ids.includes(id)).map((k) => k.id), foto: fotoMilik(d, 'produk', id),
        varian: varianMilik(d, id).map((v) => ({ ...v, pernah_dipesan: pernah.has(v.id) })) };
    },

    // Bahan pilihan formulir produk: nilai bawaan kategori, warna yang pernah dipakai, koleksi, panduan
    pilihanProduk() {
      const d = buka();
      const warna = new Map(d.produk.flatMap((p) => p.warna).map((w) => [w.nama.toLowerCase(), w]));
      return { kategori: urut(d.kategori), warna: [...warna.values()], panduan_ukuran: d.panduan_ukuran, koleksi: urut(d.koleksi) };
    },

    // Tanpa id: produk baru. Dengan id: hanya field yang dikirim yang berubah, misal { id, tayang: false }.
    // foto dan varian, bila dikirim, menggantikan seluruh daftarnya. Varian yang pernah dipesan dinonaktifkan, bukan dihapus.
    // Varian lama tanpa `stok` mempertahankan stoknya, supaya formulir tidak menimpa stok yang berubah selagi ia terbuka.
    simpanProduk(isi) {
      const d = buka(), lama = isi.id ? cari(d.produk, isi.id, 'Produk') : null;
      const kategori = d.kategori.find((k) => k.id === (isi.kategori_id ?? lama?.kategori_id));
      const p = lama ? { ...lama } : { id: idBaru('prd'), slug: null, deskripsi: null, bahan: null, perawatan: null, info_model: null,
        berat_gram: kategori?.berat_bawaan_gram, panduan_ukuran_id: null, warna: [], tayang: true, unggulan: false,
        dibuat_pada: new Date().toISOString(), contoh: false };
      for (const k of ['nama', 'kategori_id', 'deskripsi', 'bahan', 'perawatan', 'info_model', 'berat_gram', 'panduan_ukuran_id', 'warna', 'tayang', 'unggulan']) {
        if (isi[k] !== undefined) p[k] = typeof isi[k] === 'string' ? isi[k].trim() || null : isi[k];
      }
      if (isi.harga !== undefined || !lama) p.harga = bacaHarga(isi.harga);
      p.berat_gram = Number(p.berat_gram);

      const milikLama = lama ? varianMilik(d, p.id) : [];
      const varian = isi.varian?.map((v) => {
        const ada = milikLama.find((x) => x.warna_id === v.warna_id && x.ukuran === v.ukuran);
        return { ...v, ada, stok: v.stok === undefined && ada ? ada.stok : bacaStok(v.stok) };
      });
      const salah = {};
      if (!p.nama || p.nama.length < 3 || p.nama.length > 60) salah.nama = 'Nama barang 3 sampai 60 huruf';
      if (!p.harga) salah.harga = 'Tulis harga dengan angka, contoh 289.000';
      if (!kategori) salah.kategori_id = 'Pilih kategori';
      if (!p.warna.length || p.warna.some((w) => !w.id || !w.nama?.trim())) salah.warna = 'Pilih atau tulis minimal satu warna';
      else if (p.warna.some((w) => !KELUARGA_WARNA.includes(w.keluarga_warna) || !/^#[0-9a-f]{6}$/i.test(w.kode_hex))) salah.warna = 'Lengkapi warna dan kelompok warnanya';
      if (!Number.isInteger(p.berat_gram) || p.berat_gram < 1 || p.berat_gram > 50000) salah.berat_gram = 'Berat dalam gram, angka bulat 1 sampai 50000';
      if ((!lama || isi.foto) && !isi.foto?.length) salah.foto = 'Pilih minimal satu foto';
      if ((!lama || varian) && !varian?.length) salah.varian = 'Pilih minimal satu ukuran';
      if (varian?.some((v) => v.stok === null)) salah.varian = PESAN_STOK;
      if (new Set(varian?.map((v) => v.warna_id + ' ' + v.ukuran)).size < (varian?.length || 0)) salah.varian = 'Ada ukuran yang tertulis dua kali';
      if (varian?.some((v) => !p.warna.some((w) => w.id === v.warna_id))) salah.varian = 'Ada stok untuk warna yang tidak dipilih';
      if (Object.keys(salah).length) throw galat('ISIAN_SALAH', 'Masih ada isian yang perlu diperbaiki', salah);

      p.slug ??= unik(buatSlug(p.nama), d.produk.map((x) => x.slug));
      if (varian) {
        const pernah = new Set(d.pesanan.flatMap((x) => x.item.map((i) => i.varian_id)));
        const sku = d.varian.map((v) => v.sku);
        d.varian = d.varian.filter((v) => v.produk_id !== p.id);
        for (const { ada, warna_id, ukuran, stok, aktif = true } of varian) {
          const v = ada || { id: idBaru('var'), produk_id: p.id, warna_id, ukuran, contoh: p.contoh,
            sku: unik(buatSku(p.slug, p.warna.find((w) => w.id === warna_id).nama, ukuran), sku) };
          sku.push(v.sku);
          d.varian.push({ ...v, stok, aktif });
        }
        const dihapus = milikLama.filter((v) => !varian.some((x) => x.ada === v));
        d.varian.push(...dihapus.filter((v) => pernah.has(v.id)).map((v) => ({ ...v, aktif: false })));
      }
      // Warna yang masih dipakai varian (termasuk yang nonaktif) tidak boleh hilang.
      for (const w of lama?.warna || []) {
        if (!p.warna.some((x) => x.id === w.id) && d.varian.some((v) => v.produk_id === p.id && v.warna_id === w.id)) p.warna = [...p.warna, w];
      }
      if (isi.foto) {
        d.foto = d.foto.filter((f) => !(f.pemilik_jenis === 'produk' && f.pemilik_id === p.id));
        isi.foto.forEach((f, urutan) => d.foto.push({
          id: f.id || idBaru('foto'), pemilik_jenis: 'produk', pemilik_id: p.id, warna_id: f.warna_id || null, jalur: f.jalur, lebar: f.lebar, tinggi: f.tinggi,
          teks_alt: f.teks_alt?.trim() || [p.nama, p.warna.find((w) => w.id === f.warna_id)?.nama].filter(Boolean).join(', '), urutan, contoh: p.contoh,
        }));
      }
      if (isi.koleksi_ids) for (const k of d.koleksi) {
        const ikut = isi.koleksi_ids.includes(k.id);
        if (ikut !== k.produk_ids.includes(p.id)) k.produk_ids = ikut ? [...k.produk_ids, p.id] : k.produk_ids.filter((x) => x !== p.id);
      }
      if (lama) d.produk[d.produk.indexOf(lama)] = p; else d.produk.push(p);
      try { simpan(d); } catch (g) {
        throw isi.foto ? galat(g.kode, 'Penyimpanan peramban penuh, foto dan perubahan ini tidak tersimpan. Kurangi fotonya lalu coba lagi', { foto: 'Foto tidak tersimpan, kurangi jumlahnya' }) : g;
      }
      return admin.ambilProduk(p.id);
    },

    // berkas: File dari <input type="file">. Hasil: JPG, sisi terpanjang 1000 px, paling besar 150 KB.
    async unggahFoto(berkas) {
      let gambar;
      try { gambar = await createImageBitmap(berkas); } catch { throw galat('ISIAN_SALAH', 'Berkas ini bukan foto yang bisa dibaca', { foto: 'Pakai foto JPG, PNG, atau WebP' }); }
      for (let sisi = 1000; ; sisi *= 0.8) {
        const skala = Math.min(1, sisi / Math.max(gambar.width, gambar.height));
        const kanvas = Object.assign(document.createElement('canvas'), { width: Math.round(gambar.width * skala), height: Math.round(gambar.height * skala) });
        const k = kanvas.getContext('2d');
        k.fillStyle = '#fff'; // PNG transparan jadi putih, bukan hitam
        k.fillRect(0, 0, kanvas.width, kanvas.height);
        k.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
        for (const mutu of [0.8, 0.6]) {
          const jalur = kanvas.toDataURL('image/jpeg', mutu);
          if (jalur.length * 0.75 <= 150 * 1024) return { jalur, lebar: kanvas.width, tinggi: kanvas.height };
        }
      }
    },

    // keadaan: 'menipis' | 'habis'
    daftarStok({ teks, keadaan } = {}) {
      const kata = String(teks ?? '').trim().toLowerCase();
      return barisStok(buka()).filter((v) => (!keadaan || v.aktif && v.keadaan === keadaan)
        && (!kata || `${v.nama_produk} ${v.nama_warna} ${v.ukuran} ${v.sku}`.toLowerCase().includes(kata)));
    },

    // stok: angka atau teks isian apa adanya
    ubahStok(varian_id, stok) {
      const angka = bacaStok(stok);
      if (angka === null) throw galat('ISIAN_SALAH', PESAN_STOK, { stok: PESAN_STOK });
      const d = buka();
      cari(d.varian, varian_id, 'Varian').stok = angka;
      simpan(d);
      return barisStok(d).find((v) => v.id === varian_id);
    },
  };

  // Semua fungsi dibungkus supaya berperilaku seperti jaringan: selalu async, masukan dan hasil selalu salinan, bisa lambat, bisa gagal.
  // Uji di console atau Playwright: UJI_API = { jeda: 2000 } atau { gagal: true } atau { gagal: ['buatPesanan'] }
  const bungkus = (fungsi) => Object.fromEntries(Object.entries(fungsi).map(([nama, fn]) => [nama, async (...isi) => {
    isi = structuredClone(isi); // seperti permintaan yang sudah terkirim: tidak ikut berubah selagi menunggu
    const uji = globalThis.UJI_API || {};
    if (uji.jeda) await new Promise((r) => setTimeout(r, uji.jeda));
    if (uji.gagal === true || uji.gagal?.includes?.(nama)) throw galat('GANGGUAN', 'Tidak bisa terhubung, coba lagi');
    return structuredClone(await fn(...isi));
  }]));

  return { ...bungkus(toko), admin: bungkus(admin) };
})();

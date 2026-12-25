// Penyimpanan lokal. Bila localStorage diblokir (iframe sandbox, mode privat), semuanya hidup di memori
// sampai halaman ditutup.

const Simpan = (() => {
  const AWALAN = 'toko1:'; // naikkan angkanya kalau bentuk data berubah, supaya data lama tidak terbaca
  const memori = {};
  let bisa = true;
  // Dicoba dengan membaca, bukan menulis: ruang yang penuh tidak boleh membuat simpanan lama tidak terbaca.
  try { localStorage.getItem(AWALAN); } catch { bisa = false; }

  return {
    baca(kunci, bawaan) {
      const teks = memori[kunci] ?? (bisa ? localStorage.getItem(AWALAN + kunci) : null);
      try { return teks == null ? bawaan : JSON.parse(teks); } catch { return bawaan; }
    },
    // Ruang penuh: ketat = melempar PENYIMPANAN_PENUH dan isi lama tetap utuh; tidak ketat = pindah ke memori.
    tulis(kunci, nilai, ketat = false) {
      const teks = JSON.stringify(nilai);
      if (!bisa) { memori[kunci] = teks; return; }
      try {
        localStorage.setItem(AWALAN + kunci, teks);
        delete memori[kunci];
      } catch {
        if (ketat) throw galat('PENYIMPANAN_PENUH', 'Penyimpanan peramban penuh, perubahan terakhir tidak tersimpan');
        memori[kunci] = teks;
      }
    },
  };
})();

// Isi keranjang di perangkat pembeli: hanya [{ varian_id, jumlah }]. Nama, harga, dan stok dari Api.hitungKeranjang.

const Keranjang = {
  isi: () => Simpan.baca('keranjang', []),
  jumlah: () => Keranjang.isi().reduce((n, i) => n + i.jumlah, 0),

  // Mengganti seluruh isi. ganti([]) mengosongkan.
  ganti(item) {
    Simpan.tulis('keranjang', item);
    document.dispatchEvent(new CustomEvent('keranjang'));
  },
  // jumlah 0 menghapus barisnya
  atur(varian_id, jumlah) {
    const item = Keranjang.isi(), ada = item.find((i) => i.varian_id === varian_id);
    if (ada) ada.jumlah = jumlah; else item.push({ varian_id, jumlah });
    Keranjang.ganti(item.filter((i) => i.jumlah > 0));
  },
  // Tidak melewati `tersedia`. Hasil: jumlah yang benar-benar bertambah (kurang dari permintaan = mentok).
  tambah(varian_id, jumlah, tersedia) {
    const ada = Keranjang.isi().find((i) => i.varian_id === varian_id)?.jumlah || 0;
    const jadi = Math.max(ada, Math.min(ada + jumlah, tersedia));
    Keranjang.atur(varian_id, jadi);
    return jadi - ada;
  },
};

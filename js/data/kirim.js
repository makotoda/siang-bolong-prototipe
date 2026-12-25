// DATA CONTOH: kurir dan ongkir. Semua tarif karangan, bukan tarif kurir sebenarnya (ANALISIS.md 3.3).
// Hanya js/api.js yang boleh membaca DATA. Halaman selalu lewat Api.

const DATA = {};

DATA.kurir = [
  { id: 'jne-reg', nama: 'JNE', layanan: 'Reguler', aktif: true, urutan: 1, contoh: true },
  { id: 'jnt-ez', nama: 'J&T', layanan: 'EZ', aktif: true, urutan: 2, contoh: true },
];

DATA.wilayah_ongkir = [];
DATA.tarif_ongkir = [];
for (const [id, nama, jne, jnt, estimasi, provinsi] of [
  ['jawa-barat', 'Jawa bagian barat', 12000, 13000, '1 sampai 3 hari', 'Banten, DKI Jakarta, Jawa Barat'],
  ['jawa-timur', 'Jawa bagian tengah dan timur', 18000, 19000, '2 sampai 4 hari', 'Jawa Tengah, DI Yogyakarta, Jawa Timur'],
  ['sumatera-bali', 'Sumatera, Bali, Nusa Tenggara', 32000, 34000, '3 sampai 6 hari', 'Aceh, Sumatera Utara, Sumatera Barat, Riau, Kepulauan Riau, Jambi, Sumatera Selatan, Kepulauan Bangka Belitung, Bengkulu, Lampung, Bali, Nusa Tenggara Barat, Nusa Tenggara Timur'],
  ['kalimantan-sulawesi', 'Kalimantan dan Sulawesi', 42000, 44000, '3 sampai 7 hari', 'Kalimantan Barat, Kalimantan Tengah, Kalimantan Selatan, Kalimantan Timur, Kalimantan Utara, Sulawesi Utara, Gorontalo, Sulawesi Tengah, Sulawesi Barat, Sulawesi Selatan, Sulawesi Tenggara'],
  ['maluku-papua', 'Maluku dan Papua', 78000, null, '5 sampai 12 hari', 'Maluku, Maluku Utara, Papua, Papua Barat, Papua Barat Daya, Papua Tengah, Papua Pegunungan, Papua Selatan'],
]) {
  DATA.wilayah_ongkir.push({ id, nama, provinsi: provinsi.split(', '), contoh: true });
  for (const [kurir_id, harga_per_kg] of [['jne-reg', jne], ['jnt-ez', jnt]]) {
    if (harga_per_kg) DATA.tarif_ongkir.push({ wilayah_id: id, kurir_id, harga_per_kg, estimasi, contoh: true });
  }
}

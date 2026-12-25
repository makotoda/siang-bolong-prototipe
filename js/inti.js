// Perkakas kecil yang dipakai semua berkas.

const $ = (pilih, akar = document) => akar.querySelector(pilih);
const $$ = (pilih, akar = document) => [...akar.querySelectorAll(pilih)];

// WAJIB membungkus setiap nilai dari data atau isian orang sebelum masuk ke string HTML.
const esc = (nilai) => String(nilai ?? '').replace(/[&<>"'`]/g, (c) => '&#' + c.charCodeAt(0) + ';');

const rupiah = (angka) => 'Rp' + angka.toLocaleString('id-ID');

// "Sabtu, 26 Desember 2026, 14.30 WIB"
function waktu(iso) {
  const t = new Date(iso), timeZone = BRAND.zona_waktu;
  return t.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone })
    + ', ' + t.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short', timeZone });
}

// Isian formulir jadi objek biasa: { nama: 'x', kota: 'y' }
const isian = (form) => Object.fromEntries(new FormData(form));

// Bentuk galat satu-satunya di seluruh aplikasi. Daftar kode: docs/ARSITEKTUR.md
const galat = (kode, pesan, rincian = null) => Object.assign(new Error(pesan), { kode, rincian });

// Teks acak tanpa huruf yang mirip (0 1 I L O). Bukan crypto.randomUUID: itu butuh https.
function acak(panjang) {
  const huruf = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  return [...crypto.getRandomValues(new Uint32Array(panjang))].map((n) => huruf[n % huruf.length]).join('');
}
const idBaru = (awalan) => awalan + '-' + acak(8).toLowerCase();

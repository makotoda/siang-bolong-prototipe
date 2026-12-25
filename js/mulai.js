// Dimuat paling akhir: pendengar tingkat dokumen, lalu halaman pertama.

// Halaman mendengarkan 'kirim' di <form>, bukan 'submit': di iframe sandbox tanpa allow-forms peramban
// tidak pernah memicu 'submit'. Tombol Enter juga lewat sini, karena peramban meng-klik tombol kirimnya.
document.addEventListener('click', (e) => {
  const tombol = e.target.closest('button');
  if (tombol?.form && tombol.type === 'submit') { e.preventDefault(); tombol.form.dispatchEvent(new CustomEvent('kirim')); }
});
document.addEventListener('submit', (e) => e.preventDefault()); // jaga-jaga: jangan sampai halaman dimuat ulang

// Tautan lompat tidak boleh mengubah hash karena hash adalah rute.
$('.lompat').addEventListener('click', (e) => { e.preventDefault(); $('#isi').focus(); });

// Tautan WA ke pembeli tetap terbuka seperti biasa; ini hanya mencatat bahwa chatnya dibuka.
document.addEventListener('click', (e) => {
  const kode = e.target.closest('[data-wa]')?.dataset.wa;
  if (kode) Api.admin.tandaiWaDibuka(kode).catch(console.warn);
});

// Foto gagal dimuat: pengganti berukuran sama.
document.addEventListener('error', (e) => {
  const i = e.target;
  if (i.tagName === 'IMG') i.outerHTML = gambarKosong(i.alt, i.className, `${i.getAttribute('width') || 3} / ${i.getAttribute('height') || 4}`);
}, true);

Kerangka.mulai();
Router.mulai();

/* ==================================================================
   label-halaman.js - LABEL 'BAGIAN DATA / BAGIAN HASIL'
   Memberi label kecil di atas judul tiap halaman agar jelas mana halaman data dan mana halaman hasil.
   ================================================================== */

// NG = pengelompokan halaman: [kode CSS, daftar halaman, teks label].
// 'd' = Bagian Data, 'h' = Bagian Hasil. Menu tetap sama seperti semula.
const NG=[["d",["destinasi","segmen","asal","tren","loyalitas","metodologi"],"Bagian Data: angka dan analisis dari ulasan"],["h",["prioritas"],"Bagian Hasil: kesimpulan dan urutan prioritas berdasarkan data"]];
// Bungkus tiap fungsi halaman di P: tambahkan label bagian di atas isi halaman aslinya.
Object.keys(P).forEach(k=>{const f=P[k],g=NG.find(x=>x[1].includes(k));if(g)P[k]=()=>`<span class="crumb ${g[0]}">${g[2]}</span>`+f()});

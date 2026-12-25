/* ==================================================================
   metodologi.js - mengisi angka pada halaman Metodologi dari DATA (ringkasan.js):
   jumlah ulasan per topik, jumlah outlier, dan total ulasan.
   ================================================================== */

// buatHeader() dan fm() berasal dari umum.js.
buatHeader("metodologi");
// perTopik: jumlah ulasan tiap topik (indeks 0 = outlier, 1..16 = topik 0..15) dijumlahkan dari semua provinsi, negara, dan tahun.
const perTopik = Array.from({ length: 17 }, (_, t) =>
  Object.values(DATA).reduce((s, prov) => s + Object.values(prov).reduce((s2, neg) => s2 + neg[t].reduce((x, th) => x + th[0] + th[1] + th[2], 0), 0), 0));

document.querySelectorAll("[data-outlier]").forEach(e => { e.textContent = fm(perTopik[0]); });
document.querySelectorAll("[data-total]").forEach(e => { e.textContent = fm(perTopik.reduce((a, b) => a + b, 0)); });

// isiTabelTopik(): tulis baris tabel hasil topik dari APP.segmen (config.js): nomor, label, kelompok, kata kunci, jumlah ulasan.
(function isiTabelTopik() {
  const tb = document.getElementById("tabel-topik");
  tb.innerHTML = APP.segmen.map((s, i) =>
    `<tr><td>${i}</td><td>${s.en} <span class="note">(${s.id})</span></td><td>${APP.kelompok[s.kelompok]}</td><td class="note">${s.kata}</td><td class="r">${fm(perTopik[i + 1])}</td></tr>`).join("");
})();

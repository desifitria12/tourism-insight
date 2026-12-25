/* ==================================================================
   loyalitas.js - HALAMAN LOYALITAS & KEPUASAN
   Per negara (atau kawasan) asal: jumlah pujian, netral, keluhan, dan garis tren per tahun di setiap baris.
   "Jenis ulasan" menentukan angka yang digambar pada garis tren. Hanya jumlah (bukan persentase).
   ================================================================== */

// gambar(f, x): tabel dengan grafik garis mini per baris.
function gambar(f, x) {
  const unit = cariUnit(f.v, x.topik);
  const ambil = h => unit ? jumlahUnit(h, unit) : semuaTopik(h);          // semua topik -> termasuk outlier
  let rows = daftarEntitas(f, x.per).map(e => {
    const th = SEMUA_THN.map(y => ambil(hitung(f.p, e.negara, [y])));
    const a = [0, 1, 2].map(k => jum(th.map(t => t[k])));
    return { ...e, a, n: tt(a), tren: th.map(t => nilai(t, f.s)) };
  }).filter(r => r.n > 0).sort((p, q) => q.n - p.n);
  const jml = rows.length;
  const A = rows.reduce((s, r) => [s[0] + r.a[0], s[1] + r.a[1], s[2] + r.a[2]], [0, 0, 0]);   // jumlah semua baris (sebelum dipotong 15 teratas)
  const warna = WARNA_SENT[f.s];
  const baris = rows.map((r, i) => `<tr><td>${i + 1}</td><td><b>${r.nama}</b>${r.sub ? `<div class="note">${r.sub}</div>` : ""}</td>
    <td class="r">${fm(r.a[2])}</td><td class="r">${fm(r.a[1])}</td><td class="r">${fm(r.a[0])}</td>
    <td>${garisMini(r.tren, warna)}</td></tr>`).join("");
  return `
    ${kpi([[fm(A[2]), "pujian"], [fm(A[1]), "netral"], [fm(A[0]), "keluhan"]])}
    <div class="card sw">
      <h2>Kepuasan menurut ${x.per === "kawasan" ? "kawasan" : "negara"} asal</h2>
      ${chipHTML(f, ["p", "n"])}
      <table><tr><th>#</th><th>${x.per === "kawasan" ? "Kawasan" : "Negara asal"}</th><th class="r">Pujian</th><th class="r">Netral</th><th class="r">Keluhan</th><th>Tren ${NAMA_THN[0]}→${NAMA_THN[3]}: ${SENT[f.s].label.replace(" saja", "").toLowerCase()}</th></tr>${baris || '<tr><td colspan="6">Tidak ada data.</td></tr>'}</table>
      <p class="note">Angka = jumlah ulasan periode 2022–2025. Garis tren memakai jumlah per tahun pada jenis ulasan terpilih; angka di tiap titik = jumlah ulasan tahun itu (urutan tahun ${NAMA_THN.join(", ")}). Seluruh ${jml} entri yang punya ulasan ditampilkan. ${unit ? "Hanya topik: " + unit.nama + "." : "Termasuk ulasan outlier."}</p>
    </div>`;
}

mulaiHalaman({
  aktif: "loyalitas", filter: ["provinsi", "asal", "jenis", "tampil"],
  ekstra: [
    { kunci: "per", param: "per", label: "Baris per", opsi: () => [["negara", "Negara"], ["kawasan", "Kawasan"]] },
    { kunci: "topik", param: "topik", label: "Topik", opsi: opsiTopik }
  ],
  gambar
});

/* ==================================================================
   asal-wisatawan.js - HALAMAN ASAL WISATAWAN
   Peringkat negara (atau kawasan) asal wisatawan beserta fokus topik utamanya.
   Dropdown khusus: "Tampilkan per" (negara/kawasan) dan "Topik" (semua atau satu segmen/kelompok).
   Topik "semua" menghitung SEMUA ulasan (termasuk outlier) sehingga totalnya sama dengan halaman lain (688.883 untuk semua filter "Semua").
   ================================================================== */

// gambar(f, x): tabel peringkat asal wisatawan menurut jenis ulasan terpilih.
function gambar(f, x) {
  const tahun = daftarTahun(f.t), unit = cariUnit(f.v, x.topik);
  let rows = daftarEntitas(f, x.per).map(e => {
    const h = hitung(f.p, e.negara, tahun);
    const a = unit ? jumlahUnit(h, unit) : semuaTopik(h);      // semua topik = termasuk outlier
    return { ...e, v: nilai(a, f.s), a, fokus: susun(h, f.s, f.v)[0] };
  }).filter(r => r.v > 0).sort((p, q) => q.v - p.v);
  const jmlEntitas = rows.length, tot = jum(rows.map(r => r.v));   // total dihitung dari SEMUA baris, sebelum dipotong 20 teratas
  const maks = rows.length ? rows[0].v : 1;
  const baris = rows.map((r, i) => `<tr><td>${i + 1}</td><td><b>${r.nama}</b>${r.sub ? `<div class="note">${r.sub}</div>` : ""}</td>
    <td class="bw"><b>${fm(r.v)}</b><div class="bar"><i class="${SENT[f.s].kls}" style="width:${r.v / maks * 100}%"></i></div></td>
    ${unit ? "" : `<td>${r.fokus ? `${r.fokus.nama} <span class="note">(${fm(r.fokus.v)})</span>` : "-"}</td>`}</tr>`).join("");
  const topikTxt = unit ? unit.nama : "semua topik";
  return `
    ${kpi([[fm(tot), SENT[f.s].ket + " (" + topikTxt + ")"], [fm(jmlEntitas), x.per === "kawasan" ? "kawasan terisi" : "negara asal terisi"], [rows.length ? rows[0].nama : "-", "asal terbanyak"]])}
    <div class="card sw">
      <h2>Asal wisatawan menurut ${SENT[f.s].ket}</h2>
      ${chipHTML(f, ["t", "p", "n", "s"])}
      <table><tr><th>#</th><th>${x.per === "kawasan" ? "Kawasan" : "Negara asal"}</th><th>Jumlah</th>${unit ? "" : `<th>Fokus utama (${f.v === "kelompok" ? "kelompok" : "segmen"})</th>`}</tr>${baris || '<tr><td colspan="4">Tidak ada data.</td></tr>'}</table>
      <p class="note">Angka = jumlah ulasan. ${unit ? "" : "Fokus utama = " + (f.v === "kelompok" ? "kelompok" : "segmen") + " yang paling banyak disebut wisatawan dari asal itu. "}Seluruh ${jmlEntitas} entri yang punya ulasan ditampilkan, termasuk yang datanya sedikit. ${unit ? "" : "Jumlah mencakup ulasan outlier (belum bertopik); fokus utama diambil dari ulasan bertopik. "}Ulasan tanpa negara dicatat sebagai ${namaNegara(APP.negaraKosong)}, negara dengan data tersedikit.</p>
    </div>`;
}

mulaiHalaman({
  aktif: "asal", filter: ["tahun", "provinsi", "asal", "jenis", "tampil"],
  ekstra: [
    { kunci: "per", param: "per", label: "Tampilkan per", opsi: () => [["negara", "Negara"], ["kawasan", "Kawasan"]] },
    { kunci: "topik", param: "topik", label: "Topik", opsi: opsiTopik }
  ],
  gambar
});

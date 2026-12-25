/* ==================================================================
   segmen-minat.js - HALAMAN SEGMEN MINAT
   Tabel segmen (16 topik) atau kelompok (4): jumlah ulasan, pujian, netral, dan keluhan.
   Filter bersama: tahun, provinsi, asal, tampilan.
   ================================================================== */

// gambar(f): tabel segmen/kelompok + baris outlier.
function gambar(f) {
  const h = hitung(f.p, daftarNegara(f.n), daftarTahun(f.t));
  const rows = UNITS(f.v).map(u => ({ u, a: jumlahUnit(h, u) })).filter(r => tt(r.a) > 0).sort((x, y) => tt(y.a) - tt(x.a));
  const maks = rows.length ? tt(rows[0].a) : 1;
  const all = tanpaOutlier(h), out = h[0];
  const baris = rows.map((r, i) => {
    const n = tt(r.a);
    return `<tr><td>${i + 1}</td><td><b>${r.u.nama}</b>${r.u.id ? ` <span class="note">· ${r.u.id}</span>` : ""}${r.u.kata ? `<div class="note">${r.u.kata}</div>` : ""}</td>
      <td class="bw"><b>${fm(n)}</b><div class="bar" style="width:${n / maks * 100}%"><i class="pj" style="width:${r.a[2] / n * 100}%"></i><i class="nt" style="width:${r.a[1] / n * 100}%"></i><i class="kl" style="width:${r.a[0] / n * 100}%"></i></div></td>
      <td class="r">${fm(r.a[2])}</td><td class="r">${fm(r.a[1])}</td><td class="r">${fm(r.a[0])}</td></tr>`;
  }).join("");
  return `
    ${kpi([[fm(tt(all)), "ulasan sudah bertopik"], [fm(tt(out)), "ulasan outlier (belum bertopik)"], [fm(rows.length), f.v === "kelompok" ? "kelompok terisi" : "segmen terisi"]])}
    <div class="card sw">
      <h2>${f.v === "kelompok" ? "Kelompok topik" : "Segmen minat"} wisatawan</h2>
      ${chipHTML(f, ["t", "p", "n"])}
      <table><tr><th>#</th><th>${f.v === "kelompok" ? "Kelompok" : "Segmen (kata kunci)"}</th><th>Ulasan</th><th class="r">Pujian</th><th class="r">Netral</th><th class="r">Keluhan</th></tr>${baris || '<tr><td colspan="6">Tidak ada data.</td></tr>'}</table>
      <p class="note">Batang: <i class="dot pj"></i>pujian <i class="dot nt"></i>netral <i class="dot kl"></i>keluhan. Topik menunjukkan minat yang disebut dalam ulasan, bukan penyebab keluhan.</p>
    </div>`;
}

mulaiHalaman({ aktif: "segmen", filter: ["tahun", "provinsi", "asal", "tampil"], gambar });

/* ==================================================================
   tren-waktu.js - HALAMAN TREN WAKTU
   Tabel: satu baris per segmen (atau kelompok), tiga kolom garis tren 2022-2025: keluhan, netral, pujian.
   Angka jumlah ulasan tertera di setiap titik tahun (bukan persentase).
   Filter bersama: provinsi, asal wisatawan, tampilan (per segmen / per kelompok).
   ================================================================== */

// KOLOM = judul kolom, warna garis, dan indeks pada triple [keluhan, netral, pujian].
const KOLOM = [["Tren keluhan", "#c8102e", 0], ["Tren netral", "#946200", 1], ["Tren pujian", "#1b7f4b", 2]];

// gambar(f): hitung triple per tahun untuk setiap unit, lalu gambar tabel dengan garis tren di tiap sel.
function gambar(f) {
  const negara = daftarNegara(f.n), hs = SEMUA_THN.map(y => hitung(f.p, negara, [y]));
  const baris = UNITS(f.v).map(u => ({ u, th: hs.map(h => jumlahUnit(h, u)) })).filter(r => r.th.some(a => tt(a) > 0));
  const isi = baris.map(r => `<tr><td class="nmseg">${r.u.nama}${r.u.id ? " (" + r.u.id + ")" : ""}</td>` +
    KOLOM.map(([, warna, k]) => `<td>${garisBaris(r.th.map(a => a[k]), warna, NAMA_THN)}</td>`).join("") + "</tr>").join("");
  return `${chipHTML(f, ["p", "n"])}
    <div class="card">${baris.length ? `<div class="sw"><table class="tren-tab"><thead><tr><th>${f.v === "kelompok" ? "Kelompok" : "Segmen"}</th>${KOLOM.map(k => `<th>${k[0]}</th>`).join("")}</tr></thead><tbody>${isi}</tbody></table></div>` : "Tidak ada data untuk pilihan ini."}</div>
    <p class="note">Angka di tiap titik = jumlah ulasan pada tahun itu (bukan persentase). Skala tiap grafik berbeda, dari nilai terkecil ke terbesar. Ulasan outlier tidak dihitung.</p>`;
}

mulaiHalaman({ aktif: "tren", filter: ["provinsi", "asal", "tampil"], gambar });

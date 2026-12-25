/* ==================================================================
   umum.js - FUNGSI BERSAMA SEMUA HALAMAN
   Isi: fungsi bantu, perhitungan dari DATA, filter dropdown bersama, dan menu header.
   Dimuat setelah data-ringkasan.js dan config.js, sebelum skrip tiap halaman.
   DATA[provinsi][negara][topik][tahun] = [keluhan, netral, pujian]; topik 0 = outlier, 1..16 = 16 segmen minat.
   ================================================================== */

// ---------- 1. FUNGSI BANTU ----------
// $(s) pintasan querySelector; fm(n) angka ribuan Indonesia (688883 -> "688.883"); f1(n) 1 desimal koma; jum(a) jumlah isi array;
// cap(s) huruf kapital di awal kata; tag(r) kelas warna menurut tingkat keluhan (%): <2,5 hijau (G), <4 kuning (Y), selebihnya merah (R).
const $ = s => document.querySelector(s);
const fm = n => Math.round(n).toLocaleString("id-ID");
const f1 = n => n.toFixed(1).replace(".", ",");
const jum = a => a.reduce((x, y) => x + y, 0);
const cap = s => s.replace(/\b\w+/g, (w, i) => i > 0 && ["and", "of", "the"].includes(w) ? w : w[0].toUpperCase() + w.slice(1));
const tag = r => r < 2.5 ? "G" : r < 4 ? "Y" : "R";
// total(a): jumlah semua ulasan pada array topik x tahun x [k,n,p]. tt(a): total satu triple [k,n,p].
const total = a => jum(a.map(t => jum(t.map(jum))));
const tt = a => a[0] + a[1] + a[2];

// ---------- 2. KONSTANTA DARI DATA & KONFIGURASI ----------
// SENT = pilihan "Jenis ulasan": label, penjelasan kalimat, indeks pada [keluhan, netral, pujian] (null = ketiganya), kelas warna.
const SENT = {
  semua:   { label: "Semua ulasan", ket: "seluruh ulasan", idx: null, kls: "sm" },
  pujian:  { label: "Pujian saja (rating 4–5)", ket: "ulasan pujian", idx: 2, kls: "pj" },
  netral:  { label: "Netral saja (rating 3)", ket: "ulasan netral", idx: 1, kls: "nt" },
  keluhan: { label: "Keluhan saja (rating 1–2)", ket: "ulasan keluhan", idx: 0, kls: "kl" }
};
const TAMPIL = { segmen: "Per segmen (16 topik)", kelompok: "Per kelompok (4 kelompok)" };
const NAMA_THN = APP.tahun;                          // [2022, 2023, 2024, 2025]
const PROVINSI_ADA = Object.keys(DATA);              // 38 provinsi, urut ulasan terbanyak
const NEGARA_ADA = Object.keys(DATA).flatMap(p => Object.keys(DATA[p])).filter((c, i, a) => a.indexOf(c) === i);
// TOT_NEGARA[c] = total ulasan negara c di semua provinsi (dihitung sekali), lalu NEGARA_ADA diurut dari terbanyak.
const TOT_NEGARA = {};
NEGARA_ADA.forEach(c => { TOT_NEGARA[c] = jum(PROVINSI_ADA.map(p => DATA[p][c] ? total(DATA[p][c]) : 0)); });
NEGARA_ADA.sort((a, b) => TOT_NEGARA[b] - TOT_NEGARA[a]);
// KAWASAN_DARI[c] = kunci kawasan tempat negara c berada.
const KAWASAN_DARI = {};
Object.keys(APP.kawasan).forEach(k => APP.kawasan[k].negara.forEach(c => { KAWASAN_DARI[c] = k; }));
// Nama tampil.
const totalProvinsi = p => jum(Object.values(DATA[p]).map(total));
const namaProvinsi = p => APP.provinsi[p] || cap(p);
const namaNegara = c => APP.negara[c] || cap(c);

// ---------- 3. PILIHAN FILTER -> DAFTAR ----------
// daftarNegara(v): kunci negara untuk nilai dropdown asal. "semua" -> seluruh negara; "kawasan:xxx" -> anggota kawasan; "negara:xxx" -> 1 negara.
function daftarNegara(v) {
  const [jenis, kunci] = v.split(":");
  if (jenis === "kawasan" && APP.kawasan[kunci]) return APP.kawasan[kunci].negara.filter(c => TOT_NEGARA[c]);
  if (jenis === "negara" && TOT_NEGARA[kunci]) return [kunci];
  return NEGARA_ADA;
}
// labelNegara(v): frasa untuk kalimat ringkasan ("wisatawan dari ...") dan labelSingkat(v): nama pendek untuk chip.
function labelNegara(v) {
  const [jenis, kunci] = v.split(":");
  if (jenis === "kawasan" && APP.kawasan[kunci]) return "wisatawan dari kawasan " + APP.kawasan[kunci].nama;
  if (jenis === "negara") return "wisatawan dari " + namaNegara(kunci);
  return "wisatawan dari semua negara";
}
function labelSingkat(v) {
  const [jenis, kunci] = v.split(":");
  if (jenis === "kawasan" && APP.kawasan[kunci]) return APP.kawasan[kunci].nama;
  if (jenis === "negara") return namaNegara(kunci);
  return "Semua negara";
}
// daftarTahun(v): indeks tahun (0..3). "semua" -> keempatnya.
const daftarTahun = v => v === "semua" ? NAMA_THN.map((_, i) => i) : [NAMA_THN.indexOf(+v)];
const SEMUA_THN = [0, 1, 2, 3];

// ---------- 4. PERHITUNGAN ----------
// hitung(prov, negara, tahun): jumlahkan ulasan -> array 17 isian [keluhan, netral, pujian] (indeks topik 0..16).
//   prov = "semua" atau kunci provinsi; negara = daftar kunci negara; tahun = daftar indeks tahun.
function hitung(prov, negara, tahun) {
  const h = Array.from({ length: 17 }, () => [0, 0, 0]);
  (prov === "semua" ? PROVINSI_ADA : [prov]).forEach(p => negara.forEach(c => {
    const d = DATA[p] && DATA[p][c];
    if (!d) return;                       // provinsi ini tidak punya ulasan dari negara tersebut
    for (let t = 0; t < 17; t++) tahun.forEach(y => {
      const v = d[t][y];
      h[t][0] += v[0]; h[t][1] += v[1]; h[t][2] += v[2];
    });
  }));
  return h;
}
// nilai(a, sn): jumlah ulasan sesuai jenis ulasan; a = [keluhan, netral, pujian].
const nilai = (a, sn) => SENT[sn].idx === null ? tt(a) : a[SENT[sn].idx];
// semuaTopik(h): triple jumlah SEMUA ulasan (termasuk outlier). tanpaOutlier(h): hanya yang sudah bertopik.
const dariIndeks = (h, ids) => [0, 1, 2].map(k => jum(ids.map(i => h[i][k])));
const semuaTopik = h => dariIndeks(h, h.map((_, i) => i));
const tanpaOutlier = h => dariIndeks(h, h.map((_, i) => i).slice(1));

// UNITS(tampil): daftar unit analisis. Per segmen = 16 unit (1 topik); per kelompok = 4 unit (gabungan topik).
//   Tiap unit: { kode, nama, id (terjemahan), ids (indeks topik 1..16), kata (kata kunci; hanya segmen) }
const _unit = {};
function UNITS(tampil) {
  if (_unit[tampil]) return _unit[tampil];
  return _unit[tampil] = tampil === "kelompok"
    ? Object.keys(APP.kelompok).map(g => ({ kode: "g" + g, nama: APP.kelompok[g], id: "", kata: "",
        ids: APP.segmen.map((s, i) => s.kelompok == g ? i + 1 : -1).filter(i => i > 0) }))
    : APP.segmen.map((s, i) => ({ kode: "s" + i, nama: s.en, id: s.id, kata: s.kata, ids: [i + 1] }));
}
// jumlahUnit(h, u): triple [k,n,p] untuk unit u.
const jumlahUnit = (h, u) => dariIndeks(h, u.ids);
// cariUnit(tampil, kode): unit menurut kode, atau null bila "semua".
const cariUnit = (tampil, kode) => UNITS(tampil).find(u => u.kode === kode) || null;

// susun(h, sn, tampil): peringkat unit (urut jumlah terbesar, tanpa outlier). Tiap baris: unit + { a:[k,n,p], v, anggota }.
function susun(h, sn, tampil) {
  return UNITS(tampil).map(u => {
    const a = jumlahUnit(h, u);
    const anggota = u.ids.length > 1 ? u.ids.map(i => ({ nama: APP.segmen[i - 1].en, v: nilai(h[i], sn) })).sort((x, y) => y.v - x.v) : [];
    return { ...u, a, v: nilai(a, sn), anggota };
  }).filter(b => b.v > 0).sort((x, y) => y.v - x.v);
}

// ---------- 5. KOMPONEN TAMPILAN BERSAMA ----------
// kpi(daftar): kartu angka ringkas. daftar = [[angka, keterangan], ...].
const kpi = d => `<div class="grid">${d.map(x => `<div class="card kpi"><b>${x[0]}</b><span>${x[1]}</span></div>`).join("")}</div>`;
// chipHTML(f, pakai): label pilihan aktif. pakai = daftar kunci yang ditampilkan ("t","p","n","s").
function chipHTML(f, pakai) {
  const c = { t: f.t === "semua" ? "Periode 2022–2025" : "Tahun " + f.t, p: f.p === "semua" ? "Semua provinsi" : namaProvinsi(f.p),
              n: labelSingkat(f.n), s: SENT[f.s].label };
  return `<div class="chips">${pakai.map(k => `<span class="chip">${c[k]}</span>`).join("")}</div>`;
}
// lokasiKalimat(f): "di seluruh Indonesia" / "di Bali".
const lokasiKalimat = f => f.p === "semua" ? "di seluruh Indonesia" : "di " + namaProvinsi(f.p);


// daftarEntitas(f, mode): kelompok negara untuk baris tabel. mode "negara" -> satu entitas per negara; "kawasan" -> satu per kawasan.
//   Hanya negara dalam pilihan "Asal wisatawan" (f.n) yang dihitung. Tiap entitas: { nama, sub, negara:[kunci negara] }.
function daftarEntitas(f, mode) {
  const ada = daftarNegara(f.n);
  if (mode === "kawasan")
    return Object.keys(APP.kawasan).map(k => ({ nama: APP.kawasan[k].nama, sub: "", negara: APP.kawasan[k].negara.filter(c => ada.includes(c)) }))
      .filter(e => e.negara.length);
  return ada.map(c => ({ nama: namaNegara(c), sub: KAWASAN_DARI[c] ? APP.kawasan[KAWASAN_DARI[c]].nama : "", negara: [c] }));
}
// opsiTopik(f): daftar dropdown "Topik" (semua / tiap unit sesuai tampilan) untuk halaman yang memakainya.
const opsiTopik = f => [["semua", "Semua topik"]].concat(UNITS(f.v).map(u => [u.kode, u.nama]));
// WARNA_SENT: warna garis menurut jenis ulasan.
const WARNA_SENT = { semua: "#0a7c86", pujian: "#1b7f4b", netral: "#d9a21b", keluhan: "#c8102e" };

// ---------- 6. HEADER & MENU ----------
// buatHeader(aktif): tulis header + menu ke #hdr. aktif = kunci halaman yang sedang dibuka.
function buatHeader(aktif) {
  $("#hdr").innerHTML = `<div class="top"><span class="logo">🌏 Tourism Insight Indonesia</span>
    <nav>${APP.menu.map(m => `<a href="${m.file}" data-k="${m.kunci}" class="${m.kunci === aktif ? "on" : ""}">${m.label}</a>`).join("")}</nav></div>`;
}

// ---------- 7. FILTER BERSAMA ----------
// Kunci filter -> { label, param URL, kunci state }. State f = { t: tahun, p: provinsi, n: asal, s: jenis, v: tampilan }.
const FILTER = {
  tahun:    { label: "Tahun", param: "tahun", k: "t" },
  provinsi: { label: "Provinsi", param: "prov", k: "p" },
  asal:     { label: "Asal wisatawan", param: "asal", k: "n" },
  jenis:    { label: "Jenis ulasan", param: "jenis", k: "s" },
  tampil:   { label: "Tampilan", param: "tampil", k: "v" }
};
const opsi = (v, t, sel) => `<option value="${v}"${sel ? " selected" : ""}>${t}</option>`;

// opsiFilter(kunci, nilaiSekarang): isi <option> untuk satu filter bersama.
function opsiFilter(kunci, cur) {
  if (kunci === "tahun") return opsi("semua", "Semua tahun (2022–2025)", cur === "semua") + NAMA_THN.map(y => opsi(y, "Tahun " + y, cur == y)).join("");
  if (kunci === "provinsi") return opsi("semua", "Semua provinsi (" + fm(jum(PROVINSI_ADA.map(totalProvinsi))) + ")", cur === "semua") +
    PROVINSI_ADA.map(p => opsi(p, namaProvinsi(p) + " (" + fm(totalProvinsi(p)) + ")", cur === p)).join("");
  if (kunci === "asal") {
    const kaw = Object.keys(APP.kawasan).map(k => ({ k, n: jum(daftarNegara("kawasan:" + k).map(c => TOT_NEGARA[c])) })).sort((a, b) => b.n - a.n);
    const neg = NEGARA_ADA;
    return opsi("semua", "Semua negara", cur === "semua") +
      `<optgroup label="Per kawasan">${kaw.map(x => opsi("kawasan:" + x.k, APP.kawasan[x.k].nama + " (" + fm(x.n) + ")", cur === "kawasan:" + x.k)).join("")}</optgroup>` +
      `<optgroup label="Per negara">${neg.map(c => opsi("negara:" + c, namaNegara(c) + " (" + fm(TOT_NEGARA[c]) + ")", cur === "negara:" + c)).join("")}</optgroup>`;
  }
  if (kunci === "jenis") return Object.keys(SENT).map(k => opsi(k, SENT[k].label, cur === k)).join("");
  return Object.keys(TAMPIL).map(k => opsi(k, TAMPIL[k], cur === k)).join("");
}

// mulaiHalaman(cfg): titik masuk setiap halaman.
//   cfg.aktif  : kunci halaman (untuk menu)
//   cfg.filter : daftar filter bersama yang ditampilkan, mis. ["tahun","provinsi","asal","jenis","tampil"]
//   cfg.ekstra : dropdown khusus halaman: [{ kunci, param, label, opsi:(f,x)=>[[nilai,teks],...] }] (opsi dihitung ulang saat filter berubah); atau kotak cari { kunci, param, label, teks:"placeholder", def:"isi awal" }
//   cfg.sembunyi : (opsional) fungsi (f, x) -> daftar id dropdown yang disembunyikan, mis. ["f-asal", "x-cari"]
//   cfg.gambar : fungsi (f, x) -> HTML hasil; f = state filter bersama, x = nilai dropdown ekstra
// Pilihan filter dibaca dari alamat URL dan ikut terbawa ke halaman lain lewat tautan menu, jadi pemangku kepentingan
// tidak perlu memilih ulang saat pindah menu.
function mulaiHalaman(cfg) {
  buatHeader(cfg.aktif);
  const q = new URLSearchParams(location.search);
  const f = { t: q.get("tahun") || "semua", p: q.get("prov") || "semua", n: q.get("asal") || "semua", s: q.get("jenis") || "semua", v: q.get("tampil") || "segmen" };
  if (!SENT[f.s]) f.s = "semua";
  if (!TAMPIL[f.v]) f.v = "segmen";
  const ekstra = cfg.ekstra || [], x = {};
  const bar = $("#filter");

  // Kerangka dropdown
  bar.innerHTML = cfg.filter.map(k => `<label id="lb-f-${k}">${FILTER[k].label} <select id="f-${k}"></select></label>`).join("") +
    ekstra.map(e => e.teks ? `<label id="lb-x-${e.kunci}">${e.label} <input id="x-${e.kunci}" type="search" placeholder="${e.teks}" value="${(q.get(e.param) ?? e.def ?? "").replace(/"/g, "&quot;")}"></label>`
                          : `<label id="lb-x-${e.kunci}">${e.label} <select id="x-${e.kunci}"></select></label>`).join("");
  cfg.filter.forEach(k => { $("#f-" + k).innerHTML = opsiFilter(k, f[FILTER[k].k]); });
  // isiEkstra(): isi ulang dropdown ekstra (daftarnya dapat bergantung pada filter), pertahankan pilihan bila masih ada.
  const isiEkstra = () => ekstra.filter(e => !e.teks).forEach(e => {
    const daftar = e.opsi(f, x), sel = $("#x-" + e.kunci);
    const pilih = daftar.some(o => o[0] === (x[e.kunci] ?? q.get(e.param))) ? (x[e.kunci] ?? q.get(e.param)) : daftar[0][0];
    sel.innerHTML = daftar.map(o => opsi(o[0], o[1], o[0] === pilih)).join("");
    x[e.kunci] = pilih;
  });
  ekstra.filter(e => e.teks).forEach(e => { x[e.kunci] = $("#x-" + e.kunci).value; });
  isiEkstra();

  // perbarui(): baca dropdown -> state, simpan ke URL, perbarui tautan menu, gambar ulang.
  const perbarui = () => {
    cfg.filter.forEach(k => { f[FILTER[k].k] = $("#f-" + k).value; });
    ekstra.forEach(e => { x[e.kunci] = $("#x-" + e.kunci).value; });   // baca pilihan terbaru dulu,
    isiEkstra();                                                        // lalu isi ulang daftar (mungkin berubah)
    const bersama = new URLSearchParams({ tahun: f.t, prov: f.p, asal: f.n, jenis: f.s, tampil: f.v });
    const lokal = new URLSearchParams(bersama);
    ekstra.forEach(e => lokal.set(e.param, x[e.kunci]));
    try { history.replaceState(null, "", "?" + lokal.toString()); } catch (e) { /* diabaikan */ }
    document.querySelectorAll("nav a").forEach(a => { a.href = APP.menu.find(m => m.kunci === a.dataset.k).file + "?" + bersama.toString(); });
    // Sembunyikan dropdown yang tidak berlaku pada pilihan saat ini (cfg.sembunyi mengembalikan daftar id, mis. ["f-asal"]).
    const sb = cfg.sembunyi ? cfg.sembunyi(f, x) : [];
    bar.querySelectorAll("label").forEach(l => { l.hidden = sb.includes(l.id.replace("lb-", "")); });
    const hasil = cfg.gambar(f, x);
    if (hasil !== undefined) $("#hasil").innerHTML = hasil;     // gambar() boleh mengisi #hasil sendiri (async) dan mengembalikan undefined
  };
  // Kotak cari memicu "change" saat kehilangan fokus (mis. saat tombol di hasil diklik) dan itu menggambar ulang hasil sebelum klik terjadi; abaikan, cukup pakai "input".
  bar.addEventListener("change", e => { if (e.target.type !== "search") perbarui(); });
  let _tm; bar.addEventListener("input", e => { if (e.target.type === "search") { clearTimeout(_tm); _tm = setTimeout(perbarui, 350); } });   // kotak cari: tunggu selesai mengetik
  perbarui();
}

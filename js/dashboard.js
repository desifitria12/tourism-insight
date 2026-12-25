/* ==================================================================
   dashboard.js - HALAMAN DASHBOARD
   Urutan fokus topik menurut filter (tahun, provinsi, asal wisatawan, jenis ulasan, tampilan).
   Dropdown "Cakupan": "Semua data" (awal) atau "Per objek wisata" (objek yang diulas; dropdown objek terbanyak dan kotak cari, tanpa objek otomatis).
   Data per objek (js/data-objek.js, +- 2,6 MB) baru dimuat saat "Per objek wisata" dipilih.
   Memakai fungsi bersama di umum.js.
   ================================================================== */

// barisHTML(b, i, maks, sn): satu baris peringkat: nomor, nama, jumlah, batang, dan rincian.
//   Semua ulasan -> batang bertumpuk (pujian/netral/keluhan) + tiga angka. Satu jenis -> batang satu warna.
function barisHTML(b, i, maks, sn) {
  const lebar = b.v / maks * 100;
  let batang, rinci = "";
  if (sn === "semua") {
    const tot = b.v || 1;
    batang = `<div class="bar" style="width:${lebar}%"><i class="pj" style="width:${b.a[2] / tot * 100}%"></i><i class="nt" style="width:${b.a[1] / tot * 100}%"></i><i class="kl" style="width:${b.a[0] / tot * 100}%"></i></div>`;
    rinci = `<div class="rinci"><span><i class="dot pj"></i>Pujian <b>${fm(b.a[2])}</b></span><span><i class="dot nt"></i>Netral <b>${fm(b.a[1])}</b></span><span><i class="dot kl"></i>Keluhan <b>${fm(b.a[0])}</b></span></div>`;
  } else {
    batang = `<div class="bar"><i class="${SENT[sn].kls}" style="width:${lebar}%"></i></div>`;
  }
  const anggota = b.anggota.length ? `<div class="anggota">Terdiri dari: ${b.anggota.filter(x => x.v > 0).map(x => `${x.nama} (${fm(x.v)})`).join(", ")}</div>` : "";
  return `<div class="rk"><div class="no">${i + 1}</div><div>
    <div class="nm"><span><b>${b.nama}</b>${b.id ? ` <span class="id">· ${b.id}</span>` : ""}</span><span class="jml">${fm(b.v)}</span></div>
    ${batang}${rinci}${anggota}</div></div>`;
}


// ---------- Tampilan bersama (semua data maupun satu objek) ----------
// tampilkan(f, hFn, konteks, chips, atas, bawah): kalimat ringkasan, urutan fokus, dan tabel fokus utama tiap tahun.
//   hFn(daftarTahun) -> array 17 triple [k,n,p] per topik untuk cakupan yang dipilih (semua data atau satu objek).
//   konteks = frasa lokasi/asal untuk kalimat; chips = HTML label pilihan; atas/bawah = HTML tambahan sebelum/sesudah kartu utama.
function tampilkan(f, hFn, konteks, chips, atas, bawah) {
  const tahun = daftarTahun(f.t), h = hFn(tahun);
  const urut = susun(h, f.s, f.v);
  const outlier = nilai(h[0], f.s), tot = jum(h.map(a => nilai(a, f.s)));
  const thn = f.t === "semua" ? "Periode 2022–2025" : "Tahun " + f.t;
  const bag = f.v === "kelompok" ? "kelompok" : "segmen";
  const unit = f.s === "semua" ? "ulasan" : SENT[f.s].ket;

  let ring;
  if (!urut.length) ring = "Tidak ada data untuk pilihan ini.";
  else {
    const sebut = x => `<b>${x.nama}</b> (${fm(x.v)})`;
    const lain = urut.slice(1, 3).map(sebut);
    ring = `${thn}, pada ${SENT[f.s].ket} ${konteks}, ${bag} yang paling banyak disebut adalah ${sebut(urut[0])}` +
      (lain.length ? `, disusul ${lain.join(" dan ")}.` : ".");
  }

  const perTahun = NAMA_THN.map((y, i) => {
    const u = susun(hFn([i]), f.s, f.v);
    const sel = tahun.length === 1 && tahun[0] === i;
    const t3 = [0, 1, 2].map(k => u[k] ? `${u[k].nama} <span class="note">(${fm(u[k].v)})</span>` : "-");
    return `<tr class="${sel ? "pilih" : ""}"><td>${y}</td><td>${t3[0]}</td><td>${t3[1]}</td><td>${t3[2]}</td></tr>`;
  }).join("");

  const maks = urut.length ? urut[0].v : 1;
  return `${atas}
    <div class="card ring">${ring}</div>
    <div class="card">
      <h2>Urutan fokus ${bag} · ${fm(tot - outlier)} ${unit}</h2>
      ${chips}
      ${urut.map((b, i) => barisHTML(b, i, maks, f.s)).join("") || "<p>Tidak ada data.</p>"}
      <p class="note">Angka = jumlah ulasan. Ulasan yang belum masuk topik mana pun (outlier, ${fm(outlier)} ulasan) tidak diperingkat. Pujian = rating 4–5, netral = 3, keluhan = 1–2.</p>
    </div>
    <div class="card sw">
      <h2>Fokus utama tiap tahun</h2>
      <table><tr><th>Tahun</th><th>Peringkat 1</th><th>Peringkat 2</th><th>Peringkat 3</th></tr>${perTahun}</table>
      <p class="note">Mengikuti pilihan provinsi, asal wisatawan, jenis ulasan, dan tampilan di atas.</p>
    </div>${bawah}`;
}

// ---------- Cakupan "Semua data" ----------
function gambarSemua(f) {
  const negara = daftarNegara(f.n);
  return tampilkan(f, ty => hitung(f.p, negara, ty), `${labelNegara(f.n)} ${lokasiKalimat(f)}`, chipHTML(f, ["t", "p", "n", "s"]), "", "");
}

// ---------- Cakupan "Per objek wisata" ----------
const MAX_TOP = 100;           // jumlah objek pada dropdown "Objek dengan ulasan terbanyak"
const MAX_HASIL = 10;          // jumlah hasil pencarian yang ditampilkan sebagai daftar
let SEL = null;                // indeks OBJEK yang dipilih (awal: belum ada, tidak ada objek otomatis)
let OBJEK_SIAP = null;         // Promise pemuatan data objek (dimuat sekali)
let TOK = 0;                   // penanda gambar terbaru, agar hasil lama yang terlambat tidak menimpa

// muatObjek(): muat js/data-objek.js sekali (sisipkan <script>) sekali.
function muatObjek() {
  if (!OBJEK_SIAP) OBJEK_SIAP = new Promise((ok, gagal) => {
    const s = document.createElement("script");
    s.src = "js/data-objek.js";
    s.onload = () => { ok(); };
    s.onerror = () => { OBJEK_SIAP = null; gagal(new Error("js/data-objek.js tidak dapat dimuat")); };
    document.head.appendChild(s);
  });
  return OBJEK_SIAP;
}
// daftarObjek(f, cari): indeks OBJEK yang cocok dengan provinsi (f.p) dan kata cari; nama yang diawali kata cari didahulukan,
// lalu ulasan terbanyak. Mengembalikan { idx: [maks. MAX_HASIL indeks], jumlah: total cocok }.
function daftarObjek(f, cari) {
  const q = (cari || "").trim().toLowerCase(), cocok = [];
  OBJEK.forEach((o, i) => {
    if (f.p !== "semua" && o[1] !== f.p) return;
    const n = o[0].toLowerCase();
    if (q && !n.includes(q)) return;
    cocok.push([i, q && n.startsWith(q) ? 0 : 1]);
  });
  cocok.sort((a, b) => a[1] - b[1] || a[0] - b[0]);       // OBJEK sudah urut ulasan terbanyak
  return { idx: cocok.slice(0, MAX_HASIL).map(c => c[0]), jumlah: cocok.length };
}
// hObjek(o, tahun): array 17 triple [k,n,p] per topik untuk objek o pada daftar tahun.
const hObjek = (o, tahun) => Array.from({ length: 17 }, (_, t) => [0, 1, 2].map(s => jum(tahun.map(y => o[3][(t * 4 + y) * 3 + s]))));
// pilih(i): dipanggil saat hasil pencarian diklik; simpan pilihan lalu gambar ulang lewat peristiwa "change".
function pilih(i) { SEL = i; $("#filter").dispatchEvent(new Event("change")); }

// pilihTop(i): dipanggil dari dropdown "Objek dengan ulasan terbanyak"; kotak cari diisi nama objek agar objek itu tampil.
function pilihTop(i) { $("#x-cari").value = OBJEK[i][0]; pilih(i); }

// ddTop(f, i, o): dropdown "Objek dengan ulasan terbanyak": 100 objek teratas (mengikuti filter provinsi). i = indeks terpilih (null = belum ada pilihan).
function ddTop(f, i) {
  const top = []; OBJEK.forEach((ob, k) => { if (top.length < MAX_TOP && (f.p === "semua" || ob[1] === f.p)) top.push(k); });
  const awal = i === null ? '<option value="" selected>— pilih objek dengan ulasan terbanyak —</option>' : "";
  const luar = i === null || top.includes(i) ? "" : `<option value="${i}" selected>(pilihan dari pencarian) ${cap(OBJEK[i][0])}</option>`;
  return `<label class="dd-top">Objek dengan ulasan terbanyak <select id="dd-top" onchange="if(this.value!=='')pilihTop(+this.value)">${awal}${top.map((k, n) => `<option value="${k}"${k === i ? " selected" : ""}>${n + 1}. ${cap(OBJEK[k][0])} · ${namaProvinsi(OBJEK[k][1])} · ${fm(OBJEK[k][2])} ulasan</option>`).join("")}${luar}</select></label>`;
}

// gambarObjek(f, x): daftar hasil pencarian + dashboard untuk objek terpilih. Tanpa pencarian dan tanpa pilihan: hanya pilihan objek (tidak ada objek otomatis).
function gambarObjek(f, x) {
  const kosong = !(x.cari || "").trim();
  if (SEL !== null && f.p !== "semua" && OBJEK[SEL][1] !== f.p) SEL = null;
  if (kosong && SEL === null) return `<div class="card">${ddTop(f, null)}<p class="note" style="margin:0">Pilih objek wisata dari dropdown di atas, atau ketik namanya di kotak "Cari objek wisata".</p></div>`;
  const d = daftarObjek(f, x.cari);
  if (!d.idx.length) return '<div class="card">Tidak ada objek wisata yang cocok dengan pencarian' + (f.p !== "semua" ? " di " + namaProvinsi(f.p) : "") + '. Ubah kata pencarian atau pilih "Semua provinsi". Objek dengan &lt; 20 ulasan ada di menu Data Lengkap.</div>';
  const i = kosong ? SEL : d.idx.includes(SEL) ? SEL : d.idx[0], o = OBJEK[i];
  const dd = ddTop(f, i);
  const daftar = `<div class="card">${dd}<h2>Hasil pencarian <span class="note">(${fm(d.jumlah)} objek${d.jumlah > MAX_HASIL ? ", " + MAX_HASIL + " teratas menurut jumlah ulasan" : ""})</span></h2>
    <div class="hasil-cari">${d.idx.map(k => `<button class="btn${k === i ? " on" : ""}" onclick="pilih(${k})">${cap(OBJEK[k][0])} <span class="note">· ${namaProvinsi(OBJEK[k][1])} · ${fm(OBJEK[k][2])}</span></button>`).join("")}</div></div>`;
  const a = semuaTopik(hObjek(o, daftarTahun(f.t)));
  const judul = `<div class="card"><h2 style="margin:0">${cap(o[0])}</h2><div class="note">${namaProvinsi(o[1])} · ${fm(o[2])} ulasan periode 2022–2025</div>
    <p style="margin:10px 0 0"><a class="btn" href="data-lengkap.html?prov=${encodeURIComponent(o[1])}&cari=${encodeURIComponent(o[0])}">Lihat semua ulasan objek ini →</a></p></div>
    ${kpi([[fm(tt(a)), (f.t === "semua" ? "ulasan 2022–2025" : "ulasan " + f.t)], [fm(a[2]), "pujian"], [fm(a[1]), "netral"], [fm(a[0]), "keluhan"]])}`;
  const neg = o[4].map(c => ({ nama: namaNegara(c[0]), a: [c[1], c[2], c[3]] })).map(c => ({ ...c, v: nilai(c.a, f.s) })).filter(c => c.v > 0).sort((p, q) => q.v - p.v);
  const mn = neg.length ? neg[0].v : 1;
  const negara = `<div class="card sw"><h2>Negara asal terbanyak (maks. 10, periode 2022–2025)</h2>
    <table><tr><th>#</th><th>Negara</th><th>${SENT[f.s].label}</th><th class="r">Pujian</th><th class="r">Netral</th><th class="r">Keluhan</th></tr>${neg.map((c, j) => `<tr><td>${j + 1}</td><td><b>${c.nama}</b></td>
    <td class="bw"><b>${fm(c.v)}</b><div class="bar"><i class="${SENT[f.s].kls}" style="width:${c.v / mn * 100}%"></i></div></td><td class="r">${fm(c.a[2])}</td><td class="r">${fm(c.a[1])}</td><td class="r">${fm(c.a[0])}</td></tr>`).join("") || '<tr><td colspan="6">Tidak ada data.</td></tr>'}</table>
    <p class="note">Filter asal wisatawan tidak berlaku pada tampilan per objek.</p></div>`;
  const chips = `<div class="chips"><span class="chip">${f.t === "semua" ? "Periode 2022–2025" : "Tahun " + f.t}</span><span class="chip">${cap(o[0])}</span><span class="chip">${SENT[f.s].label}</span></div>`;
  return tampilkan(f, ty => hObjek(o, ty), `di objek ${cap(o[0])} (${namaProvinsi(o[1])})`, chips, daftar + judul, negara);
}

// gambar(f, x): pilih cakupan menurut dropdown "Cakupan".
//   Per objek: kotak cari kosong dan belum ada pilihan -> hanya menampilkan pilihan objek (tanpa objek otomatis).
//   Data objek dimuat sekali (lazy); hasil digambar ke #hasil setelah siap (fungsi mengembalikan undefined).
function gambar(f, x) {
  const tok = ++TOK;
  if (x.cakupan !== "objek") return gambarSemua(f);
  $("#hasil").innerHTML = '<p class="note">Memuat data objek wisata…</p>';
  muatObjek().then(() => { if (tok === TOK) $("#hasil").innerHTML = gambarObjek(f, x); })
    .catch(e => { if (tok === TOK) $("#hasil").innerHTML = '<div class="card peringatan">Gagal memuat data objek: ' + e.message + "</div>"; });
}

mulaiHalaman({
  aktif: "beranda", filter: ["tahun", "provinsi", "asal", "jenis", "tampil"],
  ekstra: [
    { kunci: "cakupan", param: "cakupan", label: "Cakupan data", opsi: () => [["semua", "Semua data"], ["objek", "Per objek wisata"]] },
    { kunci: "cari", param: "cari", label: "Cari objek wisata", teks: "ketik nama objek wisata…" }
  ],
  sembunyi: (f, x) => x.cakupan === "objek" ? ["f-asal"] : ["x-cari"],
  gambar
});

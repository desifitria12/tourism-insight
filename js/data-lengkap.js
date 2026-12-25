/* ==================================================================
   data-lengkap.js - HALAMAN DATA LENGKAP (versi full data)
   Menelusuri SELURUH 688.883 ulasan dari data/data-1..6.csv.gz (data.csv yang dipecah & dikompres agar muat di GitHub)
   (kolom: province, destinasion, date, review, reviewer_country, rating, Topic, topic_prob, topic_label).
   File dimuat sekali di browser (+- 107 MB), di-parse langsung dari byte, lalu difilter tanpa server.
   Filter: tahun, provinsi, asal wisatawan, jenis ulasan, tampilan (menentukan daftar topik), topik, dan cari nama objek.
   Bila halaman dibuka langsung dari folder (file://), browser tidak mengizinkan fetch otomatis;
   halaman perlu dibuka lewat server (XAMPP/localhost). Tidak ada fitur unggah file: data bersifat tetap.
   ================================================================== */

const PS = 50, DATA_URL = "data/data.csv";
// DT = hasil parse (null sebelum dimuat); DLOAD = Promise pemuatan (agar tidak dimuat dua kali); TD = pengubah byte -> teks UTF-8.
let DT = null, DLOAD = null;
const TD = new TextDecoder("utf-8");
// M = state tabel: page = halaman, res = nomor baris hasil filter, sig = tanda filter terakhir, tok = penanda proses terbaru, f/x = filter terakhir.
const M = { page: 0, res: [], sig: "", tok: 0, f: null, x: null };
// esc(s): escape karakter HTML agar teks ulasan aman ditampilkan.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// normProv/normNeg: samakan nama di CSV dengan kunci pada config (provinsi kosong = Sumatera Barat; "autralia" = australia; negara kosong = APP.negaraKosong, negara dengan data tersedikit).
const normProv = s => s.toLowerCase() || "sumatra barat";
const normNeg = s => { s = s.toLowerCase(); return s === "autralia" ? "australia" : s || APP.negaraKosong; };

// parseCSV(buf, onp) : membaca isi data.csv (buf = Uint8Array byte file) LANGSUNG dari byte,
// tanpa membuat 688 ribu objek, supaya hemat memori dan cepat. onp(0..1) = callback progres (opsional).
// Mendukung format CSV bertanda kutip (nama destinasi yang mengandung koma).
// Mengembalikan objek kolom-kolom bertipe array (satu entri per ulasan):
//   p = id provinsi, d = id destinasi, c = id negara, r = rating, t = indeks segmen (topik + 1; outlier = 0),
//   dt = tanggal sebagai angka yyyymmdd, rs/re = posisi awal/akhir teks ulasan di dalam buf,
//   ord = urutan nomor baris dari tanggal terbaru; PV/DST/CTY = kamus nama provinsi/destinasi/negara.
function parseCSV(buf,onp){const N=buf.length,cols={};let pos=0;
// rd() : baca SATU baris CSV dari posisi 'pos' -> array field [awal, akhir, teks bila bertanda kutip].
const rd=()=>{const f=[];let s=pos;while(pos<N){const c=buf[pos];if(c===34){let a=++pos,esc=false;while(pos<N){if(buf[pos]===34){if(buf[pos+1]===34){esc=true;pos+=2;continue}break}pos++}const b=pos;pos++;let t=TD.decode(buf.subarray(a,b));if(esc)t=t.replace(/""/g,'"');f.push([a,b,t])}else{let a=pos;while(pos<N&&buf[pos]!==44&&buf[pos]!==10&&buf[pos]!==13)pos++;f.push([a,pos,null])}
if(buf[pos]===44){pos++;continue}if(buf[pos]===13)pos++;if(buf[pos]===10)pos++;break}return f};
// Baca baris judul, cari nomor kolom tiap nama kolom (urutan kolom bebas).
const head=rd().map(x=>(x[2]??TD.decode(buf.subarray(x[0],x[1]))).trim().replace(/^﻿/,"").toLowerCase());head.forEach((h,i)=>cols[h]=i);
// Pastikan kolom wajib ada; bila tidak, hentikan dengan pesan jelas.
for(const k of["province","destinasion","date","review","reviewer_country","rating","topic"])if(!(k in cols))throw new Error("Kolom '"+k+"' tidak ada di file data");
const cP=cols.province,cD=cols.destinasion,cT=cols.date,cR=cols.review,cC=cols.reviewer_country,cG=cols.rating,cO=cols.topic;
// Siapkan array kolom (kapasitas awal ~1/150 ukuran file; otomatis membesar lewat grow()).
const cap0=Math.max(1000,Math.floor(N/150)),mk=()=>({m:new Map,l:[]});const PV=mk(),DS=mk(),CT=mk();
let p=new Uint8Array(cap0),d=new Uint16Array(cap0),r=new Uint8Array(cap0),c=new Uint8Array(cap0),t=new Uint8Array(cap0),dt=new Uint32Array(cap0),rs=new Uint32Array(cap0),re=new Uint32Array(cap0),n=0;
// grow() : gandakan kapasitas semua array kolom bila penuh.
const grow=()=>{const g=(a,T)=>{const b=new T(a.length*2);b.set(a);return b};p=g(p,Uint8Array);d=g(d,Uint16Array);r=g(r,Uint8Array);c=g(c,Uint8Array);t=g(t,Uint8Array);dt=g(dt,Uint32Array);rs=g(rs,Uint32Array);re=g(re,Uint32Array)};
// id(D, f) : beri nomor unik untuk teks field f (kamus D); teks baru dicatat di D.l, yang sudah ada dipakai ulang.
const id=(D,f)=>{let k="";if(f[2]!==null)k=f[2];else{for(let i=f[0];i<f[1];i++)k+=String.fromCharCode(buf[i])}let v=D.m.get(k);if(v===undefined){v=D.l.length;D.m.set(k,v);D.l.push(f[2]!==null?f[2]:TD.decode(buf.subarray(f[0],f[1])))}return v};
// num(f) : ubah field angka menjadi number.
const num=f=>{let v=0;for(let i=f[0];i<f[1];i++)v=v*10+buf[i]-48;return v};
// Optimasi: data terurut per provinsi & destinasi, jadi bila sama dengan baris sebelumnya, id dipakai ulang.
let lastP=null,lastPi=0,lastD=null,lastDi=0,tick=0;
// Loop utama: satu putaran = satu baris ulasan (satu baris CSV).
while(pos<N){const f=rd();if(f.length<=cO)continue;
// Provinsi & destinasi (id dipakai ulang bila sama dengan baris sebelumnya).
const fp=f[cP],fd=f[cD];
if(!(lastP&&lastP[2]===fp[2]&&lastP[1]-lastP[0]===fp[1]-fp[0]&&same(buf,lastP,fp))){lastPi=id(PV,fp)}lastP=fp;
if(!(lastD&&lastD[2]===fd[2]&&lastD[1]-lastD[0]===fd[1]-fd[0]&&same(buf,lastD,fd))){lastDi=id(DS,fd)}lastD=fd;
// Simpan nilai tiap kolom untuk ulasan ke-n: provinsi, destinasi, negara, rating.
if(n===p.length)grow();
p[n]=lastPi;d[n]=lastDi;c[n]=id(CT,f[cC]);r[n]=buf[f[cG][0]]-48;
// Tanggal 'yyyy-mm-dd' diubah menjadi angka yyyymmdd (mudah diurutkan).
const ds=f[cT];dt[n]=(buf[ds[0]]-48)*1e7+(buf[ds[0]+1]-48)*1e6+(buf[ds[0]+2]-48)*1e5+(buf[ds[0]+3]-48)*1e4+(buf[ds[0]+5]-48)*1e3+(buf[ds[0]+6]-48)*100+(buf[ds[0]+8]-48)*10+(buf[ds[0]+9]-48);
// Kolom Topic: -1 (outlier) -> indeks 0; topik 0..15 -> indeks 1..16 (sama dengan S di config.js).
const fo=f[cO];t[n]=buf[fo[0]]===45?0:num(fo)+1;
// Simpan posisi teks ulasan di buf (teksnya baru dibaca saat ditampilkan).
rs[n]=f[cR][0];re[n]=f[cR][1];n++;if(onp&&(++tick&32767)===0)onp(pos/N)}
// Urutkan semua ulasan dari tanggal terbaru (kunci = tanggal terbalik, lalu nomor baris agar stabil).
const key=new Float64Array(n);for(let i=0;i<n;i++)key[i]=(99999999-dt[i])*1048576+i;key.sort();const ord=new Uint32Array(n);for(let i=0;i<n;i++)ord[i]=key[i]%1048576;
// Kembalikan seluruh hasil parse.
return{buf,n,p,d,r,c,t,dt,rs,re,ord,PV:PV.l,DST:DS.l,DL:DS.l.map(x=>x.toLowerCase()),CTY:CT.l}}
// same(b, x, y) : bandingkan dua potongan byte di buf (x, y = [awal, akhir]); true bila isinya sama.
function same(b,x,y){for(let i=x[0],j=y[0];i<x[1];i++,j++)if(b[i]!==b[j])return false;return true}
// fetchData(prog) : unduh data/data.csv dengan fetch, laporkan progres lewat prog(0..1).
// Gagal (mis. dibuka via file://) -> melempar error, ditangkap oleh loadData().
async function fetchData(prog){const r=await fetch(DATA_URL);if(!r.ok)throw new Error("HTTP "+r.status);const len=+r.headers.get("content-length")||0;if(!r.body||!len)return new Uint8Array(await r.arrayBuffer());
const out=new Uint8Array(len),rd=r.body.getReader();let o=0;for(;;){const{done,value}=await rd.read();if(done)break;out.set(value,o);o+=value.length;prog(o/len)}return o==len?out:out.subarray(0,o)}

// setMsg(teks, persen): pesan status di area hasil (#mres).
const setMsg = (t, pc) => { const o = $("#mres"); if (o) o.innerHTML = '<p class="note">' + t + (pc != null ? " " + Math.round(pc * 100) + "%" : "") + "</p>"; };
// wait(): jeda singkat agar browser sempat menggambar pesan status sebelum proses berat.
const wait = () => new Promise(ok => setTimeout(ok, 20));
// fetchGz(prog): cadangan untuk versi web (hosting): data dipecah jadi data/data-1.csv.gz, data-2.csv.gz, ... lalu digabung kembali.
async function fetchGz(prog){const parts=[];for(let i=1;;i++){const r=await fetch("data/data-"+i+".csv.gz");if(!r.ok){if(i===1)throw new Error("HTTP "+r.status);break}
  parts.push(new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()));prog(i/6)}
  const out=new Uint8Array(parts.reduce((n,x)=>n+x.length,0));let o=0;parts.forEach(x=>{out.set(x,o);o+=x.length});return out}
// loadData(): pastikan data termuat. (1) pakai cache DT, (2) gabungkan data/data-1..6.csv.gz, (3) bila tidak ada coba data/data.csv.
// Gagal semuanya (mis. dibuka via file://) -> melempar "NEEDSERVER".
async function loadData() {
  if (DT) return DT;
  if (!DLOAD) DLOAD = (async () => {
    let buf; const m = "Memuat data ulasan (±107 MB)…";
    setMsg(m);
    try { buf = await fetchGz(x => setMsg(m, x)); }
    catch (e) { try { buf = await fetchData(x => setMsg(m, x)); } catch (e2) { throw "NEEDSERVER"; } }
    setMsg("Memproses data…"); await wait();
    return DT = parseCSV(buf, x => setMsg("Memproses data…", x));
  })();
  try { return await DLOAD; } catch (e) { DLOAD = null; throw e; }
}
// fail(e): pesan galat.
function fail(e) {
  $("#mres").innerHTML = e === "NEEDSERVER"
    ? '<div class="card peringatan"><b>Data belum dapat dimuat.</b> Halaman ini perlu dibuka lewat server, bukan langsung dari folder (file://). Jalankan lewat XAMPP: letakkan folder project di <b>htdocs</b>, lalu buka <b>http://localhost/nama-folder/data-lengkap.html</b>. Pastikan folder <b>data/</b> berisi data-1.csv.gz sampai data-6.csv.gz.</div>'
    : '<div class="card peringatan">Gagal memuat data: ' + esc(e && e.message || e) + "</div>";
}

// tandai(daftarKunci, namaList, norm): array 0/1 per id kamus; 1 bila nama (setelah norm) ada di daftarKunci.
const tandai = (kunci, list, norm) => { const a = new Uint8Array(list.length); list.forEach((n, i) => { if (kunci.includes(norm(n))) a[i] = 1; }); return a; };

// refresh(): terapkan filter (M.f, M.x) pada semua ulasan -> M.res (nomor baris, terbaru di atas), lalu show().
async function refresh() {
  const tok = ++M.tok, f = M.f, x = M.x;
  let X; try { X = await loadData(); } catch (e) { if (tok === M.tok) fail(e); return; }
  if (tok !== M.tok) return;
  const pv = f.p === "semua" ? null : tandai([f.p], X.PV, normProv);
  const ng = f.n === "semua" ? null : tandai(daftarNegara(f.n), X.CTY, normNeg);
  const unit = cariUnit(f.v, x.topik), sel = new Uint8Array(32);
  if (unit) unit.ids.forEach(i => { sel[i] = 1; });
  const q = (x.cari || "").trim().toLowerCase();
  const th = f.t === "semua" ? 0 : +f.t, sv = f.s === "semua" ? -1 : SENT[f.s].idx;
  const { ord, t, p, r, d, c, dt } = X, out = [], jml = [0, 0, 0];
  let ds = null; if (q) { ds = new Uint8Array(X.DST.length); X.DL.forEach((n, k) => { if (n.includes(q)) ds[k] = 1; }); }
  for (let j = 0; j < X.n; j++) {
    const k = ord[j];
    if (unit && !sel[t[k]]) continue;
    if (pv && !pv[p[k]]) continue;
    if (ng && !ng[c[k]]) continue;
    if (th && Math.floor(dt[k] / 10000) !== th) continue;
    const s = r[k] <= 2 ? 0 : r[k] === 3 ? 1 : 2;
    if (sv >= 0 && s !== sv) continue;
    if (ds && !ds[d[k]]) continue;
    out.push(k); jml[s]++;
  }
  M.res = out; M.jml = jml; show();
}

// tgl(v): tanggal yyyymmdd (angka) -> "yyyy-mm-dd".
const tgl = v => Math.floor(v / 10000) + "-" + String(Math.floor(v / 100) % 100).padStart(2, "0") + "-" + String(v % 100).padStart(2, "0");
// namaTopik(i): label topik indeks i (0 = outlier).
const namaTopik = i => i ? APP.segmen[i - 1].en : "Outlier (belum bertopik)";
// show(): tampilkan satu halaman (PS baris) dari M.res + ringkasan + tombol halaman + tombol unduh.
function show() {
  const o = $("#mres"), n = M.res.length, pages = Math.max(1, Math.ceil(n / PS)), X = DT;
  M.page = Math.min(M.page, pages - 1);
  const rows = M.res.slice(M.page * PS, M.page * PS + PS).map(k => {
    const r = X.r[k];
    return `<tr><td><b>${esc(cap(X.DST[X.d[k]]))}</b><div class="note">${esc(namaProvinsi(normProv(X.PV[X.p[k]])))}</div></td><td style="white-space:nowrap">${tgl(X.dt[k])}</td>
      <td style="white-space:nowrap">${"★".repeat(r)} ${r}</td><td>${esc(namaNegara(normNeg(X.CTY[X.c[k]])))}</td><td>${esc(namaTopik(X.t[k]))}</td>
      <td class="rv">${esc(TD.decode(X.buf.subarray(X.rs[k], X.re[k])))}</td></tr>`;
  }).join("");
  o.innerHTML = `${kpi([[fm(n), "ulasan ditemukan"], [fm(M.jml[2]), "pujian"], [fm(M.jml[1]), "netral"], [fm(M.jml[0]), "keluhan"]])}
    <div class="card sw">${n ? `<table><tr><th>Objek wisata</th><th>Tanggal</th><th>Rating</th><th>Negara</th><th>Topik</th><th>Ulasan</th></tr>${rows}</table>
      <div class="pg"><button class="btn" ${M.page ? "" : "disabled"} onclick="ganti(-1)">‹ Sebelumnya</button><span>Halaman ${fm(M.page + 1)} / ${fm(pages)}</span><button class="btn" ${M.page < pages - 1 ? "" : "disabled"} onclick="ganti(1)">Berikutnya ›</button>
      <button class="btn" style="margin-left:auto" onclick="unduh()">⬇ Unduh hasil (CSV, ${fm(n)} baris)</button></div>`
      : "<p>Tidak ada ulasan yang cocok dengan pilihan ini.</p>"}
      <p class="note">Terbaru di atas. Teks ulasan sudah melalui pra-pemrosesan (bukan kalimat asli TripAdvisor). Topik = hasil BERTopic.</p></div>`;
}
// ganti(d): pindah halaman tabel sebanyak d.
function ganti(d) { M.page += d; show(); scrollTo(0, 0); }
// unduh(): simpan SEMUA hasil filter (tanpa batas baris) sebagai berkas CSV. Dibangun per 20.000 baris menjadi potongan Blob
// supaya hemat memori walau hasilnya seluruh 688.883 ulasan (±107 MB).
function unduh() {
  const X = DT, q = s => '"' + String(s).replace(/"/g, '""') + '"', bagian = ["\ufeffprovinsi,objek,tanggal,negara,rating,topik,ulasan\n"];
  for (let j = 0; j < M.res.length; j += 20000) {
    const baris = M.res.slice(j, j + 20000).map(k => [q(normProv(X.PV[X.p[k]])), q(X.DST[X.d[k]]), tgl(X.dt[k]), q(normNeg(X.CTY[X.c[k]])), X.r[k], q(namaTopik(X.t[k])), q(TD.decode(X.buf.subarray(X.rs[k], X.re[k])))].join(","));
    bagian.push(baris.join("\n") + "\n");
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(bagian, { type: "text/csv;charset=utf-8" }));
  a.download = "ulasan-terfilter.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

// gambar(f, x): dipanggil tiap filter berubah. Kembalikan kerangka #mres, lalu jalankan refresh() (data dimuat sekali).
function gambar(f, x) {
  // Sinkron dropdown "Objek terbanyak" dengan kotak cari: memilih objek -> kotak cari terisi nama objek itu;
  // mengetik sendiri di kotak cari (nama berbeda) -> dropdown kembali ke "— pilih —".
  if (x.top && x.top !== M.lastTop) { x.cari = x.top; $("#x-cari").value = x.top; }
  else if (x.top && (x.cari || "").trim().toLowerCase() !== x.top) { x.top = ""; $("#x-top").value = ""; }
  M.lastTop = x.top;
  const sig = JSON.stringify([f, x]);
  if (sig !== M.sig) { M.sig = sig; M.page = 0; }
  M.f = { ...f }; M.x = { ...x };
  setTimeout(refresh, 0);
  return '<div id="mres"><p class="note">Menyiapkan…</p></div>';
}

// opsiTop(f): dropdown 300 objek dengan ulasan terbanyak (mengikuti filter provinsi). Memilih satu objek mengisi kotak cari.
const opsiTop = f => [["", "— pilih objek dengan ulasan terbanyak —"]].concat(OBJEK_TOP.filter(o => f.p === "semua" || o[1] === f.p)
  .map((o, n) => [o[0], (n + 1) + ". " + cap(o[0]) + " · " + namaProvinsi(o[1]) + " · " + fm(o[2])]));

mulaiHalaman({
  aktif: "lengkap", filter: ["tahun", "provinsi", "asal", "jenis", "tampil"],
  ekstra: [
    { kunci: "top", param: "top", label: "Objek terbanyak", opsi: opsiTop },
    { kunci: "topik", param: "topik", label: "Topik", opsi: opsiTopik },
    { kunci: "cari", param: "cari", label: "Cari nama objek", teks: "ketik nama objek wisata…" }
  ],
  gambar
});

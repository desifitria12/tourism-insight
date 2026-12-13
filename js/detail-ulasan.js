/* ==================================================================
   detail-ulasan.js - TOTAL PER KELOMPOK + DETAIL ULASAN
   Fitur 'Detail ulasan': jendela (modal) berisi tabel semua ulasan, dengan filter
   topik/kelompok, sentimen, provinsi, dan pencarian nama destinasi.
   Semua data ulasan berasal dari data/data-1.csv … data-5.csv (satu CSV yang dipecah 5 agar muat di batas GitHub; digabung lagi di browser) (kolom:
   province, destinasion, date, review, reviewer_country, rating, Topic, topic_prob, topic_label).
   File itu dimuat sekali (saat tombol Detail pertama diklik), di-parse di browser, dan di-cache di variabel DT.
   Bila dibuka langsung dari folder (file://), browser tidak mengizinkan fetch otomatis
   sehingga pengguna diminta memilih data.csv lewat tombol 'Choose File' (pickFile).
   ================================================================== */

// gsum(g) : jumlah [keluhan, netral, pujian] semua segmen dalam kelompok g untuk wilayah terpilih.
const gsum=g=>{const r=[0,0,0];A().forEach((a,i)=>{if(G[i]==g)for(let k=0;k<3;k++)r[k]+=a[k]});return r};
// grpIds(g) : daftar indeks segmen yang masuk kelompok g (berdasarkan G di config.js).
const grpIds=g=>S.map((_,i)=>i).filter(i=>G[i]==g);
// groupCard() : kartu tabel 'Total per kelompok topik' (ulasan, keluhan, netral, pujian, % keluhan)
// beserta tombol Detail per kelompok. Disisipkan ke halaman Segmen Minat dan Detail Keluhan (lihat di bawah).
function groupCard(){const rows=[1,2,3,4,0].map(g=>{const s=gsum(g),n=sum(s),ids=grpIds(g);return `<tr><td>${TH[g]}</td><td>${ids.map(i=>(i-1)+": "+S[i]).join("; ")}</td><td>${fm(n)}</td><td>${fm(s[0])}</td><td>${fm(s[1])}</td><td>${fm(s[2])}</td><td><span class="tag ${col(n?s[0]/n*100:0)}">${f1(n?s[0]/n*100:0)}%</span></td><td><button class="btn noprint" onclick="det('g${g}')">Detail</button></td></tr>`}).join("");
const t=A().reduce((r,a)=>[r[0]+a[0],r[1]+a[1],r[2]+a[2]],[0,0,0]),n=sum(t);
return `<div class="card sw"><h2>Total per kelompok topik <span class="note">(topik sekelompok dijumlahkan)</span></h2><table><tr><th>Kelompok</th><th>Topik di dalamnya</th><th>Ulasan</th><th>Keluhan</th><th>Netral</th><th>Pujian</th><th>% keluhan</th><th>Detail</th></tr>${rows}<tr><th>Total</th><th></th><th>${fm(n)}</th><th>${fm(t[0])}</th><th>${fm(t[1])}</th><th>${fm(t[2])}</th><th>${f1(n?t[0]/n*100:0)}%</th><th></th></tr></table></div>`}
// esc(s) : escape karakter HTML (& < > ") agar teks ulasan aman ditampilkan (cegah injeksi HTML).
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// M = state jendela Detail:
//   sel = topik terpilih (indeks segmen, atau "g<nomor kelompok>" untuk satu kelompok penuh),
//   sent = filter sentimen ("all" / "0" keluhan / "1" netral / "2" pujian),
//   q = teks pencarian nama destinasi, prov = provinsi ("INDONESIA" = semua),
//   page = halaman tabel, res = daftar nomor baris hasil filter.
// PS = jumlah ulasan per halaman, PARTS = lokasi 5 file data.
let M={sel:"1",sent:"all",q:"",prov:"INDONESIA",page:0,res:[]};const PS=50,PARTS=["data/data-1.csv","data/data-2.csv","data/data-3.csv","data/data-4.csv","data/data-5.csv"],TOTAL=107765173;
// DT = hasil parse data.csv (null sebelum dimuat); DLOAD = Promise pemuatan agar tidak dimuat dua kali;
// TD = TextDecoder UTF-8 untuk mengubah byte file menjadi teks.
let DT=null,DLOAD=null;const TD=new TextDecoder("utf-8");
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
async function fetchData(prog){const ch=[];let o=0;for(const u of PARTS){const r=await fetch(u);if(!r.ok)throw new Error("HTTP "+r.status+" ("+u+")");if(!r.body){const b=new Uint8Array(await r.arrayBuffer());ch.push(b);o+=b.length;prog(Math.min(o/TOTAL,1));continue}
const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);o+=value.length;prog(Math.min(o/TOTAL,1))}}
const out=new Uint8Array(o);let p=0;for(const c of ch){out.set(c,p);p+=c.length}return out}
// setMsg(teks, persen) : tampilkan pesan status (mis. 'Memproses data… 40%') di area hasil #mres.
const setMsg=(t,pc)=>{const o=$("#mres");if(o)o.innerHTML='<p class="note">'+t+(pc!=null?" "+Math.round(pc*100)+"%":"")+'</p>'};
// wait() : jeda singkat agar browser sempat menggambar pesan status sebelum proses berat dimulai.
const wait=()=>new Promise(ok=>setTimeout(ok,20));
// loadData(buf) : pastikan data sudah dimuat. Urutan: (1) pakai cache DT bila ada,
// (2) bila buf (byte file) diberikan pakai itu, (3) selain itu fetch data/data.csv.
// Bila fetch gagal -> melempar "NEEDFILE" supaya pengguna diminta memilih file manual.
async function loadData(buf){if(DT)return DT;if(!DLOAD)DLOAD=(async()=>{if(!buf){setMsg("Mengunduh data/data.csv…");try{buf=await fetchData(x=>setMsg("Mengunduh data/data.csv…",x))}catch(e){throw"NEEDFILE"}}
setMsg("Memproses data…");await wait();return DT=parseCSV(buf,x=>setMsg("Memproses data…",x))})();try{return await DLOAD}catch(e){DLOAD=null;throw e}}
// pickFile(input) : dipanggil saat pengguna memilih data.csv lewat <input type=file>; baca file, parse, lalu refresh().
async function pickFile(inp){const fs=[...inp.files].sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));if(!fs.length)return;setMsg("Membaca file…");try{const bs=[];let n=0;for(const f of fs){const b=new Uint8Array(await f.arrayBuffer());bs.push(b);n+=b.length}const all=new Uint8Array(n);let p=0;for(const b of bs){all.set(b,p);p+=b.length}await loadData(all);refresh()}catch(e){fail(e)}}
// fail(e) : tampilkan pesan galat. 'NEEDFILE' -> tampilkan tombol pilih file; galat lain -> tampilkan pesan galatnya.
function fail(e){const o=$("#mres");o.innerHTML=e==="NEEDFILE"?'<div class="card alert"><b>File data.csv tidak dapat dimuat otomatis</b> (biasanya karena halaman dibuka langsung dari folder / file://). Pilih file <b>data.csv</b> yang ada di folder <b>data/</b> project ini:<br><br><input type="file" multiple accept=".csv,text/csv,.txt" onchange="pickFile(this)"></div>':'<div class="card alert">Gagal memuat data: '+esc(e&&e.message||e)+'</div>'}
// mIds() : daftar indeks segmen yang sedang dipilih (satu topik, atau semua topik dalam satu kelompok).
const mIds=()=>M.sel[0]=="g"?grpIds(+M.sel.slice(1)):[+M.sel];
// refresh(keep) : jalankan filter (topik/kelompok, provinsi, sentimen, nama destinasi) pada semua ulasan.
// Hasilnya (nomor baris, sudah terurut dari terbaru) disimpan di M.res, lalu show() menampilkan.
// keep = true bila halaman tabel tidak boleh kembali ke halaman 1.
async function refresh(keep){setMsg("Memuat data…");let X;try{X=await loadData()}catch(e){fail(e);return}
const pv=M.prov=="INDONESIA"?-1:X.PV.indexOf(M.prov),q=M.q.trim().toLowerCase(),sel=new Uint8Array(32);mIds().forEach(i=>sel[i]=1);let ds=null;if(q){ds=new Uint8Array(X.DST.length);X.DL.forEach((x,k)=>{if(x.includes(q))ds[k]=1})}
const out=[],{ord,t,p,r,d}=X,all=M.sent=="all",sv=+M.sent;for(let j=0;j<X.n;j++){const k=ord[j];if(!sel[t[k]])continue;if(pv>=0&&p[k]!=pv)continue;if(!all){const s=r[k]<=2?0:r[k]==3?1:2;if(s!=sv)continue}if(ds&&!ds[d[k]])continue;out.push(k)}
M.res=out;if(!keep)M.page=0;show()}
// show() : tampilkan satu halaman (PS baris) dari M.res sebagai tabel + tombol Sebelumnya/Berikutnya.
// Teks ulasan baru diambil dari buf dan di-decode di sini (hanya 50 baris yang tampil).
function show(){const o=$("#mres"),n=M.res.length,pages=Math.max(1,Math.ceil(n/PS)),X=DT;M.page=Math.min(M.page,pages-1);
const rows=M.res.slice(M.page*PS,M.page*PS+PS).map(k=>{const r=X.r[k],v=X.dt[k],dd=Math.floor(v/10000)+"-"+String(Math.floor(v/100)%100).padStart(2,"0")+"-"+String(v%100).padStart(2,"0");return `<tr><td>${esc(cap(X.DST[X.d[k]]))}</td><td style="white-space:nowrap">${dd}</td><td style="white-space:nowrap">${"★".repeat(r)} ${r}</td><td>${esc(cap(X.CTY[X.c[k]]))}</td>${M.sel[0]=="g"?`<td>${esc(S[X.t[k]])}</td>`:""}<td class="rv">${esc(TD.decode(X.buf.subarray(X.rs[k],X.re[k])))}</td></tr>`}).join("");
o.innerHTML=`<p class="note"><b>${fm(n)}</b> ulasan ditemukan${M.q?` untuk destinasi “${esc(M.q)}”`:""} · ${cap(M.prov)}</p>${n?`<div class="sw"><table><tr><th>Objek wisata</th><th>Tanggal</th><th>Rating</th><th>Negara</th>${M.sel[0]=="g"?"<th>Topik</th>":""}<th>Ulasan</th></tr>${rows}</table></div><div class="pg"><button class="btn" ${M.page?"":"disabled"} onclick="M.page--;show()">‹ Sebelumnya</button><span>Halaman ${fm(M.page+1)} / ${fm(pages)}</span><button class="btn" ${M.page<pages-1?"":"disabled"} onclick="M.page++;show()">Berikutnya ›</button></div>`:'<div class="card">Tidak ada ulasan yang cocok.</div>'}`}
// det(sel, prov) : buka jendela Detail ulasan. sel = indeks segmen atau "g<kelompok>", prov = provinsi (default = filter aktif).
// Membuat overlay #ov berisi dropdown filter (#m1 topik, #m2 sentimen, #m3 provinsi) dan kotak cari (#m4), lalu refresh().
// _t = timer debounce agar pencarian tidak jalan di setiap ketikan.
let _t;function det(sel,prov){M.sel=String(sel);M.sent="all";M.q="";M.prov=prov||sc();let o=$("#ov");if(!o){o=document.createElement("div");o.id="ov";o.onclick=e=>{if(e.target==o)closeDet()};document.body.appendChild(o)}
const og=g=>`<optgroup label="${TH[g]}"><option value="g${g}">Semua topik: ${TH[g]}</option>${grpIds(g).map(i=>`<option value="${i}">${i-1}: ${S[i]}</option>`).join("")}</optgroup>`;
o.innerHTML=`<div id="md"><div class="hd"><h2 style="margin:0">Detail ulasan</h2><button class="btn" onclick="closeDet()">✕ Tutup</button></div>
<div class="ct"><select id="m1" onchange="M.sel=this.value;refresh()">${[1,2,3,4,0].map(og).join("")}</select><select id="m2" onchange="M.sent=this.value;refresh()"><option value="all">Semua sentimen</option><option value="0">Keluhan (1–2)</option><option value="1">Netral (3)</option><option value="2">Pujian (4–5)</option></select>
<select id="m3" onchange="M.prov=this.value;refresh()"><option value="INDONESIA">Seluruh Indonesia</option>${Object.keys(D.TOT).filter(p=>p!="INDONESIA").sort().map(p=>`<option value="${p}">${cap(p)}</option>`).join("")}</select>
<input id="m4" type="search" placeholder="Cari nama destinasi…" oninput="clearTimeout(_t);_t=setTimeout(()=>{M.q=this.value;refresh()},300)"></div>
<p class="note">Menampilkan seluruh ulasan pada topik terpilih (terbaru di atas). Teks ulasan sudah melalui pra-pemrosesan, bukan kalimat asli TripAdvisor.</p><div id="mres"></div></div>`;
$("#m1").value=M.sel;$("#m3").value=M.prov;document.body.style.overflow="hidden";refresh()}
// closeDet() : tutup jendela Detail dan kembalikan scroll halaman.
function closeDet(){const o=$("#ov");if(o)o.remove();document.body.style.overflow=""}
// Tekan tombol Escape = tutup jendela Detail.
addEventListener("keydown",e=>{if(e.key=="Escape")closeDet()});
// detOpen() : tombol 'Detail ulasan' di bar atas; membuka topik yang sedang relevan dengan halaman aktif.
function detOpen(){det(cur=="asal"?(window.t2||1):cur=="tren"?(window.t3||1):M.sel)}
// Tambahkan tombol 'Detail ulasan' ke bar filter di header.
$(".flt").insertAdjacentHTML("beforeend",' <button class="btn" onclick="detOpen()">🔍 Detail ulasan</button>');
// --- Penambahan ke halaman yang sudah ada (membungkus fungsi aslinya) ---
// Segmen Minat: tambah kolom 'Detail' berisi tombol per baris + kartu total per kelompok.
const _sg=P.segmen;P.segmen=()=>_sg().replace("<th>% keluhan</th></tr>","<th>% keluhan</th><th>Detail</th></tr>").replace(/<tr><td>(-?\d+)<\/td>([\s\S]*?)<\/tr>/g,(m,id,r)=>`<tr><td>${id}</td>${r}<td><button class="btn noprint" onclick="det(${+id+1})">Detail</button></td></tr>`)+groupCard();
// Detail Keluhan: sisipkan kartu total per kelompok sebelum 'Prioritas keluhan'.
const _ds=P.destinasi;P.destinasi=()=>_ds().replace("<h2>Prioritas keluhan</h2>",()=>groupCard()+"<h2>Prioritas keluhan</h2>");
// Kartu prioritas: tambah tombol 'Detail ulasan' di bagian bawah tiap kartu.
const _rec=rec;rec=function(x,no){return _rec(x,no).replace(/<\/div>\s*$/,()=>`<button class="btn noprint" style="margin-top:8px" onclick="det(${x.i})">Detail ulasan</button></div>`)};

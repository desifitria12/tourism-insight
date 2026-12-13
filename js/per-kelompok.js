/* ==================================================================
   per-kelompok.js - VERSI PER KELOMPOK
   Menambah bagian 'per kelompok topik' pada halaman Asal Wisatawan, Tren Waktu,
   dan Loyalitas dengan cara membungkus fungsi halaman aslinya (P.asal, P.tren, P.loyalitas).
   Pola: simpan fungsi lama (mis. _as), buat fungsi baru yang memanggil yang lama lalu menambah HTML.
   ================================================================== */

// GG = nomor empat kelompok (tanpa 0 / tidak terklasifikasi).
// ys(t, ids) : jumlahkan data per tahun dari beberapa segmen (ids). t = array segmen x tahun x [k,n,p];
// hasil = 4 tahun x [keluhan, netral, pujian].
const GG=[1,2,3,4],ys=(t,ids)=>[0,1,2,3].map(y=>ids.reduce((r,i)=>{const v=t[i][y];return[r[0]+v[0],r[1]+v[1],r[2]+v[2]]},[0,0,0]));
// gsel(v, fn, extra) : dropdown pilihan kelompok + tombol 'Detail ulasan'.
// v = kelompok terpilih, fn = nama variabel global penyimpan pilihan (mis. "t2g").
const gsel=(v,fn,extra)=>`<select onchange="${fn}=this.value;go(cur)">${GG.map(g=>`<option value="${g}" ${g==v?"selected":""}>${TH[g]}</option>`).join("")}</select> <button class="btn noprint" onclick="det('g${v}')">Detail ulasan</button>${extra||""}`;
// --- Asal Wisatawan per kelompok ---
// Tambah batang negara asal untuk kelompok terpilih + tabel 10 negara terbesar x 4 kelompok.
const _as=P.asal;P.asal=()=>{const g=+(window.t2g||1),ids=grpIds(g),l=D.S2[sc()]||[],m=D.S4[sc()],o={};ids.forEach(i=>(l[i]||[]).forEach(([c,n])=>{o[c]=(o[c]||0)+n}));
// Gabungkan negara di luar 10 teratas menjadi 'Negara lainnya'.
const oth=o.__other||0;delete o.__other;const all=Object.entries(o).sort((a,b)=>b[1]-a[1]),sh=all.slice(0,10),rest=all.slice(10).reduce((s,x)=>s+x[1],0)+oth,sn=sum(all.map(x=>x[1]))+oth;
// mx = tabel '10 negara asal terbesar per kelompok' (hanya bila D.S4 ada untuk wilayah ini).
let mx="";if(m){const rows=Object.entries(m).map(([c,t])=>({c,v:GG.map(k=>sum(grpIds(k).map(i=>sum(t[i].map(tt)))))})).map(x=>({...x,n:sum(x.v)})).sort((a,b)=>b.n-a.n).slice(0,10);
mx=`<div class="card sw"><h2>10 negara asal terbesar per kelompok</h2><table><tr><th>Negara</th>${GG.map(k=>`<th>${TH[k]}</th>`).join("")}<th>Total</th></tr>${rows.map(x=>`<tr><td>${cap(x.c)}</td>${x.v.map(v=>`<td>${fm(v)} <span class="note">(${f1(pc(v,x.n))}%)</span></td>`).join("")}<td>${fm(x.n)}</td></tr>`).join("")}</table><p class="note">Persentase = porsi kelompok dalam ulasan negara tersebut. Outlier tidak dihitung.</p></div>`}
// Hasil akhir = halaman asli (_as) + kartu per kelompok + tabel mx.
return _as()+`<div class="card"><h2>Negara asal per kelompok</h2>${gsel(g,"t2g")}${sn?bars(sh.map(([c,v])=>({l:cap(c),v,t:fm(v)+" ("+f1(pc(v,sn))+"%)"})).concat(rest?[{l:"Negara lainnya",v:rest,t:fm(rest)+" ("+f1(pc(rest,sn))+"%)",c:"var(--mu)"}]:[])):"<p>Tidak ada data.</p>"}<p class="note">Gabungan seluruh topik dalam kelompok: ${grpIds(g).map(i=>(i-1)+": "+S[i]).join("; ")}.</p></div>`+mx};
// --- Tren Waktu per kelompok (jumlah ulasan): grafik garis + tabel kelompok terpilih, lalu tabel semua kelompok dengan grafik tren per baris ---
const _tr=P.tren;P.tren=()=>{const g=+(window.t3g||1),y=D.S3[sc()],v=ys(y,grpIds(g));
// tb = baris tabel semua kelompok: total ulasan + sel tahun (Keluhan / Netral / Pujian).
const tb=GG.map(k=>{const z=ys(y,grpIds(k));return `<tr><td>${TH[k]}</td><td>${fm(sum(z.map(tt)))}</td>${tdTren(z)}</tr>`}).join("");
// Hasil akhir = halaman asli (_tr) + kartu tren kelompok + tabel semua kelompok.
return _tr()+`<div class="card"><h2>Tren per kelompok</h2>${gsel(g,"t3g")}${kartuTren(v)}${tabelTahun(v)}</div><div class="card sw"><h2>Semua kelompok</h2><table><tr><th>Kelompok</th><th>Ulasan</th><th>Tren keluhan</th><th>Tren netral</th><th>Tren pujian</th></tr>${tb}</table><p class="note">Grafik garis: angka di tiap titik = jumlah ulasan pada tahun itu (2022–2025); topik sekelompok dijumlahkan.</p></div>`};
// --- Loyalitas per kelompok & per topik dalam satu negara asal (jumlah ulasan; tren per tahun = grafik garis) ---
const _ly=P.loyalitas;P.loyalitas=()=>{const m=D.S4[sc()];if(!m)return _ly();
// cs = daftar negara + total ulasan (terbanyak dulu); c = negara terpilih (variabel global lc), t = datanya.
const cs=Object.entries(m).map(([c,t])=>({c,t,n:sum(t.map(a=>sum(a.map(tt))))})).sort((a,b)=>b.n-a.n),c=m[window.lc]?window.lc:cs[0].c,t=m[c];
// cy = total negara terpilih per tahun (4 triple), untuk grafik tren besar di atas tabel per topik.
const cy=[0,1,2,3].map(y=>[0,1,2].map(k=>sum(t.map(a=>a[y][k]))));
// row(label, v, tebal, indent) : satu baris tabel - jumlah ulasan, keluhan, netral, pujian, lalu 3 grafik garis tren 2022-2025 dengan angka per titik (tdTren). v = array 4 triple (per tahun).
const row=(lb,v,b,ind)=>{const s=[0,1,2].map(k=>sum(v.map(a=>a[k]))),n=sum(s);return `<tr${b?' style="font-weight:600"':""}><td${ind?' style="padding-left:22px"':""}>${lb}</td><td>${fm(n)}</td><td>${fm(s[0])}</td><td>${fm(s[1])}</td><td>${fm(s[2])}</td>${tdTren(v)}</tr>`};
// head = baris judul kolom tabel loyalitas.
const head=`<tr><th>Kelompok / Topik</th><th>Ulasan</th><th>Keluhan</th><th>Netral</th><th>Pujian</th><th>Tren keluhan</th><th>Tren netral</th><th>Tren pujian</th></tr>`;
// tot[g] = total per tahun tiap kelompok g, dijumlahkan dari semua negara.
const tot={};GG.forEach(g=>{tot[g]=[0,0,0,0].map(()=>[0,0,0]);Object.values(m).forEach(tc=>ys(tc,grpIds(g)).forEach((a,y)=>{for(let k=0;k<3;k++)tot[g][y][k]+=a[k]}))});
// top = 10 negara terbesar.
const top=cs.slice(0,10);
// hm = tabel 'jumlah keluhan per negara x kelompok' (10 negara terbesar; tiap sel = keluhan dari total ulasan).
const hm=`<div class="card sw"><h2>Jumlah keluhan per negara × kelompok</h2><table><tr><th>Negara</th>${GG.map(g=>`<th>${TH[g]}</th>`).join("")}</tr>${top.map(x=>`<tr><td>${cap(x.c)}</td>${GG.map(g=>{const z=ys(x.t,grpIds(g)),s=[0,1,2].map(k=>sum(z.map(a=>a[k])));return `<td>${fm(s[0])} <span class="note">dari ${fm(sum(s))}</span></td>`}).join("")}</tr>`).join("")}</table><p class="note">10 negara terbesar; angka = jumlah keluhan, lalu total ulasan negara itu pada kelompok tersebut.</p></div>`;
// Hasil akhir = halaman asli (_ly) + tabel per kelompok + hm + tabel per topik pada negara terpilih.
return _ly()+`<div class="card sw"><h2>Loyalitas per kelompok</h2><table>${head.replace("Kelompok / Topik","Kelompok")}${GG.map(g=>row(TH[g],tot[g],0)).join("")}</table><p class="note">Seluruh negara asal; topik sekelompok dijumlahkan, outlier tidak dihitung. Grafik garis: angka di tiap titik = jumlah ulasan pada tahun itu (2022–2025); skala tiap grafik berdiri sendiri.</p></div>${hm}
<div class="card sw"><h2>Hasil per topik dalam negara asal</h2><select onchange="lc=this.value;go('loyalitas')">${cs.map(x=>`<option value="${x.c}" ${x.c==c?"selected":""}>${cap(x.c)} (${fm(x.n)})</option>`).join("")}</select>${kartuTren(cy)}<table>${head}${GG.map(g=>row(TH[g],ys(t,grpIds(g)),1)+grpIds(g).map(i=>row((i-1)+": "+S[i],t[i],0,1)).join("")).join("")}${row("Outlier (-1)",t[0],0)}</table><p class="note">Baris tebal = total kelompok (jumlah topik di bawahnya). Grafik garis: angka di tiap titik = jumlah ulasan pada tahun itu.</p></div>`};

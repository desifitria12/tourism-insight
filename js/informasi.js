/* ==================================================================
   informasi.js - HALAMAN 'INFORMASI WISATAWAN' (bahasa awam, tanpa angka)
   Bagian atas Beranda yang menjelaskan hasil dengan kalimat sederhana (tanpa angka), mis.
   'mengapa wisatawan datang', 'negara asal', 'apa yang paling banyak dikeluhkan'.
   Semua kalimat disusun otomatis dari data tren (D.S3) sehingga ikut berubah mengikuti
   filter wilayah dan pilihan tahun (variabel global iy) maupun negara (variabel global ic).
   ================================================================== */

// IG[g] = nama, ikon, dan penjelasan awam tiap kelompok g (indeks 1..4).
const IG=[null,{n:"Bersantai & kesehatan",ic:"🏖️",d:"bersantai, menenangkan diri, dan merawat tubuh"},{n:"Petualangan & alam",ic:"🌋",d:"berpetualang di laut, gunung, dan alam terbuka"},{n:"Budaya & spiritual",ic:"🛕",d:"mengenal budaya, adat, dan tempat-tempat spiritual"},{n:"Kuliner & gaya hidup",ic:"🍜",d:"menikmati kuliner, berbelanja, dan gaya hidup"}];
// SD[i] = penjelasan awam tiap segmen i (urutan sama dengan S di config.js; edit bila perlu).
const SD=["","bersantai dan melepas penat di tempat yang tenang","merawat tubuh lewat spa, yoga, dan hidup sehat","berpetualang di laut: menyelam, snorkeling, dan wisata pulau","berpetualang di gunung dan alam terbuka","mengenal budaya dan kehidupan masyarakat lebih dalam","berburu makanan khas dan kuliner lokal","berbelanja dan menikmati gaya hidup kota","menikmati pemandangan alam dan udara segar","mencari pengalaman bersantap yang berkesan","melihat satwa liar dan upaya pelestariannya","mengunjungi desa dan budaya masyarakat adat","mengunjungi candi, pura, dan situs warisan spiritual","menonton pertunjukan seni dan tari","mencicipi hidangan daging khas daerah","menikmati seni, galeri, dan kerajinan","bersosialisasi sambil menikmati minuman"];
// YRS = daftar tahun; IDS = indeks segmen 1..16 (tanpa outlier); ALL = indeks semua tahun [0,1,2,3].
const YRS=[2022,2023,2024,2025],IDS=[...Array(16)].map((_,k)=>k+1),ALL=[0,1,2,3];
const IN=i=>S[i];                 // label topik: "English (Indonesia)", sama seperti di halaman lain
// Fungsi hitung (ts = daftar indeks tahun, mis. [0,3] = 2022 dan 2025):
// sv(i,t)   : jumlah ulasan segmen i pada tahun t.
const sv=(i,t)=>tt(D.S3[sc()][i][t]);                                    // ulasan segmen i pada tahun t
// tvv(ts)   : total ulasan seluruh segmen pada tahun-tahun ts.
const tvv=ts=>sum(IDS.map(i=>sum(ts.map(t=>sv(i,t)))));                  // total ulasan pada tahun-tahun ts
// shr(g,ts)  : porsi kelompok g (%) dari seluruh ulasan pada tahun ts.
const shr=(g,ts)=>{const n=tvv(ts);return n?sum(grpIds(g).map(i=>sum(ts.map(t=>sv(i,t)))))/n*100:0};   // porsi kelompok (internal, tidak ditampilkan)
// grt(g,ts)  : tingkat keluhan (%) kelompok g pada tahun ts.
const grt=(g,ts)=>{let c=0,n=0;grpIds(g).forEach(i=>ts.forEach(t=>{const a=D.S3[sc()][i][t];c+=a[0];n+=tt(a)}));return n?c/n*100:0};
// tops(ts,k) : k segmen dengan ulasan terbanyak pada tahun ts.
const tops=(ts,k)=>[...IDS].sort((a,b)=>sum(ts.map(t=>sv(b,t)))-sum(ts.map(t=>sv(a,t)))).slice(0,k);
// gord(ts)   : urutan kelompok dari yang paling banyak ulasannya.
const gord=ts=>[...GG].sort((a,b)=>shr(b,ts)-shr(a,ts));
// stt(r)     : label status dari tingkat keluhan r: <2,5 'Keluhan rendah', <4 'Keluhan sedang', selebihnya 'Keluhan tinggi'.
const stt=r=>r<2.5?["Keluhan rendah","G"]:r<4?["Keluhan sedang","Y"]:["Keluhan tinggi","R"];
// shift(a,b,th) : kelompok yang porsinya berubah >= th poin % dari tahun a ke tahun b (maks. 3, terbesar dulu).
// th = ambang perubahan - ubah bila perlu.
const shift=(a,b,th)=>GG.map(g=>({g,d:shr(g,[b])-shr(g,[a])})).filter(x=>Math.abs(x.d)>=th).sort((x,y)=>Math.abs(y.d)-Math.abs(x.d)).slice(0,3);
// shTxt(a,b,th) : ubah hasil shift() menjadi kalimat ('... makin diminati' / '... mulai berkurang peminatnya').
const shTxt=(a,b,th)=>{const o=shift(a,b,th);return o.length?o.map(x=>`${IG[x.g].ic} ${IG[x.g].n} ${x.d>0?"makin diminati":"mulai berkurang peminatnya"}`):[`Alasan utama berkunjung relatif sama dengan ${YRS[a]}`]};
// cty(ts,k) : k negara asal terbanyak pada tahun ts + kelompok alasan utama kedatangannya.
// Kosong bila D.S4 tidak ada untuk wilayah ini.
const cty=(ts,k)=>{const m=D.S4[sc()];if(!m)return[];return Object.entries(m).map(([c,t])=>({c,n:sum(IDS.map(i=>sum(ts.map(y=>tt(t[i][y])))))})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n).slice(0,k).map(x=>{const t=m[x.c],g=[...GG].sort((a,b)=>sum(grpIds(b).map(i=>sum(ts.map(y=>tt(t[i][y])))))-sum(grpIds(a).map(i=>sum(ts.map(y=>tt(t[i][y]))))))[0];return{c:x.c,g}})};
// ctyL(ts,k,judul) : kartu daftar negara asal teratas (pakai cty) dengan judul tertentu.
const ctyL=(ts,k,t)=>{const o=cty(ts,k);return o.length?`<div class="card"><h2>${t}</h2>${li(o.map(x=>`<b>${cap(x.c)}</b> — terutama untuk ${IG[x.g].d}.`))}</div>`:""};
// cvol(t,ts,ids) : jumlah ulasan negara (data t) pada tahun ts untuk segmen ids.
// ccom(t,ts,ids) : jumlah keluhan pada kondisi yang sama.
const cvol=(t,ts,ids)=>sum(ids.map(i=>sum(ts.map(y=>tt(t[i][y])))));
const ccom=(t,ts,ids)=>sum(ids.map(i=>sum(ts.map(y=>t[i][y][0]))));
// pickC(v) : dipanggil saat pengguna memilih negara di kartu 'Pilih negara asal'; simpan di variabel ic lalu render ulang tanpa menggeser scroll.
function pickC(v){window.ic=v;const y=scrollY;go('beranda');scrollTo(0,y)}
// CP(ts) : kartu 'Pilih negara asal wisatawan' - negara terpilih datang untuk kelompok/topik apa, dan
// kelompok apa yang paling sering membuat mereka kurang puas. Negara < 50 ulasan tidak muncul di pilihan.
const CP=ts=>{const m=D.S4[sc()];if(!m)return"";
 // Daftar negara dengan >= 50 ulasan (maks. 80 teratas) untuk isi dropdown.
 const all=Object.entries(m).map(([c,t])=>({c,t,n:cvol(t,ALL,IDS)})).filter(x=>x.n>=50).sort((a,b)=>b.n-a.n).slice(0,80);if(!all.length)return"";
 // cu = negara terpilih (default: yang terbanyak); n = ulasan negara itu pada periode ts.
 const cu=all.find(x=>x.c===window.ic)||all[0],t=cu.t,n=cvol(t,ts,IDS),nm=cap(cu.c);let b;
 // Data terlalu sedikit (< 30 ulasan) -> tampilkan pesan, jangan menyimpulkan.
 if(n<30)b=`<p class="note">Data wisatawan dari ${nm} pada periode ini terlalu sedikit untuk dirangkum. Coba pilih negara lain atau "Versi lengkap".</p>`;
 // Hitung urutan kelompok minat, 3 topik teratas, dan kelompok dengan keluhan terbanyak (minimal 20 ulasan).
 else{const g=[...GG].sort((x,y)=>cvol(t,ts,grpIds(y))-cvol(t,ts,grpIds(x))),tp=[...IDS].sort((x,y)=>cvol(t,ts,[y])-cvol(t,ts,[x])).slice(0,3),
  wg=GG.filter(k=>cvol(t,ts,grpIds(k))>=20).sort((x,y)=>ccom(t,ts,grpIds(y))/cvol(t,ts,grpIds(y))-ccom(t,ts,grpIds(x))/cvol(t,ts,grpIds(x)))[0],
  wr=wg?ccom(t,ts,grpIds(wg))/cvol(t,ts,grpIds(wg))*100:0;
  b=`<p>Wisatawan dari <b>${nm}</b> paling banyak datang untuk <b>${IG[g[0]].ic} ${IG[g[0]].n}</b> (${IG[g[0]].d}), lalu ${IG[g[1]].ic} ${IG[g[1]].n}.</p><p class="note">Urutan minat: ${g.map(k=>IG[k].ic+" "+IG[k].n).join(" › ")}</p><p style="margin-bottom:2px"><b>Topik yang paling dicari:</b></p>${li(tp.map(i=>`<b>${IN(i)}</b> — ${SD[i]}.`))}<p>${wg&&stt(wr)[1]!="G"?`Hal yang paling sering membuat mereka kurang puas: <b>${IG[wg].n}</b>.`:"Secara umum wisatawan dari negara ini cukup puas."}</p>`}
 // Susun kartu: dropdown negara + isi ringkasan (b).
 return `<div class="card"><h2>🔎 Pilih negara asal wisatawan</h2><select class="noprint" onchange="pickC(this.value)" aria-label="Pilih negara">${all.map(x=>`<option value="${x.c}" ${x.c===cu.c?"selected":""}>${cap(x.c)}</option>`).join("")}</select>${b}</div>`};
// li(a) : ubah array teks menjadi daftar bullet <ul>.
const li=a=>`<ul class="lg">${a.map(x=>`<li>${x}</li>`).join("")}</ul>`;
// fix(ts) : daftar kelompok dari keluhan terbesar: status (stt), tren membaik/memburuk, dan topik dalam kelompok (tanpa saran tindakan).
const fix=ts=>{const o=[...GG].sort((a,b)=>grt(b,ts)-grt(a,ts));return o.map(g=>{const r=grt(g,ts),[l,c]=stt(r),d=grt(g,[3])-grt(g,[0]),tr=ts.length>1?(d<-.5?" · cenderung membaik":d>.5?" · cenderung memburuk":" · stabil"):"";
 return `<div class="gr"><span class="ic">${IG[g].ic}</span><div><b>${IG[g].n}</b> <span class="tag ${c}">${l}</span><span class="note">${tr}</span><p style="margin:4px 0">${c=="G"?"Tingkat keluhan rendah.":"Topik dalam kelompok ini: "+grpIds(g).map(IN).join(", ")+"."}</p></div></div>`}).join("")};
// fin(ts,label) : kartu 'Informasi akhir' - negara terbanyak, alasan utama datang, perubahan, yang paling banyak dikeluhkan, yang sudah memuaskan.
const fin=(ts,lbl)=>{const o=gord(ts),f=[...GG].sort((a,b)=>grt(b,ts)-grt(a,ts)),w=f[0],b=f[3],ws=stt(grt(w,ts))[1];
 const ch=ts.length>1?shTxt(0,3,2):null;
 return `<div class="card fin"><h2>✨ Informasi akhir${lbl}</h2><ul class="lg">${(()=>{const c=cty(ts,3);return c.length?`<li><b>Wisatawan terbanyak dari:</b> ${c.map(x=>cap(x.c)).join(", ")}.</li>`:""})()}<li><b>Alasan utama datang:</b> ${IG[o[0]].d}, serta ${IG[o[1]].d}.</li>${ch?`<li><b>Perubahan dari waktu ke waktu:</b> ${ch.join("; ")}.</li>`:""}<li><b>Yang paling banyak dikeluhkan:</b> ${ws=="G"?"semua kelompok wisata tingkat keluhannya rendah.":`${IG[w].n.toLowerCase()}.`}</li><li><b>Yang sudah memuaskan:</b> ${IG[b].n.toLowerCase()}.</li></ul></div>`};
// INFO() : membangun seluruh bagian Informasi. Ada dua tampilan:
//  'Versi lengkap' (semua tahun) dan tampilan satu tahun (tab, variabel global iy).
//  Bila total ulasan wilayah < 300, tampilkan pesan 'data terlalu sedikit'.
const INFO=()=>{const w=sc(),sel=(window.iy===undefined||window.iy==="all")?"all":+window.iy,hero=`<section class="hero">${HERO_SVG}<div><h2>Mengapa wisatawan datang ke Indonesia?</h2><p>Ringkasan sederhana dari ulasan wisatawan mancanegara 2022–2025: apa yang mereka cari, apa yang berubah tiap tahun, dan apa yang paling banyak dikeluhkan.</p></div></section>`;
 // tabs = tombol tab 'Versi lengkap' / 'Tahun 2022..2025' + keterangan cakupan.
 const tabs=`<div class="yt noprint"><button class="${sel=="all"?"on":""}" onclick="iy='all';go('beranda')">Versi lengkap</button>${YRS.map((y,k)=>`<button class="${sel===k?"on":""}" onclick="iy=${k};go('beranda')">Tahun ${y}</button>`).join("")}</div><p class="note">Cakupan: <b>${cap(w)}</b> (ubah di filter atas). Pilih <b>Versi lengkap</b> untuk gambaran seluruh tahun, atau pilih satu tahun untuk melihat tahun itu saja.</p>`;
 // Wilayah dengan data terlalu sedikit -> hentikan dengan pesan.
 if(tvv(ALL)<300)return hero+tabs+`<div class="card alert">Data wilayah ini terlalu sedikit untuk dirangkum. Pilih wilayah lain di filter atas.</div>`;
 // Tampilan 'Versi lengkap': alasan per tahun, perubahan, topik populer, negara asal, tingkat keluhan, kesimpulan.
 if(sel=="all"){
  return hero+tabs+`<div class="card"><h2>Alasan utama wisatawan datang, tahun ke tahun</h2><div class="grid">${YRS.map((y,k)=>{const o=gord([k]),s=tops([k],1)[0];return `<div class="card yc"><h3>${y}</h3>${tvv([k])<100?'<p class="note">Data terlalu sedikit.</p>':`<p>${IG[o[0]].ic} <b>${IG[o[0]].n}</b></p><p>${IG[o[1]].ic} ${IG[o[1]].n}</p><p class="note">Paling dicari: ${IN(s)}</p>`}</div>`}).join("")}</div></div>
<div class="card"><h2>Apa yang berubah dari tahun ke tahun?</h2>${li([1,2,3].map(k=>`<b>${YRS[k-1]} → ${YRS[k]}:</b> ${shTxt(k-1,k,1).join("; ")}.`).concat([`<b>Secara keseluruhan (2022 → 2025):</b> ${shTxt(0,3,2).join("; ")}.`]))}</div>
<div class="card"><h2>Alasan paling populer sepanjang 2022–2025</h2>${li(tops(ALL,5).map(i=>`<b>${IN(i)}</b> — wisatawan datang untuk ${SD[i]}.`))}</div>
${ctyL(ALL,8,"Dari negara mana wisatawan datang?")}${(()=>{const r=YRS.map((y,j)=>cty([j],3).map(x=>cap(x.c)));return r[0].length?`<div class="card"><h2>Negara asal teratas tiap tahun</h2>${li(r.map((x,j)=>`<b>${YRS[j]}:</b> ${x.join(", ")}`))}</div>`:""})()}${CP(ALL)}<div class="card"><h2>Tingkat keluhan per kelompok</h2>${fix(ALL)}</div>${fin(ALL,"")}`}
 // Tampilan satu tahun (t = indeks tahun, y = tahunnya).
 const t=sel,y=YRS[t];
 // Data tahun itu terlalu sedikit -> pesan.
 if(tvv([t])<100)return hero+tabs+`<div class="card alert">Data tahun ${y} di wilayah ini terlalu sedikit untuk dirangkum.</div>`;
 // o = urutan kelompok; tp = 3 topik teratas tahun ini; pv = 3 teratas tahun sebelumnya; nw = yang baru muncul.
 const o=gord([t]),tp=tops([t],3),pv=t?tops([t-1],3):[],nw=tp.filter(i=>!pv.includes(i));
 return hero+tabs+`<div class="card"><h2>Mengapa wisatawan datang di tahun ${y}?</h2><p>Sebagian besar datang untuk ${IG[o[0]].d}, lalu ${IG[o[1]].d}.</p><div class="grid">${tp.map((i,k)=>`<div class="card yc"><span class="note">Alasan ke-${k+1}</span><h3 style="font-size:17px">${IN(i)}</h3><p>Wisatawan datang untuk ${SD[i]}.</p></div>`).join("")}</div></div>
${ctyL([t],5,"Dari negara mana wisatawan datang di tahun "+y+"?")}
${CP([t])}<div class="card"><h2>Tingkat keluhan per kelompok di tahun ${y}</h2>${fix([t])}</div>${fin([t]," tahun "+y)}`};
// Beranda = bagian Informasi (INFO) di ATAS, pembatas 'Bagian Data', lalu Ringkasan Eksekutif asli (_hb dari hero.js).
// Tidak ada menu baru.
P.beranda=()=>INFO()+`<hr class="dv"><span class="crumb d">Bagian Data: angka dan analisis dari ulasan</span>`+_hb();

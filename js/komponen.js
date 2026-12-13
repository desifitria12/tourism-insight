/* ==================================================================
   komponen.js - KOMPONEN TAMPILAN
   Potongan tampilan yang dipakai berulang oleh banyak halaman (grafik batang, kartu prioritas, grafik garis tren dengan angka per titik tahun, tabel data per tahun).
   Semua fungsi mengembalikan string HTML.
   ================================================================== */

// bars(a) : grafik batang horizontal.
// a = array objek {l: label, v: nilai (menentukan panjang batang), t: teks di kanan, c: warna batang (opsional)}.
// Panjang batang relatif terhadap nilai terbesar.
function bars(a){const m=Math.max(...a.map(x=>x.v),1e-9);return a.map(x=>`<div class="row"><span>${x.l}</span><div class="bar"><i style="width:${x.v/m*100}%;background:${x.c||"var(--ac)"}"></i></div><b>${x.t}</b></div>`).join("")}
// thR(p, g) : tingkat keluhan (%) kelompok g pada provinsi p (jumlah semua segmen dalam kelompok itu).
const thR=(p,g)=>{let c=0,n=0;D.S1[p].forEach((a,i)=>{if(G[i]==g){c+=a[0];n+=tt(a)}});return n?c/n*100:0};
// mkt(i) : cari NEGARA ASAL yang paling banyak mengeluh pada segmen i (data D.S4).
// Bila D.S4 tidak ada untuk wilayah ini, pakai pasar ulasan terbesar dari D.S2. Mengembalikan teks.
function mkt(i){const m=D.S4[sc()];if(m){let b=["",0];for(const c in m){const k=sum(m[c][i].map(v=>v[0]));if(k>b[1])b=[c,k]}if(b[1])return cap(b[0])+" ("+fm(b[1])+" keluhan)"}const l=(D.S2[sc()]||[])[i];return l&&l[0]?cap(l[0][0])+" (pasar ulasan terbesar)":"-"}
// rec(x) : kartu PRIORITAS untuk satu segmen. x = satu objek dari its() (skor.js).
// Isi kartu: bukti (jumlah keluhan, tingkat, tren), negara asal utama (tanpa saran tindakan - hanya berbasis data).
// CATATAN: fungsi ini dibungkus ulang di detail-ulasan.js untuk menambah tombol 'Detail ulasan'.
function rec(x,no){const[u,c]=urg(x.s),g=G[x.i];return `<div class="card rec ${c}"><b>${no?no+". ":""}${S[x.i]}</b> · ${TH[g]} <span class="tag ${c}">Prioritas ${u}</span> <span class="tag Y">Skor ${x.s}</span>${x.small?' <span class="tag Y">data kecil</span>':""}
<dl><dt>Bukti</dt><dd>${fm(x.k)} keluhan (${f1(pc(x.k,TOTC()))}% dari keluhan wilayah), tingkat keluhan ${f1(x.r)}% (rata-rata nasional segmen ini ${f1(x.rn)}%), perubahan 2023→2025: ${x.t>=0?"+":""}${f1(x.t)} poin %</dd><dt>Negara asal utama</dt><dd>${mkt(x.i)}</dd></dl></div>`}
// grafikTren(v, warna, w, h, fs, cair) : GRAFIK GARIS tren 2022-2025 (SVG) dengan ANGKA di tiap titik tahun.
// v = 4 angka (satu per tahun); warna = warna garis; w,h = ukuran gambar (viewBox); fs = ukuran huruf angka;
// cair = true -> lebar mengikuti wadah (untuk kartu), false -> ukuran tetap (untuk sel tabel).
// Skala sumbu-y berdiri sendiri (nilai terkecil..terbesar) agar naik-turunnya terlihat jelas. Angka di atas titik = jumlah ulasan tahun itu;
// tahun tertulis di bawah. Kursor di atas grafik menampilkan ringkasan semua tahun (elemen <title>).
const grafikTren=(v,c,w,h,fs,cair)=>{const pl=Math.round(fs*2.6),pt=fs+10,pb=fs+10,mn=Math.min(...v),mx=Math.max(...v),x=i=>pl+i*(w-2*pl)/(v.length-1),y=t=>mx==mn?(pt+h-pb)/2:h-pb-(t-mn)/(mx-mn)*(h-pb-pt),fz=`style="font-size:${fs}px"`,ft=v.map((t,i)=>(2022+i)+": "+fm(t));
return `<svg class="gt" viewBox="0 0 ${w} ${h}" ${cair?'width="100%"':`width="${w}" height="${h}"`} role="img" aria-label="Tren ${ft.join(", ")}"><title>${ft.join(" · ")}</title><line x1="${pl-10}" x2="${w-pl+10}" y1="${h-pb+4}" y2="${h-pb+4}" stroke="var(--bd)"/><polyline fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round" points="${v.map((t,i)=>x(i).toFixed(1)+","+y(t).toFixed(1)).join(" ")}"/>${v.map((t,i)=>`<circle cx="${x(i).toFixed(1)}" cy="${y(t).toFixed(1)}" r="3.2" fill="${c}"/><text class="v" ${fz} x="${x(i).toFixed(1)}" y="${(y(t)-fs*.6).toFixed(1)}" text-anchor="middle">${fm(t)}</text><text ${fz} x="${x(i).toFixed(1)}" y="${h-3}" text-anchor="middle">${2022+i}</text>`).join("")}</svg>`};
// tdTren(v) : tiga sel <td> berisi grafik tren per baris tabel - keluhan (merah), netral (kuning), pujian (hijau) - dari 4 triple per tahun v.
const tdTren=v=>[["var(--r)",0],["var(--y)",1],["var(--g)",2]].map(([c,k])=>`<td>${grafikTren(v.map(a=>a[k]),c,200,64,10,false)}</td>`).join("");
// kartuTren(v) : empat kartu grafik tren besar (Ulasan, Keluhan, Netral, Pujian) dengan angka di tiap titik tahun. v = array 4 triple.
const kartuTren=v=>`<div class="grid" style="margin:10px 0">${[["Ulasan",v.map(tt),"var(--ac)"],["Keluhan (rating 1–2)",v.map(a=>a[0]),"var(--r)"],["Netral (rating 3)",v.map(a=>a[1]),"var(--y)"],["Pujian (rating 4–5)",v.map(a=>a[2]),"var(--g)"]].map(([t,d,c])=>`<div class="card"><b>${t}</b>${grafikTren(d,c,300,170,12,true)}</div>`).join("")}</div>`;
// tabelTahun(v) : tabel DATA per tahun (Tahun | Ulasan | Keluhan | Netral | Pujian), berisi jumlah ulasan saja. v = array 4 triple.
const tabelTahun=v=>`<div class="sw"><table><tr><th>Tahun</th><th>Ulasan</th><th>Keluhan</th><th>Netral</th><th>Pujian</th></tr>${v.map((a,k)=>`<tr><td>${2022+k}</td><td>${fm(tt(a))}</td><td>${fm(a[0])}</td><td>${fm(a[1])}</td><td>${fm(a[2])}</td></tr>`).join("")}</table></div>`;

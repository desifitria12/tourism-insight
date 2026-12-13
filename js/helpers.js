/* ==================================================================
   helpers.js - FUNGSI BANTU
   Fungsi kecil yang dipakai di hampir semua file: format angka, pintasan DOM,
   dan akses cepat ke data wilayah yang sedang dipilih di filter.
   ================================================================== */

// $(selector)  : pintasan document.querySelector -> mengembalikan 1 elemen HTML.
// fm(n)        : format angka ribuan gaya Indonesia, mis. 688883 -> "688.883".
// f1(n)        : angka 1 desimal dengan koma, mis. 2.5 -> "2,5".
// cap(s)       : huruf kapital di awal tiap kata ("bali" -> "Bali");
//                "INDONESIA" ditampilkan sebagai "Seluruh Indonesia".
const $=s=>document.querySelector(s),fm=n=>Math.round(n).toLocaleString("id-ID"),f1=n=>n.toFixed(1).replace(".",","),cap=s=>s=="INDONESIA"?"Seluruh Indonesia":s.replace(/\b\w/g,c=>c.toUpperCase());
// col(v)       : kode warna menurut tingkat keluhan (%): <2,5 = "G" hijau, <4 = "Y" kuning, selebihnya "R" merah.
// clr          : peta kode warna -> variabel CSS warna latar (lihat css/style.css).
// sum(a)       : jumlah semua angka dalam array a.
// tt(a)        : total ulasan dari triple [keluhan, netral, pujian].
const col=v=>v<2.5?"G":v<4?"Y":"R",clr={R:"var(--rs)",Y:"var(--ys)",G:"var(--gs)"},sum=a=>a.reduce((x,y)=>x+y,0),tt=a=>a[0]+a[1]+a[2];
// sc()         : wilayah yang sedang dipilih di dropdown filter (#fd).
// A()          : data segmen untuk wilayah terpilih = D.S1[wilayah] (17 segmen x [keluhan, netral, pujian]).
// NAT          : data segmen tingkat nasional (D.S1.INDONESIA), pembanding rata-rata.
// SZ()         : total ulasan wilayah terpilih.
const sc=()=>$("#fd").value,A=()=>D.S1[sc()],NAT=D.S1.INDONESIA,SZ=()=>sum(A().map(tt));
// pc(a,b)      : persentase a terhadap b (0 bila b = 0).
// rate(a)      : TINGKAT KELUHAN (%) dari triple a = keluhan / total ulasan x 100.
// TOTC()       : total keluhan di wilayah terpilih.
const pc=(a,b)=>b?a/b*100:0,rate=a=>tt(a)?a[0]/tt(a)*100:0,TOTC=()=>sum(A().map(a=>a[0]));

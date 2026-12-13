/* ==================================================================
   navigasi.js - NAVIGASI & RENDER
   Menu, perpindahan halaman, dan penggambaran halaman ke layar.
   Dimuat setelah halaman.js. Render awal dipanggil di sini, lalu dipanggil lagi
   di main.js setelah semua file tambahan selesai dimuat.
   ================================================================== */

// pages = daftar menu: kunci halaman -> label di menu.
// Menambah halaman: tambah fungsi di P (halaman.js) dan satu baris di sini.
const pages={beranda:"Beranda",destinasi:"Detail Keluhan",segmen:"Segmen Minat",asal:"Asal Wisatawan",tren:"Tren Waktu",loyalitas:"Loyalitas",prioritas:"Prioritas",metodologi:"Metodologi"};
// cur = halaman yang sedang aktif; nilai awal diambil dari hash URL (#beranda, #tren, dst).
let cur=(location.hash||"#beranda").slice(1);
// go(p) : pindah ke halaman p -> ubah hash URL lalu render() ulang.
function go(p){cur=p;try{history.replaceState(null,"","#"+p)}catch(e){}render()}
// render() : gambar halaman aktif. Memanggil P[halaman](), menempel HTML-nya ke #app,
// menandai menu yang aktif, lalu scroll ke atas.
function render(){const g=P[cur]?cur:"beranda";$("#app").innerHTML=P[g]();document.querySelectorAll("nav a").forEach(a=>a.classList.toggle("on",a.dataset.p==g));scrollTo(0,0)}
// Isi menu navigasi (#nav) dari daftar 'pages'.
$("#nav").innerHTML=Object.entries(pages).map(([k,v])=>`<a href="#${k}" data-p="${k}" onclick="go('${k}');return false">${v}</a>`).join("");
// Isi dropdown filter wilayah (#fd): urut dari ulasan terbanyak, tampil nama + jumlah ulasan.
$("#fd").innerHTML=Object.keys(D.TOT).sort((a,b)=>D.TOT[b]-D.TOT[a]).map(p=>`<option value="${p}">${cap(p)} (${fm(D.TOT[p])})</option>`).join("");
// Ganti filter wilayah -> render ulang. Tombol back/forward browser (hashchange) juga memicu render ulang.
// Terakhir, render() pertama kali dipanggil di sini.
$("#fd").onchange=render;addEventListener("hashchange",()=>{const k=location.hash.slice(1);if(P[k]&&k!=cur){cur=k;render()}});render();

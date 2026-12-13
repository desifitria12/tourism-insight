/* ==================================================================
   skor.js - SKOR PRIORITAS
   Menghitung skor prioritas tiap segmen untuk halaman Prioritas dan Detail Keluhan.
   Skor = 50% volume keluhan + 30% tingkat keluhan + 20% kenaikan keluhan 2023 -> 2025.
   ================================================================== */

// its() : hitung skor tiap segmen (1..16, outlier tidak ikut) untuk wilayah terpilih.
// Mengembalikan array objek per segmen:
//   i = indeks segmen, k = jumlah keluhan, n = total ulasan, r = tingkat keluhan (%),
//   sz = porsi segmen terhadap seluruh ulasan wilayah (%), t = perubahan tingkat keluhan 2023->2025 (poin %),
//   small = true bila segmen < 200 ulasan (TIDAK diperingkat; ubah angka 200 di sini bila perlu),
//   rn = tingkat keluhan nasional segmen yang sama, s = skor 0..100 (0 untuk segmen kecil).
// Bobot skor: 50 * (keluhan / keluhan terbanyak) + 30 * min(tingkat/8%, 1) + 20 * min(kenaikan/2 poin, 1).
function its(){const a=A(),y=D.S3[sc()],N=SZ(),o=[];for(let i=1;i<17;i++){const k=a[i][0],n=tt(a[i]),y3=y[i][1],y5=y[i][3],t=(tt(y5)&&tt(y3))?rate(y5)-rate(y3):0;o.push({i,k,n,r:rate(a[i]),sz:n/N*100,t,small:n<200,rn:rate(NAT[i])})}
const km=Math.max(1,...o.filter(x=>!x.small).map(x=>x.k));o.forEach(x=>x.s=x.small?0:Math.round(50*x.k/km+30*Math.min(x.r/8,1)+20*Math.min(Math.max(x.t,0)/2,1)));return o}
// urg(s) : ubah skor menjadi label tingkat prioritas + kode warna.
// skor >= 55 -> ["Tinggi","R"], >= 35 -> ["Sedang","Y"], selebihnya ["Rendah","G"].
const urg=s=>s>=55?["Tinggi","R"]:s>=35?["Sedang","Y"]:["Rendah","G"];

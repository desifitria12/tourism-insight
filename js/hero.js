/* ==================================================================
   hero.js - HERO BERANDA
   Banner ilustrasi (pantai, gunung, matahari terbit) di atas halaman Beranda.
   ================================================================== */

// HERO_SVG = gambar SVG ilustrasi (bentuk-bentuk sederhana: matahari, gunung, bukit, ombak).
const HERO_SVG='<svg viewBox="0 0 600 220" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><circle cx="470" cy="78" r="58" fill="#f0b441" opacity=".25"/><circle cx="470" cy="78" r="36" fill="#f0b441"/><path d="M230 220 L350 80 L385 104 L440 58 L600 220Z" fill="#0b5f55" opacity=".85"/><path d="M110 220 Q250 120 390 168 T620 150 V220Z" fill="#1b8f5c"/><path d="M0 188 Q37 172 75 188 T150 188 T225 188 T300 188 T375 188 T450 188 T525 188 T600 188 V220 H0Z" fill="#fff" opacity=".16"/><path d="M0 202 Q37 188 75 202 T150 202 T225 202 T300 202 T375 202 T450 202 T525 202 T600 202 V220 H0Z" fill="#fff" opacity=".12"/></svg>';
// _hb = fungsi beranda sebelumnya (Ringkasan Eksekutif).
// P.beranda dibungkus: tambah banner hero + judul + chip (jumlah ulasan, 38 provinsi, 2022-2025) di atasnya.
const _hb=P.beranda;P.beranda=()=>`<section class="hero">${HERO_SVG}<div><h2>Dari Sabang sampai Merauke, apa kata wisatawan?</h2><p>Ulasan wisatawan mancanegara dirangkum menjadi gambaran minat, kepuasan, dan prioritas keluhan di tiap wilayah.</p><span class="chip">${fm(D.TOT.INDONESIA)} ulasan</span><span class="chip">38 provinsi</span><span class="chip">2022–2025</span></div></section>`+_hb();

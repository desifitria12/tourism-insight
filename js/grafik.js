/* ==================================================================
   grafik.js - GRAFIK GARIS SVG (tanpa library)
   garis()     : grafik garis besar, banyak seri, angka di setiap titik tahun.
   garisMini() : grafik garis kecil untuk satu baris tabel, angka di setiap titik.
   ================================================================== */

// WARNA = palet seri (sama urutan dengan legenda).
const WARNA = ["#0a7c86", "#c8102e", "#1b7f4b", "#d9a21b", "#7a3fb5", "#e8590c"];

// garis(seri, labelX): kembalikan string <svg>.
//   seri   = [{ nama, nilai:[angka per titik], warna }]; labelX = label sumbu x (mis. tahun).
//   Angka tiap titik ditulis di atas/bawah titik (selang-seling per seri agar tidak menumpuk).
function garis(seri, labelX) {
  const W = 680, H = 290, L = 54, R = 26, T = 30, B = 36;
  const maks = Math.max(1, ...seri.flatMap(s => s.nilai)) * 1.15;
  const X = i => L + (W - L - R) * (labelX.length === 1 ? 0.5 : i / (labelX.length - 1));
  const Y = v => T + (H - T - B) * (1 - v / maks);
  let o = `<svg class="gt" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik tren per tahun">`;
  for (let k = 0; k <= 4; k++) {                                    // garis bantu horizontal + angka sumbu y
    const v = maks * k / 4, y = Y(v);
    o += `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" stroke="var(--bd)"/><text x="${L - 6}" y="${y + 4}" text-anchor="end">${fm(v)}</text>`;
  }
  labelX.forEach((l, i) => { o += `<text x="${X(i)}" y="${H - 12}" text-anchor="middle">${l}</text>`; });
  seri.forEach((s, j) => {
    const w = s.warna || WARNA[j % WARNA.length], pts = s.nilai.map((v, i) => `${X(i)},${Y(v)}`).join(" ");
    o += `<polyline points="${pts}" fill="none" stroke="${w}" stroke-width="2.5"/>`;
    s.nilai.forEach((v, i) => {
      o += `<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="${w}"/><text class="v" x="${X(i)}" y="${Y(v) + (j % 2 ? 18 : -9)}" text-anchor="middle">${fm(v)}</text>`;
    });
  });
  return o + "</svg>";
}

// garisMini(nilai, warna): grafik kecil satu baris. Skala dari nilai terkecil ke terbesar agar naik-turun terlihat jelas.
function garisMini(nilai, warna) {
  const W = 250, H = 66, P = 22, mn = Math.min(...nilai), mx = Math.max(...nilai), r = (mx - mn) || 1;
  const X = i => P + (W - 2 * P) * i / (nilai.length - 1), Y = v => mx === mn ? H / 2 : 22 + (H - 32) * (1 - (v - mn) / r);
  let o = `<svg class="gm" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tren per tahun"><polyline points="${nilai.map((v, i) => X(i) + "," + Y(v)).join(" ")}" fill="none" stroke="${warna}" stroke-width="2.2"/>`;
  nilai.forEach((v, i) => { o += `<circle cx="${X(i)}" cy="${Y(v)}" r="3.4" fill="${warna}"/><text class="v" x="${X(i)}" y="${Y(v) - 7}" text-anchor="middle">${fm(v)}</text>`; });
  return o + "</svg>";
}

// legenda(seri): daftar warna + nama seri.
const legenda = seri => `<div class="rinci lg2">${seri.map((s, j) => `<span><i class="dot" style="background:${s.warna || WARNA[j % WARNA.length]}"></i>${s.nama}</span>`).join("")}</div>`;

// garisKartu(nilai, warna, labelX): grafik garis untuk satu kartu (halaman Tren Waktu).
//   Skala dari nilai terkecil ke terbesar supaya naik-turun jelas; angka di atas tiap titik, label tahun di bawah garis dasar.
function garisKartu(nilai, warna, labelX) {
  const W = 240, H = 150, L = 30, R = 30, T = 30, B = 34, mn = Math.min(...nilai), mx = Math.max(...nilai);
  const X = i => L + (W - L - R) * i / (nilai.length - 1);
  const Y = v => mx === mn ? T + (H - T - B) / 2 : T + (H - T - B) * (1 - (v - mn) / (mx - mn));
  let o = `<svg class="gk" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tren per tahun"><line x1="${L - 14}" x2="${W - R + 14}" y1="${H - B + 10}" y2="${H - B + 10}" stroke="var(--bd)"/>`;
  o += `<polyline points="${nilai.map((v, i) => X(i) + "," + Y(v)).join(" ")}" fill="none" stroke="${warna}" stroke-width="2"/>`;
  nilai.forEach((v, i) => { o += `<circle cx="${X(i)}" cy="${Y(v)}" r="3.5" fill="${warna}"/><text class="v" x="${X(i)}" y="${Y(v) - 9}" text-anchor="middle">${fm(v)}</text>`; });
  labelX.forEach((l, i) => { o += `<text x="${X(i)}" y="${H - 12}" text-anchor="middle">${l}</text>`; });
  return o + "</svg>";
}

// garisBaris(nilai, warna, labelX): grafik garis kecil untuk satu sel tabel (halaman Tren Waktu).
//   Angka di atas tiap titik, label tahun di bawah garis dasar. Skala tiap sel dari nilai terkecil ke terbesar.
function garisBaris(nilai, warna, labelX) {
  const W = 250, H = 86, L = 22, R = 22, T = 24, B = 22, mn = Math.min(...nilai), mx = Math.max(...nilai);
  const X = i => L + (W - L - R) * i / (nilai.length - 1);
  const Y = v => mx === mn ? T + (H - T - B) / 2 : T + (H - T - B) * (1 - (v - mn) / (mx - mn));
  let o = `<svg class="gm" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tren per tahun"><line x1="${L - 10}" x2="${W - R + 10}" y1="${H - B + 6}" y2="${H - B + 6}" stroke="#d3e4e0"/>`;
  o += `<polyline points="${nilai.map((v, i) => X(i) + "," + Y(v)).join(" ")}" fill="none" stroke="${warna}" stroke-width="2.2"/>`;
  nilai.forEach((v, i) => { o += `<circle cx="${X(i)}" cy="${Y(v)}" r="3.4" fill="${warna}"/><text class="v" x="${X(i)}" y="${Y(v) - 7}" text-anchor="middle">${fm(v)}</text><text x="${X(i)}" y="${H - 4}" text-anchor="middle">${labelX[i]}</text>`; });
  return o + "</svg>";
}

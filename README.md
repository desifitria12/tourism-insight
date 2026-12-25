# Tourism Insight Indonesia (HTML + CSS + JavaScript)

Dashboard analisis 688.883 ulasan TripAdvisor wisatawan asing (2022-2025, 38 provinsi, BERTopic). Tanpa framework dan tanpa server:
buka `index.html` di browser (atau `python -m http.server`).

## Halaman (7 menu)
| Menu | File | Isi |
|---|---|---|
| Dashboard | index.html | Urutan fokus topik + fokus utama tiap tahun. Dropdown **Cakupan data**: Semua data (awal) atau Per objek wisata (dropdown 100 objek terbanyak + kotak cari; tanpa objek otomatis; objek >= 20 ulasan) |
| Segmen Minat | segmen-minat.html | Tabel segmen (16) atau kelompok (4): pujian, netral, keluhan, tingkat keluhan |
| Asal Wisatawan | asal-wisatawan.html | Peringkat negara atau kawasan asal + fokus topiknya; bisa pilih satu topik |
| Tren Waktu | tren-waktu.html | Grafik garis 2022-2025 dengan angka per titik tahun + tabel |
| Loyalitas | loyalitas.html | Pujian/netral/keluhan per negara atau kawasan + garis tren per baris |
| Data Lengkap | data-lengkap.html | Versi full data: seluruh 688.883 ulasan dari data/data-1..6.csv.gz, filter lengkap, pagination, unduh hasil CSV (dimuat sekali ±107 MB; buka lewat XAMPP/localhost, tidak ada fitur unggah file) |
| Metodologi | metodologi.html | Scraping, BERTopic, trial terbaik, hasil topik, keterbatasan |

## Filter dropdown (bersama di semua halaman)
Tahun, Provinsi (38), Asal wisatawan (semua / per kawasan / per negara), Jenis ulasan (semua / pujian / netral / keluhan),
Tampilan (per segmen / per kelompok). Pilihan terbawa saat pindah menu dan tersimpan di URL. Beberapa halaman punya
satu-dua dropdown tambahan (mis. Topik, Baris per, Garis yang ditampilkan).

## Struktur
- `js/config.js` - menu, tahun, kelompok, 16 segmen (+kata kunci), kawasan, nama negara/provinsi. **Ubah daftar di sini.**
- `js/data-ringkasan.js` - data agregat provinsi x negara x topik x tahun (~1 MB)
- `js/data-objek.js` - data agregat per objek wisata (4.252 objek dengan >= 20 ulasan, ~2,6 MB; dimuat hanya saat Cakupan = Per objek wisata)
- `js/umum.js` - fungsi bersama: hitung(), filter dropdown, header/menu (komentar di tiap fungsi)
- `js/grafik.js` - grafik garis SVG (garis, garisMini)
- `js/dashboard.js`, `segmen-minat.js`, `asal-wisatawan.js`, `tren-waktu.js`, `loyalitas.js`, `data-lengkap.js` (penelusur CSV penuh), `metodologi.js` - satu file per halaman
- `css/style.css`, `img/`, `data/data-1.csv.gz` ... `data-6.csv.gz` (data mentah 688.883 ulasan, dipecah dan dikompres agar di bawah batas 100 MB GitHub; total ±24 MB)

Tidak ada rekomendasi kebijakan; dashboard hanya mengurutkan berdasarkan data ulasan.

## Catatan data
- Ulasan yang kolom negaranya kosong (7 baris) dicatat sebagai **Equatorial Guinea**, negara dengan data tersedikit (6 negara seri 1 ulasan; dipilih urut abjad pertama). Ganti di `js/config.js` (`negaraKosong`) bila ingin negara lain, lalu agregasi ulang.
- Penulisan "autralia" (284 baris) digabung ke Australia. Data mentah sudah berisi perbaikan ini.

## Mengembalikan data.csv utuh
Gabungkan isi keenam file `.gz` berurutan (setelah di-gunzip) menjadi satu file:

```python
import gzip
with open("data/data.csv", "wb") as out:
    for i in range(1, 7):
        out.write(gzip.open(f"data/data-{i}.csv.gz").read())
```
Halaman Data Lengkap membaca bagian `.gz` ini langsung, jadi langkah ini hanya perlu bila Anda ingin berkas CSV-nya sendiri.

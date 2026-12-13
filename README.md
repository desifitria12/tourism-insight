# Tourism Insight Indonesia

Dashboard web statis untuk menganalisis **688.883 ulasan TripAdvisor wisatawan mancanegara (2022–2025)** di 38 provinsi Indonesia.
Ulasan dikelompokkan dengan pemodelan topik (BERTopic) menjadi 16 topik + outlier, digabung menjadi 4 kelompok topik, lalu dianalisis tingkat keluhannya per wilayah, negara asal, dan tahun, sampai menghasilkan urutan prioritas keluhan berdasarkan data (bukan rekomendasi kebijakan).

Teknologi: HTML, CSS, dan JavaScript murni (tanpa framework, tanpa database, tanpa server khusus).

## Menjalankan

**Cara 1 – Live Server (disarankan).** Buka folder project di VS Code, pasang ekstensi *Live Server*, klik kanan `index.html` → *Open with Live Server*.

**Cara 2 – Python.** Di folder project jalankan:

```
python -m http.server 8000
```

lalu buka `http://localhost:8000`.

**Cara 3 – Klik dua kali `index.html`.** Dashboard tetap tampil. Khusus fitur *Detail ulasan*, browser tidak mengizinkan membaca `data/data-1…5.csv` otomatis dari `file://`, jadi akan muncul tombol untuk memilih file `data/data-1…5.csv` secara manual (sekali setiap membuka halaman).

> Klik pertama pada **Detail ulasan** memuat dan memproses `data.csv` (±107 MB), butuh beberapa detik. Setelah itu pemfilteran berlangsung instan.

## Struktur project

```
tourism-insight-indonesia/
├── index.html              Kerangka halaman + urutan pemuatan script
├── README.md               Dokumen ini
├── css/
│   └── style.css           Seluruh tampilan (warna, tata letak, komponen)
├── img/                    Gambar hasil BERTopic untuk halaman Metodologi (kata teratas per topik, kemiripan antartopik, sebaran dokumen)
├── data/
│   └── data.csv            Data ulasan mentah (hasil praproses + label topik)
└── js/                     Logika; dimuat berurutan seperti daftar di bawah
    ├── data-ringkasan.js   Data AGREGAT (objek D): jumlah ulasan, keluhan, tren, negara asal
    ├── config.js           Nama segmen (S) dan kelompok topik (G, TH)
    ├── helpers.js          Fungsi bantu: format angka, pintasan DOM, akses data wilayah
    ├── skor.js             Skor prioritas segmen (its) dan label tingkat prioritas (urg)
    ├── komponen.js         Komponen tampilan: grafik batang, kartu prioritas, tabel data per tahun, grafik garis tren
    ├── halaman.js          Objek P: satu fungsi per halaman/menu
    ├── navigasi.js         Menu, filter wilayah, pindah halaman (go), render
    ├── detail-ulasan.js    Jendela "Detail ulasan": baca data.csv, filter, tabel berhalaman
    ├── per-kelompok.js     Tambahan "per kelompok" di Asal Wisatawan, Tren, Loyalitas
    ├── hero.js             Banner ilustrasi di Beranda
    ├── informasi.js        Bagian "Informasi Wisatawan" (bahasa awam, tanpa angka)
    ├── label-halaman.js    Label "Bagian Data / Bagian Hasil" di tiap halaman
    └── main.js             Titik masuk: render akhir
```

Setiap file JS diawali komentar penjelas, dan setiap fungsi diberi komentar (`//`) berisi fungsinya, parameter, dan hasilnya.

## Data

### `data/data-1…5.csv` (data ulasan, 688.883 baris)

| Kolom | Isi |
|---|---|
| `province` | Provinsi (huruf kecil, mis. `bali`, `sumatra barat`) |
| `destinasion` | Nama objek wisata |
| `date` | Tanggal ulasan (`yyyy-mm-dd`, 2022-01-01 s.d. 2025-12-31) |
| `review` | Teks ulasan yang sudah dipraproses (bukan kalimat asli TripAdvisor) |
| `reviewer_country` | Negara asal pengulas |
| `rating` | 1–5. Keluhan = 1–2, netral = 3, pujian = 4–5 |
| `Topic` | Nomor topik BERTopic (-1 = outlier, 0–15) |
| `topic_prob` | Probabilitas topik |
| `topic_label` | Nama topik (segmen minat) |

Catatan: 118 baris pada data asli tidak memiliki nama provinsi (semuanya destinasi di Padang, Bukittinggi, dan Mentawai); sudah diisi `sumatra barat`.

### `js/data-ringkasan.js` (data agregat)

Angka pada grafik dan tabel dashboard dihitung terlebih dahulu dari data ulasan lalu disimpan sebagai objek `D` (struktur lengkap dijelaskan di komentar file tersebut). Jadi dashboard tidak perlu membaca 688 ribu baris hanya untuk menampilkan grafik; `data.csv` hanya dibaca oleh fitur *Detail ulasan*.

## Halaman

| Menu | Isi |
|---|---|
| Beranda | Informasi untuk awam + Ringkasan Eksekutif (KPI, tingkat keluhan per provinsi) |
| Detail Keluhan | Keluhan per segmen minat, prioritas keluhan, perbandingan antarprovinsi, keluhan per negara asal (+ rincian per segmen untuk negara pilihan) |
| Segmen Minat | Matriks kuadran dan tabel segmen |
| Asal Wisatawan | Negara asal terbesar, per segmen dan per kelompok |
| Tren Waktu | Grafik garis tren 2022–2025 (ulasan, keluhan, netral, pujian) dengan angka di tiap titik tahun, plus tabel data |
| Loyalitas | Tabel jumlah keluhan / netral / pujian menurut negara asal; tren per tahun berupa grafik garis berangka per titik di tiap baris |
| Prioritas | Urutan segmen berdasarkan skor prioritas (dari data ulasan, bukan rekomendasi kebijakan) + tombol ekspor PDF |
| Metodologi | Pengumpulan data (scraping tripadvisor.com), pemodelan topik BERTopic (Sentence-BERT → UMAP → HDBSCAN → c-TF-IDF) beserta trial terbaik dan hasilnya, analisis lanjutan, keterbatasan |

Filter wilayah di bagian atas (seluruh Indonesia / per provinsi) memengaruhi semua halaman.

## Cara kerja singkat

1. `index.html` memuat file JS **berurutan**; file belakang memakai variabel/fungsi file depan (semuanya global).
2. `halaman.js` mendefinisikan halaman sebagai fungsi yang mengembalikan string HTML. `navigasi.js` memanggil `render()` yang menempelkan hasilnya ke `<main id="app">`.
3. File tambahan (`detail-ulasan.js`, `per-kelompok.js`, `hero.js`, `informasi.js`, `label-halaman.js`) **membungkus** fungsi halaman yang sudah ada: fungsi lama disimpan (mis. `_as`), lalu diganti fungsi baru yang memanggil yang lama dan menambah HTML.
4. Skor prioritas (`skor.js`) = 50% volume keluhan + 30% tingkat keluhan + 20% kenaikan keluhan 2023→2025. Segmen dengan <200 ulasan tidak diperingkat.

### Menambah halaman baru

1. Tambah fungsi baru di objek `P` pada `js/halaman.js` (mengembalikan string HTML).
2. Tambah satu baris di `pages` pada `js/navigasi.js`.

## Keterbatasan

- Topik menunjukkan minat wisatawan, bukan penyebab keluhan.
- Provinsi dengan data sedikit kurang andal; segmen <200 ulasan tidak diperingkat.
- Outlier (topik -1) masih besar (±38% ulasan) sehingga belum bisa ditindak.
- Ada bias TripAdvisor; bobot skor prioritas dan pengelompokan topik ditetapkan peneliti dan belum divalidasi; penelitian ini tidak memberi rekomendasi kebijakan karena tidak mengacu pada regulasi tertentu.

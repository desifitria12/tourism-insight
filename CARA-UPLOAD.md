# Cara upload ke GitHub (lewat browser, tanpa Git)

1. Buat repo baru di github.com (tombol New). Centang "Add a README" TIDAK perlu.
2. Di halaman repo kosong, klik **uploading an existing file**.
3. Buka folder hasil ekstrak zip ini, pilih SEMUA isinya (index.html, css, js, img, data, README.md, .nojekyll)
   lalu seret (drag & drop) ke halaman GitHub. Gunakan Chrome/Edge agar folder ikut terbawa.
   - Tiap file maksimal 25 MB (file data sudah dipecah ±21 MB, aman).
   - Jika terlalu lama, upload dua tahap: pertama semua selain folder data, lalu folder data.
4. Klik **Commit changes**.
5. Settings -> Pages -> Source: Deploy from a branch -> main, folder / (root) -> Save.
6. Tunggu 1-2 menit, buka https://USERNAME.github.io/NAMA-REPO/

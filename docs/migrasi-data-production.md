# Migrasi katalog dan profil ke server

1. Cadangkan PostgreSQL dan data dari browser pengelola yang memuat katalog terbaru. Sebelum menutup browser itu, jalankan ini di konsol pada alamat situs lama lalu simpan hasilnya sebagai file JSON pribadi.

   ```js
   copy(JSON.stringify({
     products: JSON.parse(localStorage.getItem("madu-petani-products") ?? "[]"),
     profile: JSON.parse(localStorage.getItem("madu-petani-company-profile") ?? "null"),
   }, null, 2))
   ```

2. Uji di staging. Pastikan `DATABASE_URL` mengarah ke staging dan cadangan sudah tersedia. Dari folder `backend`, jalankan `npm run db:deploy`, lalu `npm run db:verify` untuk memeriksa riwayat migrasi dan kecocokan skema database. Untuk database baru, isi data awal dengan `npm run db:seed` dan buat akun pemilik dari lingkungan privat dengan `npm run admin:create` mengikuti [petunjuk README](../README.md). Jalankan API dan arahkan `VITE_API_URL` frontend ke API tersebut. Pasang volume penyimpanan persisten pada `MEDIA_DIRECTORY` dan sertakan volume ini dalam cadangan. Semua instans API yang melayani foto harus bisa membaca volume yang sama.
3. Sediakan JWT pemilik staging melalui variabel sementara `MADU_ADMIN_TOKEN`, lalu jalankan pratinjau dari root proyek. API memvalidasi produk, profil, dan konflik database, lalu membatalkan transaksi pratinjau. Pratinjau menampilkan produk yang akan ditambah atau diubah. Importer mencocokkan slug atau nama dan memeriksa ID server saat ada. Hentikan dan periksa data jika pencocokan ambigu.

   ```bash
   node scripts/import-browser-data.mjs /path/cadangan.json https://api-staging.example.com
   ```

4. Setelah meninjau hasil, ulangi dengan `--apply`. Produk dan profil disimpan dalam satu transaksi. Foto diunggah sebelum transaksi dan foto yang sama memakai referensi file yang sama. Impor yang gagal dapat meninggalkan file foto tanpa referensi. Jalankan ulang setelah memperbaiki data yang gagal. Simpan token di lingkungan privat dan keluarkan setelah selesai.
5. Verifikasi katalog, perubahan profil, dan CRUD dari dua sesi browser. Periksa tautan detail lama, foto, serta nomor WhatsApp resmi. Saat pindah ke production, jeda edit CMS, ambil cadangan terakhir, terapkan migrasi dan impor dengan kredensial production, lalu terbitkan frontend. Untuk konfigurasi `/api`, jalankan `node scripts/check-release.mjs <url-storefront>`. Simpan cadangan browser sampai hasilnya terverifikasi.

Impor tidak menghapus produk yang hanya ada di server. Jika suatu produk memang telah dihapus di browser lama, cocokkan daftar produk setelah impor dan hapus melalui CMS setelah diverifikasi.

## Pemulihan foto produk

Jika katalog tetap tampil tetapi URL `/media/...` mengembalikan 404, periksa apakah volume API terpasang pada path yang sama dengan `MEDIA_DIRECTORY`. File media perlu dipindahkan bersama database atau diunggah kembali dari cadangan.

Dari root proyek, jalankan `node scripts/restore-product-photos.mjs <url-api> backend/uploads` untuk memeriksa file cadangan terhadap referensi katalog. Setelah memastikan target dan volume, sediakan `MADU_ADMIN_TOKEN` dari sesi pengelola target, lalu ulangi dengan `--apply` di akhir. Script hanya mengunggah file yang hilang dengan hash yang persis cocok. Referensi produk di database tetap dapat digunakan. Jalankan pratinjau lagi dan pastikan tidak ada foto yang masih perlu dipulihkan.

# Rancangan Tugas 13 — Draf Produk dari Catatan

```text
Browser pengelola  -- catatan produk dan JWT -->  | Batas 1 |  NestJS /ai/product-draft
NestJS             -- prompt, catatan, API key -> | Batas 2 |  Groq Cloud
NestJS             <- respons model ------------ | Batas 2 |  Groq Cloud
Browser pengelola  <- JSON hasil normalisasi --- | Batas 1 |  NestJS

Setelah pengelola meninjau dan menekan Simpan Produk:
Browser pengelola  -- data form dan JWT ------->  | Batas 1 |  NestJS /products -> PostgreSQL
```

- **Browser dan backend.** Endpoint AI memeriksa JWT pemilik dan memvalidasi isi catatan sebelum mengirimnya. Catatan berupa teks bebas dengan panjang 3–500 karakter. Hasil berupa kategori madu, ukuran dalam ml, dan harga dalam rupiah. Setiap nilai yang tidak sesuai dikosongkan. Nama tetap diisi oleh pengelola.
- **Backend dan penyedia.** `GROQ_API_TOKEN` disimpan di `backend/.env`. Hanya layanan di balik `POST /ai/product-draft` yang menggunakannya pada header autentikasi permintaan HTTPS ke Groq. JWT pengelola, gambar, dan data pelanggan tidak diperlukan dalam permintaan AI.
- **Tinjau sebelum simpan.** Saran mengisi kolom kosong pada form, lalu bisa diedit. Pemilik memeriksa kategori, ukuran, dan harga karena nilai yang sesuai format masih bisa keliru. Penyimpanan produk draf yang dikonfirmasi memakai API produk yang sudah ada. Produk itu juga dimasukkan ke katalog browser yang dipakai situs saat ini dan dikenali melalui ID backend saat diedit atau dihapus. Bidang tambahan yang hanya tersedia di katalog browser tetap mengikuti penyimpanan proyek saat ini.

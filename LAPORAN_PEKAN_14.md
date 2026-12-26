# Laporan Pekan 14: Deployment Aplikasi Web Full-Stack

**Proyek:** Sistem Inventaris Obat Apotek Puskesmas  
**Repository GitHub:** `https://github.com/davizofficial/puskesmas-inventaris-obat`

---

## 1. Deploy Proyek (Production)

Aplikasi ini sudah berhasil di-online-kan (*deploy*) ke lingkungan *production* agar bisa diakses siapa saja lewat internet, dengan pembagian tempat sebagai berikut:
- **Tampilan Web / Frontend (React + Vite):** [https://puskesmas-inventaris-obat.vercel.app/](https://puskesmas-inventaris-obat.vercel.app/) (berjalan di **Vercel**)
- **Server / Backend (NestJS):** [https://puskesmas-inventaris-obat-production.up.railway.app](https://puskesmas-inventaris-obat-production.up.railway.app) (berjalan di **Railway**)
- **Basis Data (PostgreSQL):** Layanan database terkelola (*Managed PostgreSQL*) di **Railway**

### Bukti Aplikasi dan Fitur AI Berjalan di Domain Publik
- **Halaman Utama (Dashboard Inventaris Obat di Vercel):**
  ![Halaman Utama Production](docs/01-halaman-utama.png)

- **Fitur AI Ekstrak Draf Obat Berfungsi di Production:**
  ![Fitur AI Production](docs/02-fitur-ai.png)

---

## 2. Audit Konfigurasi

Sebelum aplikasi di-online-kan, seluruh pengaturan yang sebelumnya ditulis langsung di dalam kode (*hard-coded*), seperti alamat `localhost`, nomor port, dan kunci rahasia, dipindahkan ke *environment variable* (pengaturan luar yang disimpan di file `.env` saat di laptop, dan di menu *Variables* pada dashboard Vercel/Railway). File `.env` tidak ikut di-upload ke GitHub karena sudah diblokir oleh `.gitignore`, dan sebagai gantinya disediakan file contoh `backend/.env.example` serta `frontend/.env.example`.

### Perbandingan Kode Sebelum vs Sesudah

1. **Alamat Server pada Frontend (`frontend/src/api/axios.js`)**
   - *Sebelum (masih mengarah ke komputer sendiri):*
     ```js
     const api = axios.create({
       baseURL: 'http://localhost:3000',
     });
     ```
   - *Sesudah (membaca `VITE_API_URL` dari pengaturan Vercel):*
     ```js
     const api = axios.create({
       baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
     });
     ```

2. **Izin Akses Lintas Domain / CORS pada Backend (`backend/src/main.ts`)**
   - *Sebelum (hanya mengizinkan `localhost:5173`):*
     ```ts
     app.enableCors({
       origin: 'http://localhost:5173',
       methods: ['GET', 'POST', 'PUT', 'DELETE'],
       allowedHeaders: ['Content-Type', 'Authorization'],
     });
     ```
   - *Sesudah (membaca `CORS_ORIGIN` dari pengaturan Railway):*
     ```ts
     const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
       .split(',')
       .map((origin) => origin.trim())
       .filter(Boolean);

     app.enableCors({
       origin: allowedOrigins,
       methods: ['GET', 'POST', 'PUT', 'DELETE'],
       allowedHeaders: ['Content-Type', 'Authorization'],
     });
     ```

3. **Kunci Rahasia Login / `JWT_SECRET` (`backend/src/auth/auth.module.ts` & `backend/src/auth/jwt.strategy.ts`)**
   - *Sebelum (masih ada kunci cadangan di dalam kode):*
     ```ts
     secret: process.env.JWT_SECRET || 'kunci_rahasia_jwt_puskesmas_2026'
     ```
   - *Sesudah (wajib mengambil dari `JWT_SECRET` di server, tidak ada kunci di kode):*
     ```ts
     const secret = process.env.JWT_SECRET;
     if (!secret) {
       throw new Error('Environment variable JWT_SECRET wajib diisi.');
     }
     ```

4. **Port, Alamat Database, dan Kunci AI (`backend/.env` / Railway Variables)**
   - `PORT` dibaca lewat `process.env.PORT ?? 3000` (diatur otomatis oleh Railway).
   - `DATABASE_URL` dibaca oleh Prisma lewat `env("DATABASE_URL")`.
   - `GROQ_API_KEY` dibaca lewat `process.env.GROQ_API_KEY` di `backend/src/ai/ai.service.ts`.

### Risiko Jika Pengaturan Rahasia Tertinggal di GitHub Publik
Jika kunci rahasia seperti `DATABASE_URL`, `JWT_SECRET`, atau `GROQ_API_KEY` masih tertulis di dalam kode dan ter-upload ke GitHub publik, siapa saja bisa melihatnya. Akibatnya, orang lain bisa masuk dan merusak isi database, memalsukan token login (*JWT*) untuk menyamar sebagai petugas, atau menghabiskan kuota API AI kita. Sebaliknya, jika alamat `localhost` masih tertinggal di kode, halaman web yang sudah online tidak akan bisa menghubungi server karena alamatnya salah.

---

## 3. Database Production

Untuk database di internet (*production*), proyek ini memakai **Managed PostgreSQL** milik **Railway** (`Postgres`). Artinya, server database sudah dikelola langsung oleh Railway dan kita tinggal memakai alamat koneksinya (`${{Postgres.DATABASE_URL}}`) tanpa perlu mengurus instalasi database secara manual.

### Perbedaan Cara Migrasi Database (Lokal vs Production)
- **Saat di laptop / lokal (`npx prisma migrate dev --name init`):** Perintah ini dipakai ketika kita sedang merancang atau mengubah struktur tabel di `schema.prisma`. Perintah ini akan membuat file catatan perubahan baru di `prisma/migrations/`, lalu menerapkannya ke database lokal (dan bisa mereset database jika ada perubahan besar).
- **Saat sudah online / production (`npx prisma migrate deploy`):** Perintah ini dijalankan otomatis setiap kali server di Railway menyala (`npx prisma migrate deploy && npm run start:prod`). Perintah ini lebih aman untuk data nyata karena hanya menjalankan file migrasi yang sudah ada tanpa bertanya secara interaktif dan tidak akan pernah menghapus data pengguna yang sudah tersimpan.

---

## 4. CORS di Aplikasi

Karena tampilan web (`https://puskesmas-inventaris-obat.vercel.app`) dan server backend (`https://puskesmas-inventaris-obat-production.up.railway.app`) berada di alamat domain yang berbeda, browser secara bawaan akan memblokir pertukaran data demi keamanan kecuali server memberi izin lewat aturan **CORS** (*Cross-Origin Resource Sharing*).

Agar keduanya bisa berkomunikasi dengan aman, di `backend/src/main.ts` dipasang konfigurasi `app.enableCors()` yang membaca daftar domain dari `CORS_ORIGIN` di Railway (`https://puskesmas-inventaris-obat.vercel.app`), serta mengizinkan metode `GET, POST, PUT, DELETE` dan header `Content-Type, Authorization` (agar token login `Bearer` bisa dikirim).

### Bukti Tab Network (Komunikasi Lintas Origin Tanpa CORS Error)
![Bukti Network CORS](docs/03-respons-header.png)

---

## 5. Laporan Akhir (Kendala Nyata dan Penanganannya)

### Kendala yang Ditemui saat Deploy
1. **Deploy Awal di Railway Gagal (*Build & Start Error*)**:
   - *Masalah:* Saat pertama kali proyek dihubungkan ke Railway, proses *deploy* langsung gagal.
   - *Penyebab:* Proyek ini menggabungkan folder `backend/` dan `frontend/` dalam satu repositori (*monorepo*). Akibatnya, Railway kebingungan karena mencari file `package.json` di folder utama, padahal `package.json` backend ada di dalam folder `backend/`.
   - *Solusi:* Mengatur **Root Directory** pada pengaturan service Railway menjadi `backend`, lalu mengisi *Build Command* (`npm install && npx prisma generate && npm run build`) dan *Start Command* (`npx prisma migrate deploy && npm run start:prod`).
   - *Kategori Akar Penyebab:* **Config & Karakteristik Platform**.

2. **Kendala Jaringan VPS Awal dan Peringatan Prefix `VITE_` di Vercel**:
   - *Masalah:* Sebelum pindah ke Railway, sempat dicoba memasang backend di VPS pribadi dengan domain gratis `sslip.io` dan sertifikat HTTPS Certbot, tetapi gagal (`Connection refused` pada port 80/443) dan port `3000` sudah terpakai aplikasi lain. Selain itu, saat mengisi `VITE_API_URL` di Vercel, muncul peringatan agar tidak memakai awalan `VITE_` untuk data rahasia.
   - *Solusi:* Backend dan database dipindahkan ke Railway agar langsung mendapat URL HTTPS permanen tanpa bentrok port atau firewall VPS. Untuk peringatan di Vercel, dipastikan bahwa `VITE_API_URL` memang bukan data rahasia (hanya alamat server backend) sehingga aman dan wajib memakai awalan `VITE_` agar bisa dibaca oleh browser.
   - *Kategori Akar Penyebab:* **Koneksi/Jaringan & Karakteristik Platform**.

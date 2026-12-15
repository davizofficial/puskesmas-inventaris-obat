Buat sebuah aplikasi web yang sederhana dengan tema bebas, minimal ada satu resource yang
bisa di-CRUD, dengan tech stack berikut:
• Backend: NestJS
• Frontend: React atau Next.js
• Database: PostgreSQL
Aplikasi wajib mengimplementasikan seluruh materi JWT Auth + Keamanan Dasar yang telah
dipelajari di kelas dan praktikum, yaitu:
1. Registrasi dan login dengan password yang di-hash menggunakan bcrypt (bukan plaintext).
2. Penerbitan JWT saat login berhasil, dan token dilampirkan pada header Authorization:
Bearer <token> untuk mengakses endpoint privat.
3. Proteksi endpoint privat menggunakan Guard/middleware, sehingga request tanpa token
atau dengan token tidak valid ditolak (401).
4. Minimal satu bentuk keamanan dasar tambahan: security header (helmet) dan/atau rate
limiting pada endpoint login.
5. Penjelasan singkat cara aplikasi Anda memitigasi minimal satu dari tiga ancaman berikut:
SQL Injection, XSS, atau CSRF.
Yang harus dikumpulkan:
1. Link repository GitHub (public, atau invite akun dosen bila private) berisi kode backend
dan frontend.
2. Screenshot bukti JWT Auth berfungsi, meliputi:
o Response login yang berisi accessToken.
o Header Authorization: Bearer ... pada request ke endpoint privat (tab
Network browser).
o Response 401 saat mengakses endpoint privat tanpa token.
3. Screenshot bukti Keamanan Dasar, meliputi:
o Isi database/tabel users yang menunjukkan password sudah ter-hash (bukan
plaintext).
o Bukti security header dan/atau rate limiting aktif (misalnya response 429 setelah
beberapa kali percobaan login, atau tab Network yang menunjukkan security
header terpasang).
o Penjelasan singkat (maksimal 1 halaman) mengenai bagian mana dari kode yang
menangani JWT Auth dan bagian mana yang menangani keamanan dasar tersebut,
ditulis dengan bahasa sendiri



# AGENTS.md — Sistem Inventaris Obat Apotek Puskesmas

## 1. Peran & Tujuan Eksekusi
Anda adalah **Autonomous Full-Stack Software Engineer Agent**. Tugas Anda adalah membangun, mengonfigurasi, memigrasi database, dan memverifikasi aplikasi web **Sistem Inventaris Obat Apotek Puskesmas** secara penuh dari awal hingga siap dijalankan.

Seluruh spesifikasi teknis, arsitektur keamanan, skema database, endpoint API, dan standar antarmuka di bawah ini bersifat **wajib dipatuhi** karena proyek ini merupakan deliverables akademik (Tugas Pekan 11: JWT Auth + Keamanan Dasar).

---

## 2. Stack Teknologi Wajib
- **Database:** PostgreSQL 16 (dijalankan melalui Docker Compose)
- **Backend:** NestJS (TypeScript) + Prisma ORM
- **Autentikasi & Keamanan Backend:** `@nestjs/jwt`, `@nestjs/passport`, `passport-jwt`, `bcrypt`, `helmet`, `@nestjs/throttler`, `class-validator`, `class-transformer`
- **Frontend:** React + Vite (`react-router-dom`, `axios`)
- **Desain UI:** Vanilla CSS dengan pendekatan **Utilitarian Swiss-Grid / No-Slop UI** (tanpa Tailwind generik, tanpa komponen kartu mengambang dengan `box-shadow`, tanpa warna gradien atau *AI slop*).

---

## 3. Struktur Direktori Target
Bangun struktur direktori berikut pada root workspace:

```text
.
├── AGENTS.md
├── README.md
├── docker-compose.yml
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── auth/
│   │   │   ├── dto/
│   │   │   │   └── auth.dto.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── jwt.strategy.ts
│   │   ├── obat/
│   │   │   ├── dto/
│   │   │   │   └── obat.dto.ts
│   │   │   ├── obat.controller.ts
│   │   │   ├── obat.module.ts
│   │   │   └── obat.service.ts
│   │   ├── prisma/
│   │   │   ├── prisma.module.ts
│   │   │   └── prisma.service.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── .env
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── axios.js
    │   ├── pages/
    │   │   ├── DashboardPage.jsx
    │   │   ├── LoginPage.jsx
    │   │   └── RegisterPage.jsx
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    └── package.json
```

---

## 4. Spesifikasi Infrastruktur Database (`docker-compose.yml`)
Buat file `docker-compose.yml` di root proyek:
- **Service:** `postgres` menggunakan image `postgres:16-alpine`
- **Container Name:** `puskesmas_db`
- **Credentials:**
  - `POSTGRES_USER`: `admin_puskesmas`
  - `POSTGRES_PASSWORD`: `password_aman_123`
  - `POSTGRES_DB`: `inventaris_obat`
- **Port Mapping:** `5432:5432`
- **Volume:** `postgres_data:/var/lib/postgresql/data`

---

## 5. Spesifikasi Backend (`backend/`)

### 5.1 Environment (`backend/.env`)
```env
DATABASE_URL="postgresql://admin_puskesmas:password_aman_123@localhost:5432/inventaris_obat?schema=public"
JWT_SECRET="kunci_rahasia_jwt_puskesmas_2026"
PORT=3000
```

### 5.2 Skema Prisma (`backend/prisma/schema.prisma`)
Definisikan dua model utama:
1. **`User`:**
   - `id`: `Int @id @default(autoincrement())`
   - `nama`: `String`
   - `email`: `String @unique`
   - `password`: `String` (wajib menyimpan hash `bcrypt`, dilarang menyimpan plaintext)
   - `role`: `String @default("APOTEKER")`
   - `createdAt`: `DateTime @default(now())`
2. **`Obat`:**
   - `id`: `Int @id @default(autoincrement())`
   - `kodeObat`: `String @unique`
   - `namaObat`: `String`
   - `kategori`: `String` (Tablet, Kapsul, Sirup, Salep, Alkes)
   - `stok`: `Int`
   - `satuan`: `String` (Strip, Botol, Box, Tube)
   - `kedaluwarsa`: `DateTime`
   - `createdAt`: `DateTime @default(now())`
   - `updatedAt`: `DateTime @updatedAt`

### 5.3 Spesifikasi Endpoint & Keamanan Wajib
1. **Autentikasi (`/auth`):**
   - `POST /auth/register`: Validasi `nama`, `email` (`@IsEmail`), dan `password` (`@MinLength(6)`). Tolak email duplikat dengan `400 Bad Request`. Hash password menggunakan `bcrypt.hash(dto.password, 10)`.
   - `POST /auth/login`: Verifikasi kredensial dengan `bcrypt.compare()`. Jika gagal, kembalikan `401 Unauthorized`. Jika berhasil, kembalikan status `200 OK` dengan JSON `{ message, accessToken, user: { id, nama, email } }`. Masa berlaku JWT (`expiresIn`): `'2h'`.
   - **Rate Limiting Khusus Login:** Terapkan `@Throttle({ default: { limit: 5, ttl: 60000 } })` pada `POST /auth/login` agar percobaan gagal ke-6 dalam 60 detik ditolak dengan status **`429 Too Many Requests`**.
2. **Resource Privat CRUD Obat (`/obat`):**
   - Seluruh controller `ObatController` wajib diproteksi oleh `@UseGuards(JwtAuthGuard)`.
   - `JwtStrategy` wajib mengekstrak token dari header `Authorization: Bearer <token>`.
   - Request tanpa token atau dengan token tidak valid/kedaluwarsa wajib ditolak dengan status **`401 Unauthorized`**.
   - `GET /obat`: Mengambil daftar seluruh obat diurutkan berdasarkan `id: 'desc'`.
   - `POST /obat`: Menambah item obat baru (validasi `stok >= 0`, `kedaluwarsa` format tanggal ISO).
   - `PUT /obat/:id`: Memperbarui data obat berdasarkan `id` (`ParseIntPipe`). Kembalikan `404 Not Found` jika ID tidak ada.
   - `DELETE /obat/:id`: Menghapus data obat berdasarkan `id` (`ParseIntPipe`).
3. **Konfigurasi Global (`main.ts` & `app.module.ts`):**
   - Pasang `app.use(helmet())` untuk menyuntikkan HTTP Security Headers (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options: nosniff`, dll.).
   - Aktifkan CORS dengan `origin: 'http://localhost:5173'`, `methods: ['GET', 'POST', 'PUT', 'DELETE']`, dan `allowedHeaders: ['Content-Type', 'Authorization']`.
   - Aktifkan `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` secara global.
   - Daftarkan `ThrottlerModule.forRoot([{ ttl: 60000, limit: 30 }])` dan `APP_GUARD` menggunakan `ThrottlerGuard`.

---

## 6. Spesifikasi Frontend & Aturan Desain UI (`frontend/`)

### 6.1 Manajemen Sesi & HTTP Client (`frontend/src/api/axios.js`)
- Gunakan `axios.create({ baseURL: 'http://localhost:3000' })`.
- Request interceptor wajib membaca `localStorage.getItem('accessToken')` dan menyisipkan header `Authorization: Bearer ${token}`.
- Response interceptor wajib menangkap status `401`, menghapus `accessToken` dan `user` dari `localStorage`, serta mengarahkan pengguna ke `/login`.

### 6.2 Aturan Desain Ketat (Anti-AI Slop / No-Slop UI)
Jangan gunakan estetika generik AI. Terapkan aturan visual berikut secara konsisten di `index.css` dan seluruh halaman:
1. **Permukaan Datar & Hairline Borders:** Dilarang menggunakan `box-shadow`, gradien warna, atau `border-radius` besar (`> 4px`). Gunakan pembatas garis tipis `1px solid #E4E4E7` di atas latar kertas hangat `#FAFAFA` dan permukaan kontainer `#FFFFFF`.
2. **Palet Warna Terkendali:**
   - Latar utama: `#FAFAFA` | Permukaan panel: `#FFFFFF` | Sub-header tabel: `#F4F4F5`
   - Teks utama: `#18181B` | Teks sekunder: `#52525B` | Teks redup: `#71717A`
   - Tombol aksi utama: `#18181B` (teks `#FFFFFF`)
   - Warna semantik hanya untuk indikator status faktual: Stok aman (`#065F46` di atas `#ECFDF5`), Stok menipis $\le 10$ (`#92400E` di atas `#FFFBEB`), Error/Hapus (`#B91C1C` di atas `#FEF2F2`).
3. **Tipografi & Presisi Tabular:**
   - Muat font `Inter` untuk teks UI dan `JetBrains Mono` untuk kode obat, angka stok, badge status teknis, dan tanggal.
   - Terapkan `font-variant-numeric: tabular-nums` pada seluruh kolom angka dan tanggal.
   - Kolom numerik (`Stok`) dan kolom `Aksi` pada tabel wajib rata kanan (`text-align: right`).
4. **Konten Fungsional Tanpa Teks Hiasan:**
   - Dilarang menulis *sub-heading* pemasaran, sapaan emosional, atau ikon dekoratif yang tidak memiliki fungsi.
   - Setiap input formulir wajib memiliki `<label>` eksplisit dengan gaya uppercase kecil (`11px`, `letter-spacing: 0.04em`).
5. **Fitur Halaman:**
   - `/register`: Form registrasi (Nama Lengkap, Email Petugas, Kata Sandi) dengan penanganan error validasi dari backend.
   - `/login`: Form login dengan penanganan eksplisit pesan error `HTTP 429` saat rate limit terpicu.
   - `/` (Dashboard): Proteksi redirect ke `/login` jika belum ada token; strip metrik 3 kolom (Total Item Obat, Total Akumulasi Stok, Stok Kritis $\le 10$); formulir tambah & ubah data obat inline; fitur pencarian instan berdasarkan kode/nama obat; serta tabel inventaris lengkap dengan tombol `Ubah` dan `Hapus`.

---

## 7. Urutan Eksekusi Agent (Step-by-Step)
Jalankan tahapan berikut secara berurutan tanpa melewatkan verifikasi:

1. **Inisialisasi Infrastruktur:**
   - Buat `docker-compose.yml` dan jalankan `docker compose up -d`. Pastikan container `puskesmas_db` berstatus `healthy` / `running`.
2. **Setup & Build Backend:**
   - Inisialisasi proyek NestJS di folder `backend/`.
   - Instal seluruh dependensi runtime dan dev (`@prisma/client`, `@nestjs/jwt`, `@nestjs/passport`, `passport`, `passport-jwt`, `bcrypt`, `helmet`, `@nestjs/throttler`, `class-validator`, `class-transformer`, `prisma`, `@types/passport-jwt`, `@types/bcrypt`).
   - Tulis `backend/.env` dan `backend/prisma/schema.prisma`.
   - Jalankan `npx prisma generate` dan `npx prisma migrate dev --name init`.
   - Implementasikan seluruh modul (`prisma`, `auth`, `obat`, `app.module.ts`, `main.ts`).
   - Jalankan `npm run build` di `backend/` untuk memastikan tidak ada error kompilasi TypeScript.
3. **Setup & Build Frontend:**
   - Inisialisasi proyek React + Vite di folder `frontend/`.
   - Instal `axios` dan `react-router-dom`.
   - Implementasikan `src/index.css`, `src/api/axios.js`, `src/pages/LoginPage.jsx`, `src/pages/RegisterPage.jsx`, `src/pages/DashboardPage.jsx`, `src/App.jsx`, dan `src/main.jsx`.
   - Jalankan `npm run build` di `frontend/` untuk memverifikasi tidak ada error bundling.
4. **Dokumentasi & Verifikasi Integrasi:**
   - Buat `README.md` di root proyek berisi cara menjalankan aplikasi (Docker, Backend, Frontend), daftar endpoint API, serta ringkasan mekanisme JWT Auth, Helmet, Rate Limiting, dan mitigasi SQL Injection, XSS, serta CSRF.
   - Nyalakan backend (`npm run start:dev`) dan frontend (`npm run dev`), lalu lakukan uji coba endpoint (`/auth/register`, `/auth/login`, `/obat` tanpa token -> `401`, `/obat` dengan Bearer token -> `200`, dan simulasi `429` pada `/auth/login`) untuk memastikan aplikasi berjalan sempurna.
# Sistem Inventaris Obat Apotek Puskesmas

Aplikasi web sederhana untuk mencatat dan mengelola stok obat di Apotek Puskesmas. Dibuat menggunakan NestJS (backend), React + Vite (frontend), dan PostgreSQL (database).

## Penjelasan Singkat JWT Auth & Keamanan Dasar

1. **Registrasi & Login dengan Bcrypt (`backend/src/auth/auth.service.ts`)**:
   Password yang dimasukkan saat daftar diacak terlebih dahulu menggunakan `bcrypt.hash()` sebelum disimpan ke database. Saat login, password dicocokkan dengan `bcrypt.compare()`.
2. **Penerbitan JWT & Pengiriman Token (`backend/src/auth/auth.module.ts`, `frontend/src/api/axios.js`)**:
   Jika login berhasil, server menerbitkan token JWT yang berlaku 2 jam. Di frontend, Axios otomatis melampirkan token tersebut pada header `Authorization: Bearer <token>` di setiap request.
3. **Proteksi Endpoint Privat (`backend/src/obat/obat.controller.ts`, `jwt-auth.guard.ts`)**:
   Semua endpoint data obat (`/obat`) dijaga oleh `@UseGuards(JwtAuthGuard)`. Request tanpa token atau dengan token tidak valid otomatis ditolak dengan status `401 Unauthorized`.
4. **Keamanan Dasar Tambahan (`backend/src/main.ts`, `auth.controller.ts`)**:
   - **Security Header (`helmet`)**: Menyuntikkan header keamanan standar (`X-Frame-Options`, `Content-Security-Policy`, `X-Content-Type-Options: nosniff`) pada setiap response.
   - **Rate Limiting (`@Throttle`)**: Membatasi percobaan login maksimal 5 kali dalam 1 menit. Percobaan ke-6 ditolak dengan `429 Too Many Requests`.
5. **Mitigasi Ancaman (SQL Injection, XSS, CSRF)**:
   - **SQL Injection**: Semua query memakai Prisma ORM (parameterized queries), bukan string SQL mentah.
   - **XSS**: React otomatis melakukan escaping pada teks JSX, diperkuat header `Content-Security-Policy` dari Helmet.
   - **CSRF**: Autentikasi memakai header `Authorization: Bearer`, bukan cookie otomatis browser.

## Cara Menjalankan

### 1. Database (PostgreSQL via Docker)
```bash
sudo docker run -d \
  --name puskesmas_db \
  -e POSTGRES_USER=admin_puskesmas \
  -e POSTGRES_PASSWORD=password_aman_123 \
  -e POSTGRES_DB=inventaris_obat \
  -p 5432:5432 \
  -v postgres_data_v2:/var/lib/postgresql/data \
  postgres:16-alpine
```

### 2. Backend
```bash
cd backend
npx prisma migrate dev --name init
npx ts-node prisma/seed.ts
npm run start:dev
```
Berjalan di `http://localhost:3000`. Akun demo: `petugas@example.com` / `password123`.

### 3. Frontend
```bash
cd frontend
npm run dev
```
Berjalan di `http://localhost:5173`.

## Bukti Screenshot

### 1. Bukti JWT Auth Berfungsi
- **Response login berisi `accessToken`** (Tab Network -> klik `login` -> tab Response):
  ![Response Login](docs/login-response.png)

- **Header `Authorization: Bearer ...` pada endpoint privat** (Tab Network -> klik `obat` -> Request Headers):
  ![Header Bearer](docs/bearer-header.png)

- **Response `401` saat akses endpoint privat tanpa token** (uji lewat `curl -i http://localhost:3000/obat`):
  ![Response 401](docs/401-unauthorized.png)

### 2. Bukti Keamanan Dasar
- **Isi tabel `User` di database dengan password ter-hash** (buka `npx prisma studio` atau query `User`):
  ![Database Password Hash](docs/db-password-hash.png)

- **Security header (`helmet`) dan/atau rate limiting (`429`) aktif** (Response Headers di Network / error 429 saat login salah 6 kali):
  ![Security Header dan Rate Limit](docs/security-header-ratelimit.png)

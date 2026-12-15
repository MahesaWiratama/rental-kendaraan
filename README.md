# Tama Rent — Denpasar, Bali

Aplikasi web pemesanan rental **mobil keluarga** dan **motor gede (moge 600cc ke atas)** untuk **Tama Rent** di **Denpasar, Bali**. Dibangun dengan Next.js (App Router), Express, TypeScript, Prisma, dan SQLite.

---

## Fitur Utama

### Pelanggan (Publik)
- **Beranda**: Banner foto garasi armada, form cek ketersediaan berdasarkan rentang tanggal dan jenis unit, unit pilihan, syarat sewa mobil & moge 600cc+, langkah pemesanan, serta kontak garasi di Denpasar.
- **Daftar Kendaraan (`/kendaraan`)**: Katalog mobil dan moge 600cc+ dengan filter jenis (`Mobil` / `Moge 600cc+`), transmisi (`Otomatis` / `Manual`), pencarian kata kunci, dan filter ketersediaan jadwal berdasarkan tanggal ambil & kembali.
- **Detail & Pemesanan (`/kendaraan/[id]`)**: Spesifikasi lengkap unit, daftar jadwal yang sudah terpesan, form pemesanan dengan estimasi biaya, kalkulasi `totalHarga` otomatis di server, penolakan tanggal yang bentrok, serta tombol **Konfirmasi via WhatsApp** setelah pesanan tersimpan.
- **Tampilan Responsif & State Lengkap**: Dioptimalkan untuk tampilan HP terlebih dahulu (mobile-first), dilengkapi tampilan loading, data kosong, dan error beserta tombol coba lagi.

### Admin
- **Autentikasi (`/admin/login`)**: Login menggunakan username & password yang di-hash (`bcryptjs`), sesi JWT disimpan di cookie `httpOnly`, serta pembatasan percobaan login (rate limit).
- **Kelola Kendaraan (`/admin`)**: Tambah, ubah, aktifkan/nonaktifkan, dan hapus unit kendaraan.
- **Kelola Pesanan (`/admin`)**: Lihat daftar pesanan masuk, filter berdasarkan status, serta ubah status pesanan (`menunggu`, `dikonfirmasi`, `selesai`, `batal`).

---

## Teknologi

| Bagian | Teknologi |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons, Plus Jakarta Sans |
| **Backend** | Node.js, Express 5, TypeScript, Zod, JWT (`jsonwebtoken`), `bcryptjs`, `express-rate-limit`, Helmet, CORS |
| **Database** | Prisma ORM + SQLite |

---

## Struktur Proyek

```text
.
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Skema Vehicle, Booking, Admin
│   │   └── seed.ts             # Seed 10 kendaraan (4 keluarga, 2 sport mewah, 4 moge 600cc+) & 1 admin
│   ├── src/
│   │   ├── lib/                # Konfigurasi env & Prisma client
│   │   ├── middleware/         # Auth JWT cookie & error handler terpusat
│   │   ├── routes/             # health, auth, vehicles, bookings
│   │   ├── utils/              # Helper tanggal UTC
│   │   ├── app.ts
│   │   └── server.ts           # Berjalan di port 4000
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/images/          # Foto asli kendaraan & hero Bali
│   ├── src/
│   │   ├── app/                # Halaman Beranda, Katalog, Detail, Admin
│   │   ├── components/         # Navbar, Footer, VehicleCard, StateFeedback
│   │   └── lib/                # API client, formatter, tipe data
│   ├── .env.example
│   └── package.json
├── CREDITS.md                  # Sumber dan lisensi foto Wikimedia Commons
├── .gitignore
└── README.md
```

---

## Cara Menjalankan dari Nol

### 1. Prasyarat
- Node.js versi 20 LTS atau lebih baru
- npm

### 2. Konfigurasi & Jalankan Backend (Port 4000)

```bash
cd backend
npm install
```

Salin file `.env.example` menjadi `.env`, lalu sesuaikan nilainya (terutama `JWT_SECRET` dan `ADMIN_PASSWORD`):

```bash
cp .env.example .env
```

Buat database SQLite, jalankan migrasi/push skema Prisma, dan isi data awal (6 kendaraan + 1 admin):

```bash
npx prisma generate
npx prisma db push
npm run seed
```

Jalankan server backend:

```bash
npm run dev
```

API aktif di `http://localhost:4000` (cek kesehatan di `GET http://localhost:4000/api/health`).

### 3. Konfigurasi & Jalankan Frontend (Port 3000)

Buka terminal baru:

```bash
cd frontend
npm install
```

Salin `.env.example` menjadi `.env.local`:

```bash
cp .env.example .env.local
```

Sesuaikan nomor WhatsApp tujuan konfirmasi pada `NEXT_PUBLIC_WA_NUMBER` di `.env.local` jika diperlukan, lalu jalankan frontend:

```bash
npm run dev
```

Buka `http://localhost:3000` di browser.

---

## Ringkasan Endpoint API

### Publik
- `GET /api/health` — Cek status server dan koneksi database
- `GET /api/vehicles` — Daftar kendaraan (mendukung query `jenis`, `transmisi`, `tersedia`, `q`, `tanggalAmbil`, `tanggalKembali`)
- `GET /api/vehicles/:id` — Detail kendaraan beserta daftar rentang tanggal yang sudah terpesan
- `POST /api/bookings` — Buat pesanan baru (`totalHarga` dihitung server, menolak tanggal bentrok)

### Admin (Wajib Cookie JWT `httpOnly`)
- `POST /api/auth/login` — Login admin (dilindungi rate limit)
- `POST /api/auth/logout` — Hapus cookie sesi
- `GET /api/auth/me` — Info admin yang sedang login
- `POST /api/vehicles` — Tambah kendaraan
- `PUT /api/vehicles/:id` — Ubah data kendaraan
- `DELETE /api/vehicles/:id` — Hapus kendaraan
- `GET /api/bookings` — Lihat semua pesanan (opsional query `status`)
- `PATCH /api/bookings/:id/status` — Ubah status pesanan (`menunggu`, `dikonfirmasi`, `selesai`, `batal`)

---

## Screenshot

Jalankan aplikasi di `http://localhost:3000` dan tambahkan tangkapan layar presentasi di bagian ini sesuai kebutuhan:

- **Beranda** (`/`) — Hero garasi armada, form cari tanggal, unit pilihan, syarat sewa, cara pesan, kontak
- **Daftar Kendaraan** (`/kendaraan`) — Filter jenis mobil/moge 600cc+, transmisi, kata kunci, dan tanggal
- **Detail & Pemesanan** (`/kendaraan/[id]`) — Form pemesanan dan tombol konfirmasi WhatsApp
- **Panel Admin** (`/admin`) — Kelola kendaraan dan kelola status pesanan

---

## Kredit Foto

Lihat [CREDITS.md](./CREDITS.md) untuk daftar lengkap sumber, fotografer, dan lisensi seluruh foto asli yang digunakan.

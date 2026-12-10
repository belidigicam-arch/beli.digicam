# beli·digicam

Platform katalog dan galeri digital terstruktur untuk kolektor dan peminat kamera digital klasik (digicam), dibangun dengan sistem hierarki direktori **Brand > Model > Kelengkapan & Galeri**.

## Fitur Utama

- **Hierarki Katalog Terstruktur**: Navigasi berdasarkan merek (`Brand`), model kamera (`Model`), kelengkapan unit (`Kelengkapan`), dan hasil foto kamera (`Galeri`).
- **Pencarian Cepat**: Pencarian model dan merek kamera secara instan dari navbar.
- **Galeri & Lightbox EXIF**: Grid hasil foto kamera lengkap dengan metadata EXIF (focal length, aperture, shutter speed, ISO).
- **Autentikasi Berbasis Peran**: Login terpadu untuk **Admin** (CRUD Brand, Model, Kelengkapan, dan upload multi-gambar) serta **Pelanggan** (read-only katalog & galeri).
- **Dual-Mode Backend**: Mendukung penuh **Supabase** (PostgreSQL, Auth, Storage, RLS) sekaligus memiliki **Demo Fallback Mode** bawaan yang langsung berjalan tanpa konfigurasi database eksternal.

## Tech Stack

- **Framework**: Next.js 15 App Router (TypeScript)
- **Styling**: Tailwind CSS v4 + Google Fonts (`Urbanist` & `JetBrains Mono`)
- **Backend & Storage**: Supabase (`@supabase/supabase-js`, `@supabase/ssr`)
- **Icons**: Lucide React
- **Deployment**: Vercel

## Menjalankan Secara Lokal

1. Instal dependensi:

```bash
npm install
```

2. (Opsional) Salin `.env.example` menjadi `.env.local` dan isi kredensial Supabase Anda. Jika dikosongkan, aplikasi berjalan otomatis dalam **Demo Mode**.

3. Jalankan server development:

```bash
npm run dev
```

Buka `http://localhost:3000`.

### Kredensial Demo

- **Admin**: `admin@belidigicam.id` (kata sandi apa saja min. 6 karakter pada Demo Mode) -> diarahkan ke `/admin`
- **Pelanggan**: email valid selain admin (kata sandi min. 6 karakter) -> diarahkan ke `/`

## Setup Supabase (Opsional untuk Produksi)

1. Jalankan SQL migration secara berurutan di Supabase SQL Editor:
   - `supabase/migrations/001_schema.sql`
   - `supabase/migrations/002_rls.sql`
   - `supabase/seed.sql`
2. Buat bucket Storage publik bernama `camera-gallery`.
3. Tetapkan `app_metadata.role = "admin"` pada user admin di Supabase Auth.

## Skrip

- `npm run dev` — Menjalankan server development
- `npm run build` — Build produksi
- `npm run start` — Menjalankan server produksi
- `npm run lint` — Menjalankan ESLint (`next lint`)
- `npm run typecheck` — Pemeriksaan tipe TypeScript (`tsc --noEmit`)

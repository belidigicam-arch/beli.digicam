# Panduan Serah Terima, Setup & Operasional — beli·digicam

Dokumen ini berisi panduan lengkap untuk mengonlinekan website **beli·digicam** (Supabase + Vercel), akses admin, cara penggunaan dashboard, dan checklist serah terima.

---

## 1. Ringkasan Teknologi
- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4
- **Database, Auth & Storage (Produksi)**: Supabase (`@supabase/supabase-js`, `@supabase/ssr`)
- **Hosting**: Vercel (`vercel.json` sudah tersedia)

---

## 2. Panduan Mengonlinekan Website (Untuk Pemula)

Website ini membutuhkan **2 layanan gratis** untuk bisa online:
1. **Supabase** → tempat menyimpan data produk, kategori merek, dan foto kamera.
2. **Vercel** → tempat menjalankan website agar bisa diakses lewat internet.

### Bagian A — Menyiapkan Database (Supabase)

#### 1. Buat Akun & Project Baru
1. Buka **https://supabase.com** → klik **Start your project** → login (bisa pakai akun Google atau GitHub).
2. Klik **New project** lalu isi:
   - **Name**: `beli-digicam`
   - **Database Password**: buat password bebas dan catat baik-baik
   - **Region**: pilih **Southeast Asia (Singapore)**
3. Klik **Create new project** dan tunggu ±1–2 menit sampai selesai.

#### 2. Buat Struktur Tabel Database
1. Di menu sebelah kiri Supabase, buka **SQL Editor** → klik **New query**.
2. Buka folder `supabase/migrations/` di repositori ini, lalu copy seluruh isi file di bawah ini **satu per satu secara berurutan**, paste ke **SQL Editor**, dan klik **Run** di setiap file:
   1. `supabase/migrations/001_schema.sql`
   2. `supabase/migrations/002_rls.sql`
   3. `supabase/migrations/003_client_revisions.sql`
   4. `supabase/migrations/004_product_images.sql`
   5. `supabase/migrations/005_featured_model.sql`
3. *(Opsional)* Jika ingin mengisi contoh data katalog awal, copy-paste `supabase/seed.sql` ke **SQL Editor**, lalu klik **Run**.

#### 3. Buat Folder Penyimpanan Foto (Storage Bucket)
1. Di menu kiri Supabase, klik **Storage** → klik **New bucket**.
2. Pada kolom **Name**, ketik persis: `camera-gallery`
3. Aktifkan / centang pilihan **Public bucket**.
4. Klik **Save** / **Create bucket**.

#### 4. Buat Akun Login Admin
1. Di menu kiri Supabase, klik **Authentication** → **Users**.
2. Klik **Add user** → **Create new user**:
   - **Email**: `admin@belidigicam.id` *(atau email admin pilihanmu yang juga ditulis di `ADMIN_EMAILS`)*
   - **Password**: buat password admin yang kuat dan catat baik-baik
   - Centang **Auto Confirm User**
3. Klik **Create user**.

#### 5. Catat 3 Kunci Koneksi Supabase
1. Di menu kiri paling bawah Supabase, klik **Project Settings** (ikon gerigi) → **API** (atau **API Keys**).
2. Copy dan simpan sementara 3 kode ini:
   - **Project URL**
   - **anon public key**
   - **service_role key** *(rahasia — jangan dibagikan ke siapa pun)*

---

### Bagian B — Mengonlinekan Website (Vercel)

#### 1. Hubungkan GitHub ke Vercel
1. Buka **https://vercel.com** → klik **Sign Up / Login** → pilih **Continue with GitHub**.
2. Di dashboard Vercel, klik **Add New...** → **Project**.
3. Cari repositori **`beli.digicam`**, lalu klik **Import**.

#### 2. Isi Environment Variables
Sebelum klik **Deploy**, buka bagian **Environment Variables**, lalu tambahkan 6 baris berikut (*Name* dan *Value*):

```env
NEXT_PUBLIC_SUPABASE_URL=<Project URL dari Supabase>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon public key dari Supabase>
SUPABASE_SERVICE_ROLE_KEY=<service_role key dari Supabase>
BELI_DIGICAM_SESSION_SECRET=<teks acak minimal 32 karakter>
ADMIN_EMAILS=admin@belidigicam.id
ADMIN_PASSWORD=<password admin yang sama seperti di Supabase Auth>
```

> Template daftar variabel juga tersedia di `.env.example`.

#### 3. Deploy & Uji Coba
1. Klik **Deploy** dan tunggu ±1–3 menit sampai muncul **Congratulations!** beserta link website (mis. `https://beli-digicam.vercel.app`).
2. Buka **`<link-website>/login`** lalu login dengan email & password admin yang sudah dibuat.
3. Coba tambah 1 produk atau upload foto di Dashboard Admin (`/admin`), lalu refresh halaman. Jika data tetap tersimpan, website sudah online dan siap digunakan.
4. *(Opsional)* Jika punya domain sendiri (`.com` / `.id`), sambungkan lewat **Project Settings → Domains** di Vercel.

---

## 3. Akses & Kredensial Default (Mode Demo / Lokal)
- **Halaman Login**: `/login`
- **Dashboard Admin**: `/admin`
- **Email Admin Default**: `admin@belidigicam.id`
- **Password Mode Demo Default**: `BdG!9xQ#2026$Silver#7`

> **Catatan**: Password demo di atas hanya fallback ketika Supabase belum dihubungkan. Untuk produksi, selalu isi `ADMIN_PASSWORD`, `BELI_DIGICAM_SESSION_SECRET`, dan buat akun di Supabase Auth.

---

## 4. Menjalankan Secara Lokal (Opsional untuk Developer)
```bash
npm install
npm run dev
```
Untuk build produksi lokal:
```bash
npm run build
npm run start
```

---

## 5. Panduan Operasional Dashboard Admin (`/admin`)
1. **Kelola Brand (`/admin/brands`)**: Tambah, edit, atau hapus kategori merek kamera (Canon, Sony, Fujifilm, dll.).
2. **Kelola Produk / Unit Kamera (`/admin`)**:
   - **Tambah / Edit Unit**: Isi nama model, merek, harga, spesifikasi, deskripsi, dan link postingan Instagram produk.
   - **Upload Foto Produk**: Unggah foto tampilan depan, belakang, atas, bawah, dan kelengkapan/detail lainnya.
   - **Catatan Minus**: Tambahkan deskripsi kekurangan unit beserta foto bagian minusnya jika ada.
   - **Status Sold Out**: Klik tombol/toggle **Sold Out** pada unit yang sudah terjual agar langsung tampil sebagai habis di katalog.
   - **Produk Pilihan (Beranda)**: Pilih **1 unit** sebagai *Produk Pilihan* untuk ditampilkan di halaman utama (memilih unit baru akan menggantikan pilihan sebelumnya).

---

## 6. Informasi Kontak Terpasang
- **WhatsApp**: `085139515167`
- **Instagram**: `@beli.digicam`
- **Email**: `beli.digicam@gmail.com`

---

## 7. Checklist Serah Terima ke Client
- [ ] Link website live + link `/login` sudah diuji dan berfungsi.
- [ ] Akses repository GitHub sudah menjadi milik client.
- [ ] Akses project Supabase & Vercel sudah menggunakan akun client.
- [ ] Seluruh Environment Variables produksi sudah terisi di Vercel.
- [ ] Password admin default sudah diganti dengan password baru milik client.
- [ ] Data & foto demo sudah diganti dengan stok unit kamera asli.

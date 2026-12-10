# Panduan Serah Terima & Operasional — beli·digicam

Dokumen ini berisi panduan setup produksi, akses admin, operasional harian, dan checklist serah terima untuk website **beli·digicam**.

---

## 1. Ringkasan Teknologi
- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4
- **Database, Auth & Storage (Produksi)**: Supabase (`@supabase/supabase-js`, `@supabase/ssr`)
- **Target Deployment**: Vercel (`vercel.json` sudah tersedia) atau platform Node.js lainnya

---

## 2. Akses & Kredensial Admin
- **Halaman Login**: `/login`
- **Dashboard Admin**: `/admin`
- **Email Admin Default**: `admin@belidigicam.id`
- **Password Mode Demo Default**: `BdG!9xQ#2026$Silver#7`

> **Penting untuk Produksi:**
> - Password di atas adalah fallback untuk mode demo/lokal. Saat live produksi, ubah melalui environment variable `ADMIN_PASSWORD` dan daftarkan akun admin di **Supabase Auth** agar autentikasi berjalan penuh di database.
> - Gunakan string acak yang kuat untuk `BELI_DIGICAM_SESSION_SECRET`.

---

## 3. Setup Produksi (Supabase + Vercel)

### A. Setup Supabase
1. Buat project baru di **Supabase**.
2. Jalankan SQL migration secara berurutan di **SQL Editor** Supabase:
   - `supabase/migrations/001_schema.sql`
   - `supabase/migrations/002_rls.sql`
   - `supabase/migrations/003_client_revisions.sql`
   - `supabase/migrations/004_product_images.sql`
   - `supabase/migrations/005_featured_model.sql`
3. *(Opsional)* Jalankan `supabase/seed.sql` jika ingin mengisi data katalog awal.
4. Buat **Storage Bucket** bernama `camera-gallery` dengan akses **Public** (untuk menyimpan foto produk & foto minus yang diunggah dari dashboard admin).
5. Buka **Authentication → Users** dan buat akun admin (`admin@belidigicam.id` atau email yang didaftarkan di `ADMIN_EMAILS`).

### B. Environment Variables (`.env.local` / Vercel)
Salin template dari `.env.example` dan isi nilai berikut di platform hosting (mis. **Vercel → Settings → Environment Variables**):

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
BELI_DIGICAM_SESSION_SECRET=<random-secret-minimal-32-karakter>
ADMIN_EMAILS=admin@belidigicam.id
ADMIN_PASSWORD=<password-admin-kuat>
```

### C. Menjalankan Secara Lokal (Opsional)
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

## 4. Panduan Operasional Dashboard Admin (`/admin`)
1. **Kelola Brand (`/admin/brands`)**: Tambah, edit, atau hapus kategori merek kamera (Canon, Sony, Fujifilm, dll.).
2. **Kelola Produk / Unit Kamera (`/admin`)**:
   - **Tambah / Edit Unit**: Isi nama model, merek, harga, spesifikasi, deskripsi, dan link postingan Instagram produk.
   - **Upload Foto Produk**: Unggah foto tampilan depan, belakang, atas, bawah, dan kelengkapan/detail lainnya.
   - **Catatan Minus**: Tambahkan deskripsi kekurangan unit beserta foto bagian minusnya jika ada.
   - **Status Sold Out**: Klik tombol/toggle **Sold Out** pada unit yang sudah terjual agar langsung tampil sebagai habis di katalog.
   - **Produk Pilihan (Beranda)**: Pilih **1 unit** sebagai *Produk Pilihan* untuk ditampilkan di halaman utama (memilih unit baru akan menggantikan pilihan sebelumnya).

---

## 5. Informasi Kontak Terpasang
- **WhatsApp**: `085139515167`
- **Instagram**: `@beli.digicam`
- **Email**: `beli.digicam@gmail.com`

---

## 6. Checklist Serah Terima ke Client
- [ ] Link website live + link `/login` sudah diuji dan berfungsi.
- [ ] Akses repository GitHub sudah ditransfer / dibagikan ke akun client.
- [ ] Akses project Supabase & Vercel sudah menggunakan akun client.
- [ ] Seluruh Environment Variables produksi sudah terisi di Vercel.
- [ ] Password admin default sudah diganti dengan password baru milik client.
- [ ] Data & foto demo sudah diganti dengan stok unit kamera asli.

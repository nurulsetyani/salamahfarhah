# Safar Tour — Sistem Manajemen Umrah

Sistem internal untuk **Salamah Farhah Tour** guna mengelola jamaah, paket umrah, dokumen, dan pembayaran.

Alur kerja utama:

```
Tambah Jamaah → Pilih Paket Umroh → Upload Dokumen → Catat Pembayaran → Siap Berangkat
```

## Tech Stack

- **Frontend**: Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui · Lucide Icons · Framer Motion
- **Backend**: Supabase (Auth, PostgreSQL, Storage, Row Level Security)

## Menjalankan Secara Lokal

### 1. Install dependency

```bash
npm install
```

### 2. Siapkan project Supabase

1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor**, jalankan seluruh isi [`supabase/schema.sql`](supabase/schema.sql). Ini akan membuat:
   - Semua tabel (`profiles`, `jamaah`, `packages`, `registrations`, `documents`, `payments`)
   - Row Level Security (hanya user yang login/`authenticated` dapat mengakses data)
   - Bucket Storage privat `jamaah-documents` untuk file dokumen jamaah
   - Trigger otomatis yang membuat baris `profiles` setiap kali ada user baru mendaftar

### 3. Salin kredensial ke `.env.local`

```bash
cp .env.local.example .env.local
```

Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` dari **Project Settings → API** di dashboard Supabase.

> Selama `.env.local` masih berisi nilai contoh, aplikasi akan tetap bisa dijalankan untuk keperluan pengembangan tampilan (proteksi login otomatis dilewati, dan semua data akan tampil kosong). Begitu kredensial asli diisi, proteksi login dan seluruh data aktif sepenuhnya.

### 4. Buat akun staf/admin pertama

Karena ini sistem internal, pendaftaran akun dilakukan lewat Supabase, bukan lewat halaman publik:

1. Di dashboard Supabase, buka **Authentication → Users → Add user**, buat user dengan email & password.
2. Baris di tabel `profiles` akan otomatis terbuat (lewat trigger) dengan role default `staff`.
3. Untuk menjadikannya `admin`, jalankan di SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where email = 'email-staf@contoh.com';
   ```

### 5. Jalankan aplikasi

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) — otomatis diarahkan ke halaman login, lalu ke `/dashboard`.

## Struktur Proyek

```
app/
  login/              Halaman masuk (publik)
  (app)/              Rute yang butuh login, dibungkus sidebar + topbar
    dashboard/
    jamaah/            List, tambah, detail (tab: overview/data/dokumen/pendaftaran/pembayaran), edit
    paket/             List, tambah, detail (daftar registran), edit
    pendaftaran/       List global semua pendaftaran
    pengaturan/        Profil & ubah kata sandi
components/
  ui/                  Komponen shadcn/ui
  layout/              Sidebar, topbar, mobile drawer
  dashboard/, jamaah/, packages/, registrations/, payments/, settings/, shared/
lib/
  actions/             Server Actions (mutasi data)
  queries/             Query read-only ke Supabase
  supabase/            Klien Supabase (browser/server/middleware)
  validations/         Skema Zod untuk form
supabase/
  schema.sql           Skema database lengkap + RLS + storage policy
```

## Catatan

- Role dibatasi dua: `admin` dan `staff` — keduanya saat ini memiliki akses penuh ke seluruh modul (sesuai keputusan MVP di spesifikasi produk).
- Dokumen wajib: KTP, Paspor, Kartu Keluarga, Pas Foto. Format yang didukung: JPG, JPEG, PNG, PDF (maks. 10MB).
- Fitur di luar cakupan MVP ini (sengaja belum dibangun): integrasi Siskopatuh, manajemen visa/rooming list/manifest/bus/hotel/penerbangan, payment gateway, aplikasi mobile jamaah, multi-cabang, dan analitik lanjutan.

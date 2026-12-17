-- =====================================================================
-- PERINGATAN: skema lama (MVP). TIDAK sesuai dengan database Supabase
-- "salamahfarhah" yang dipakai aplikasi sekarang. Jangan dijalankan ke
-- project tersebut. Lihat README bagian "Database Supabase".
-- =====================================================================
-- =====================================================================
-- SAFAR TOUR — Umrah Management System
-- Database schema for Supabase (PostgreSQL)
-- Run this once against a fresh Supabase project (SQL Editor > New query)
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- ENUM TYPES
-- ---------------------------------------------------------------------

create type public.user_role as enum ('admin', 'staff');
create type public.gender_type as enum ('L', 'P');
create type public.package_status as enum ('draft', 'open', 'full', 'closed');
create type public.registration_status as enum (
  'terdaftar', 'dokumen', 'pembayaran', 'siap_berangkat', 'selesai', 'batal'
);
create type public.document_type as enum ('ktp', 'passport', 'kk', 'photo', 'lainnya');
create type public.document_status as enum ('belum_upload', 'menunggu_verifikasi', 'lengkap');
create type public.payment_method as enum ('cash', 'transfer', 'lainnya');

-- ---------------------------------------------------------------------
-- PROFILES  (staff / admin accounts, mirrors auth.users)
-- ---------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role public.user_role not null default 'staff',
  created_at timestamptz not null default now()
);

-- Auto-create a profile row whenever a new auth user signs up
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email),
    new.email,
    coalesce((new.raw_user_meta_data ->> 'role')::public.user_role, 'staff')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------
-- JAMAAH
-- ---------------------------------------------------------------------

create table public.jamaah (
  id uuid primary key default gen_random_uuid(),

  -- Personal information
  full_name text not null,
  gender public.gender_type not null,
  date_of_birth date not null,
  place_of_birth text not null,
  nik text not null unique,
  phone text not null,
  email text,
  address text not null,
  photo_url text,

  -- Passport information
  passport_number text not null unique,
  passport_issue_date date,
  passport_expiry_date date,
  passport_issuing_location text,

  -- Emergency contact
  emergency_contact_name text not null,
  emergency_contact_relationship text not null,
  emergency_contact_phone text not null,

  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index jamaah_full_name_idx on public.jamaah using gin (to_tsvector('simple', full_name));
create index jamaah_passport_idx on public.jamaah (passport_number);
create index jamaah_phone_idx on public.jamaah (phone);

-- ---------------------------------------------------------------------
-- PACKAGES (Paket Umroh)
-- ---------------------------------------------------------------------

create table public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  departure_date date not null,
  return_date date not null,
  duration integer not null, -- days, derived on the client but stored for convenience
  price numeric(14, 2) not null check (price >= 0),
  quota integer not null check (quota > 0),
  status public.package_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index packages_departure_date_idx on public.packages (departure_date);
create index packages_status_idx on public.packages (status);

-- ---------------------------------------------------------------------
-- REGISTRATIONS (Pendaftaran) — links jamaah <-> packages
-- ---------------------------------------------------------------------

create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  jamaah_id uuid not null references public.jamaah (id) on delete cascade,
  package_id uuid not null references public.packages (id) on delete restrict,
  status public.registration_status not null default 'terdaftar',
  registered_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique (jamaah_id, package_id)
);

create index registrations_jamaah_idx on public.registrations (jamaah_id);
create index registrations_package_idx on public.registrations (package_id);
create index registrations_status_idx on public.registrations (status);

-- ---------------------------------------------------------------------
-- DOCUMENTS
-- ---------------------------------------------------------------------

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  jamaah_id uuid not null references public.jamaah (id) on delete cascade,
  document_type public.document_type not null,
  file_path text,
  status public.document_status not null default 'belum_upload',
  notes text,
  uploaded_at timestamptz,
  created_at timestamptz not null default now()
);

create index documents_jamaah_idx on public.documents (jamaah_id);

-- ---------------------------------------------------------------------
-- PAYMENTS
-- ---------------------------------------------------------------------

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.registrations (id) on delete cascade,
  amount numeric(14, 2) not null check (amount > 0),
  payment_date date not null default current_date,
  payment_method public.payment_method not null default 'transfer',
  notes text,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

create index payments_registration_idx on public.payments (registration_id);

-- ---------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------

create function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger jamaah_set_updated_at before update on public.jamaah
  for each row execute procedure public.set_updated_at();
create trigger packages_set_updated_at before update on public.packages
  for each row execute procedure public.set_updated_at();
create trigger registrations_set_updated_at before update on public.registrations
  for each row execute procedure public.set_updated_at();

-- ---------------------------------------------------------------------
-- ROW LEVEL SECURITY
-- All authenticated staff/admin can read & write. Anonymous access denied.
-- ---------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.jamaah enable row level security;
alter table public.packages enable row level security;
alter table public.registrations enable row level security;
alter table public.documents enable row level security;
alter table public.payments enable row level security;

-- profiles: a user can read all profiles (staff directory) but only update their own
create policy "profiles_select_authenticated" on public.profiles
  for select to authenticated using (true);
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (auth.uid() = id);

-- jamaah / packages / registrations / documents / payments:
-- any authenticated staff/admin can fully manage (simple MVP permission model)
create policy "jamaah_all_authenticated" on public.jamaah
  for all to authenticated using (true) with check (true);

create policy "packages_all_authenticated" on public.packages
  for all to authenticated using (true) with check (true);

create policy "registrations_all_authenticated" on public.registrations
  for all to authenticated using (true) with check (true);

create policy "documents_all_authenticated" on public.documents
  for all to authenticated using (true) with check (true);

create policy "payments_all_authenticated" on public.payments
  for all to authenticated using (true) with check (true);

-- ---------------------------------------------------------------------
-- STORAGE — bucket for jamaah documents & photos
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('jamaah-documents', 'jamaah-documents', false)
on conflict (id) do nothing;

create policy "jamaah_documents_authenticated_read" on storage.objects
  for select to authenticated using (bucket_id = 'jamaah-documents');
create policy "jamaah_documents_authenticated_write" on storage.objects
  for insert to authenticated with check (bucket_id = 'jamaah-documents');
create policy "jamaah_documents_authenticated_update" on storage.objects
  for update to authenticated using (bucket_id = 'jamaah-documents');
create policy "jamaah_documents_authenticated_delete" on storage.objects
  for delete to authenticated using (bucket_id = 'jamaah-documents');

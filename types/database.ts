// Tipe data inti Safar Tour — selaras dengan supabase/schema.sql
// Diperbarui manual (bukan hasil `supabase gen types`) agar tetap ringkas untuk MVP.

export type UserRole = "admin" | "staff";
export type Gender = "L" | "P";
export type PackageStatus = "draft" | "open" | "full" | "closed";
export type RegistrationStatus =
  | "terdaftar"
  | "dokumen"
  | "pembayaran"
  | "siap_berangkat"
  | "selesai"
  | "batal";
export type DocumentType = "ktp" | "passport" | "kk" | "photo" | "lainnya";
export type DocumentStatus = "belum_upload" | "menunggu_verifikasi" | "lengkap";
export type PaymentMethod = "cash" | "transfer" | "lainnya";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface Jamaah {
  id: string;
  full_name: string;
  gender: Gender;
  date_of_birth: string;
  place_of_birth: string;
  nik: string;
  phone: string;
  email: string | null;
  address: string;
  photo_url: string | null;
  passport_number: string;
  passport_issue_date: string | null;
  passport_expiry_date: string | null;
  passport_issuing_location: string | null;
  emergency_contact_name: string;
  emergency_contact_relationship: string;
  emergency_contact_phone: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Package {
  id: string;
  name: string;
  code: string;
  departure_date: string;
  return_date: string;
  duration: number;
  price: number;
  quota: number;
  status: PackageStatus;
  created_at: string;
  updated_at: string;
}

export interface Registration {
  id: string;
  jamaah_id: string;
  package_id: string;
  status: RegistrationStatus;
  registered_at: string;
  created_at: string;
  updated_at: string;
}

export interface Document {
  id: string;
  jamaah_id: string;
  document_type: DocumentType;
  file_path: string | null;
  status: DocumentStatus;
  notes: string | null;
  uploaded_at: string | null;
  created_at: string;
}

export interface Payment {
  id: string;
  registration_id: string;
  amount: number;
  payment_date: string;
  payment_method: PaymentMethod;
  notes: string | null;
  created_by: string | null;
  created_at: string;
}

// ---- Tipe gabungan (join) yang sering dipakai di UI ----

export interface RegistrationWithPackage extends Registration {
  package: Package;
}

export interface RegistrationWithJamaah extends Registration {
  jamaah: Jamaah;
}

export interface JamaahWithRelations extends Jamaah {
  registrations: RegistrationWithPackage[];
  documents: Document[];
}

export interface RegistrationDetail extends Registration {
  package: Package;
  jamaah: Jamaah;
  payments: Payment[];
}

// Status turunan yang dihitung di client (bukan kolom database)
export type OverallStatus = "aktif" | "siap_berangkat" | "selesai" | "batal";
export type PaymentStatus = "belum_bayar" | "dp" | "sebagian" | "lunas";

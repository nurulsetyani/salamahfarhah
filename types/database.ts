// Tipe data inti Safar Tour — selaras dengan database Supabase "salamahfarhah".
// Diperbarui manual (bukan hasil `supabase gen types`) dan hanya memuat kolom yang dipakai aplikasi.
//
// Model data: setiap jamaah terikat langsung ke satu paket (jamaah.package_id), sehingga
// "pendaftaran" = baris jamaah itu sendiri beserta registration_status-nya.

export type UserRole = "super_admin" | "admin" | "finance" | "tour_leader" | "package_manager";
export type Gender = "male" | "female";
export type PackageStatus = "draft" | "open" | "closed" | "completed";
export type RegistrationStatus =
  | "draft"
  | "registered"
  | "documents_incomplete"
  | "ready"
  | "departed"
  | "completed"
  | "cancelled";
export type DocumentType = "ktp" | "passport" | "photo" | "marriage_certificate" | "other";
export type DocumentStatus = "missing" | "uploaded" | "verified" | "rejected";
export type PaymentMethod = "cash" | "bank_transfer" | "other";
export type PaymentRecordStatus = "pending" | "verified" | "rejected";
/** Status pelunasan jamaah — dihitung otomatis oleh trigger database dari pembayaran terverifikasi. */
export type PaymentStatus = "unpaid" | "partial" | "paid";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  created_at: string;
}

export interface Jamaah {
  id: string;
  package_id: string;
  full_name: string;
  gender: Gender;
  birth_date: string | null;
  birth_place: string | null;
  nik: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  passport_number: string | null;
  passport_issued_date: string | null;
  passport_expiry: string | null;
  passport_issued_city: string | null;
  emergency_contact_name: string | null;
  emergency_contact_relation: string | null;
  emergency_contact_phone: string | null;
  registration_status: RegistrationStatus;
  payment_status: PaymentStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Package {
  id: string;
  name: string;
  code: string;
  description: string | null;
  departure_date: string | null;
  return_date: string | null;
  duration_days: number | null;
  duration_nights: number | null;
  price: number;
  quota: number;
  status: PackageStatus;
  created_at: string;
  updated_at: string;
}

export interface JamaahDocument {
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
  jamaah_id: string;
  package_id: string;
  amount: number;
  payment_date: string;
  payment_method: PaymentMethod;
  reference_number: string | null;
  status: PaymentRecordStatus;
  notes: string | null;
  created_by: string | null;
  created_at: string;
}

// Status turunan yang dihitung di aplikasi (bukan kolom database)
export type OverallStatus = "aktif" | "siap_berangkat" | "berangkat" | "selesai" | "batal";

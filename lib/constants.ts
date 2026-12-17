import type {
  DocumentStatus,
  DocumentType,
  Gender,
  OverallStatus,
  PackageStatus,
  PaymentMethod,
  PaymentRecordStatus,
  PaymentStatus,
  RegistrationStatus,
  UserRole,
} from "@/types/database";

export const APP_NAME = "Safar Tour";
export const COMPANY_NAME = "Salamah Farhah Tour";
export const DOCUMENT_BUCKET = "jamaah-documents";

/** Urutan tahapan pendaftaran jamaah (tanpa "cancelled", yang ditangani terpisah). */
export const REGISTRATION_STATUS_FLOW: RegistrationStatus[] = [
  "draft",
  "registered",
  "documents_incomplete",
  "ready",
  "departed",
  "completed",
];

export const REGISTRATION_STATUS_LABEL: Record<RegistrationStatus, string> = {
  draft: "Draft",
  registered: "Terdaftar",
  documents_incomplete: "Dokumen Kurang",
  ready: "Siap Berangkat",
  departed: "Berangkat",
  completed: "Selesai",
  cancelled: "Batal",
};

/** Status pendaftaran yang dihitung sebagai jamaah "aktif" (belum selesai/batal). */
export const ACTIVE_REGISTRATION_STATUSES: RegistrationStatus[] = [
  "draft",
  "registered",
  "documents_incomplete",
  "ready",
  "departed",
];

export const PACKAGE_STATUS_LABEL: Record<PackageStatus, string> = {
  draft: "Draft",
  open: "Dibuka",
  closed: "Ditutup",
  completed: "Selesai",
};

export const GENDER_LABEL: Record<Gender, string> = {
  male: "Laki-laki",
  female: "Perempuan",
};

export const DOCUMENT_TYPE_LABEL: Record<DocumentType, string> = {
  ktp: "KTP",
  passport: "Paspor",
  photo: "Pas Foto",
  marriage_certificate: "Buku Nikah",
  other: "Dokumen Lainnya",
};

/** Dokumen wajib — menentukan status "Dokumen Lengkap". */
export const REQUIRED_DOCUMENT_TYPES: DocumentType[] = ["ktp", "passport", "photo"];
/** Dokumen yang ditampilkan di tab Dokumen (wajib + opsional). */
export const DISPLAYED_DOCUMENT_TYPES: DocumentType[] = [
  "ktp",
  "passport",
  "photo",
  "marriage_certificate",
  "other",
];

export const DOCUMENT_STATUS_LABEL: Record<DocumentStatus, string> = {
  missing: "Belum Upload",
  uploaded: "Menunggu Verifikasi",
  verified: "Lengkap",
  rejected: "Ditolak",
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  cash: "Tunai",
  bank_transfer: "Transfer Bank",
  other: "Lainnya",
};

export const PAYMENT_RECORD_STATUS_LABEL: Record<PaymentRecordStatus, string> = {
  pending: "Menunggu Verifikasi",
  verified: "Terverifikasi",
  rejected: "Ditolak",
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  unpaid: "Belum Bayar",
  partial: "Sebagian",
  paid: "Lunas",
};

export const OVERALL_STATUS_LABEL: Record<OverallStatus, string> = {
  aktif: "Aktif",
  siap_berangkat: "Siap Berangkat",
  berangkat: "Berangkat",
  selesai: "Selesai",
  batal: "Batal",
};

/** Status pendaftaran di database yang masuk ke tiap kelompok status ringkas. */
export const OVERALL_STATUS_MEMBERS: Record<OverallStatus, RegistrationStatus[]> = {
  aktif: ["draft", "registered", "documents_incomplete"],
  siap_berangkat: ["ready"],
  berangkat: ["departed"],
  selesai: ["completed"],
  batal: ["cancelled"],
};

export const USER_ROLE_LABEL: Record<UserRole, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  finance: "Keuangan",
  tour_leader: "Tour Leader",
  package_manager: "Manajer Paket",
};

export function getUserRoleLabel(role: string): string {
  return USER_ROLE_LABEL[role as UserRole] ?? role;
}

export function getOverallStatus(registrationStatus: RegistrationStatus): OverallStatus {
  for (const [overall, members] of Object.entries(OVERALL_STATUS_MEMBERS)) {
    if (members.includes(registrationStatus)) return overall as OverallStatus;
  }
  return "aktif";
}

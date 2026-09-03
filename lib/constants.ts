import type {
  DocumentStatus,
  DocumentType,
  OverallStatus,
  PackageStatus,
  PaymentMethod,
  PaymentStatus,
  RegistrationStatus,
} from "@/types/database";

export const APP_NAME = "Safar Tour";
export const COMPANY_NAME = "Salamah Farhah Tour";
export const DOCUMENT_BUCKET = "jamaah-documents";

export const REGISTRATION_STATUS_FLOW: RegistrationStatus[] = [
  "terdaftar",
  "dokumen",
  "pembayaran",
  "siap_berangkat",
  "selesai",
];

export const REGISTRATION_STATUS_LABEL: Record<RegistrationStatus, string> = {
  terdaftar: "Terdaftar",
  dokumen: "Dokumen",
  pembayaran: "Pembayaran",
  siap_berangkat: "Siap Berangkat",
  selesai: "Selesai",
  batal: "Batal",
};

export const PACKAGE_STATUS_LABEL: Record<PackageStatus, string> = {
  draft: "Draft",
  open: "Dibuka",
  full: "Penuh",
  closed: "Ditutup",
};

export const DOCUMENT_TYPE_LABEL: Record<DocumentType, string> = {
  ktp: "KTP",
  passport: "Paspor",
  kk: "Kartu Keluarga",
  photo: "Pas Foto",
  lainnya: "Dokumen Lainnya",
};

export const REQUIRED_DOCUMENT_TYPES: DocumentType[] = ["ktp", "passport", "kk", "photo"];

export const DOCUMENT_STATUS_LABEL: Record<DocumentStatus, string> = {
  belum_upload: "Belum Upload",
  menunggu_verifikasi: "Menunggu Verifikasi",
  lengkap: "Lengkap",
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  cash: "Tunai",
  transfer: "Transfer Bank",
  lainnya: "Lainnya",
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  belum_bayar: "Belum Bayar",
  dp: "DP",
  sebagian: "Sebagian",
  lunas: "Lunas",
};

export const OVERALL_STATUS_LABEL: Record<OverallStatus, string> = {
  aktif: "Aktif",
  siap_berangkat: "Siap Berangkat",
  selesai: "Selesai",
  batal: "Batal",
};

export function getPaymentStatus(totalPaid: number, price: number): PaymentStatus {
  if (totalPaid <= 0) return "belum_bayar";
  if (totalPaid >= price) return "lunas";
  if (totalPaid < price * 0.3) return "dp";
  return "sebagian";
}

export function getOverallStatus(registrationStatus: RegistrationStatus | null): OverallStatus {
  if (!registrationStatus) return "aktif";
  if (registrationStatus === "batal") return "batal";
  if (registrationStatus === "selesai") return "selesai";
  if (registrationStatus === "siap_berangkat") return "siap_berangkat";
  return "aktif";
}

import { z } from "zod";

const requiredText = (label: string, min = 2) =>
  z.string().trim().min(min, `${label} wajib diisi`);

export const jamaahSchema = z.object({
  // Data Pribadi
  full_name: requiredText("Nama lengkap", 3),
  gender: z.enum(["L", "P"], { message: "Pilih jenis kelamin" }),
  date_of_birth: requiredText("Tanggal lahir"),
  place_of_birth: requiredText("Tempat lahir"),
  nik: z
    .string()
    .trim()
    .regex(/^\d{16}$/, "NIK harus 16 digit angka"),
  phone: z
    .string()
    .trim()
    .regex(/^(\+62|62|0)8[1-9][0-9]{6,10}$/, "Nomor HP tidak valid"),
  email: z.union([z.literal(""), z.string().trim().email("Format email tidak valid")]).optional(),
  address: requiredText("Alamat", 5),

  // Data Paspor
  passport_number: requiredText("Nomor paspor", 6),
  passport_issue_date: z.string().optional().or(z.literal("")),
  passport_expiry_date: z.string().optional().or(z.literal("")),
  passport_issuing_location: z.string().optional().or(z.literal("")),

  // Kontak Darurat
  emergency_contact_name: requiredText("Nama kontak darurat", 3),
  emergency_contact_relationship: requiredText("Hubungan kontak darurat", 2),
  emergency_contact_phone: z
    .string()
    .trim()
    .regex(/^(\+62|62|0)8[1-9][0-9]{6,10}$/, "Nomor HP tidak valid"),
});

export type JamaahFormValues = z.infer<typeof jamaahSchema>;

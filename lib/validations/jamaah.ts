import { z } from "zod";

const requiredText = (label: string, min = 2) =>
  z.string().trim().min(min, `${label} wajib diisi`);

/** Teks opsional: boleh kosong, tapi bila diisi harus lolos validasi `schema`. */
const optional = (schema: z.ZodString) => z.union([z.literal(""), schema]).optional();

const phoneRegex = /^(\+62|62|0)8[1-9][0-9]{6,10}$/;

// Kolom yang wajib di sini mengikuti database: hanya nama, jenis kelamin, dan paket
// yang NOT NULL. Kolom lain boleh dilengkapi belakangan, tapi formatnya tetap dicek.
export const jamaahSchema = z.object({
  // Paket
  package_id: z.string().uuid("Pilih paket umrah"),

  // Data Pribadi
  full_name: requiredText("Nama lengkap", 3),
  gender: z.enum(["male", "female"], { message: "Pilih jenis kelamin" }),
  birth_date: z.string().optional(),
  birth_place: z.string().optional(),
  nik: optional(z.string().trim().regex(/^\d{16}$/, "NIK harus 16 digit angka")),
  phone: optional(z.string().trim().regex(phoneRegex, "Nomor HP tidak valid")),
  email: optional(z.string().trim().email("Format email tidak valid")),
  address: z.string().optional(),

  // Data Paspor
  passport_number: optional(z.string().trim().min(6, "Nomor paspor minimal 6 karakter")),
  passport_issued_date: z.string().optional(),
  passport_expiry: z.string().optional(),
  passport_issued_city: z.string().optional(),

  // Kontak Darurat
  emergency_contact_name: z.string().optional(),
  emergency_contact_relation: z.string().optional(),
  emergency_contact_phone: optional(z.string().trim().regex(phoneRegex, "Nomor HP tidak valid")),
});

export type JamaahFormValues = z.infer<typeof jamaahSchema>;

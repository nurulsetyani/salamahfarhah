import { z } from "zod";

export const packageSchema = z
  .object({
    name: z.string().trim().min(3, "Nama paket wajib diisi"),
    code: z
      .string()
      .trim()
      .min(2, "Kode paket wajib diisi")
      .regex(/^[A-Za-z0-9-]+$/, "Kode hanya boleh huruf, angka, dan tanda -"),
    departure_date: z.string().min(1, "Tanggal keberangkatan wajib diisi"),
    return_date: z.string().min(1, "Tanggal kepulangan wajib diisi"),
    price: z.coerce.number().positive("Harga harus lebih dari 0"),
    quota: z.coerce.number().int().positive("Kuota harus lebih dari 0"),
    status: z.enum(["draft", "open", "closed", "completed"]),
  })
  .refine((data) => new Date(data.return_date) > new Date(data.departure_date), {
    message: "Tanggal kepulangan harus setelah tanggal keberangkatan",
    path: ["return_date"],
  });

export type PackageFormValues = z.infer<typeof packageSchema>;

export const paymentSchema = z.object({
  payment_date: z.string().min(1, "Tanggal pembayaran wajib diisi"),
  amount: z.coerce.number().positive("Jumlah pembayaran harus lebih dari 0"),
  payment_method: z.enum(["cash", "bank_transfer", "other"]),
  reference_number: z.string().optional(),
  notes: z.string().optional(),
});

export type PaymentFormValues = z.infer<typeof paymentSchema>;

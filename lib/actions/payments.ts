"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/actions/jamaah";
import { describeDbError } from "@/lib/db-errors";
import { paymentSchema, type PaymentFormValues } from "@/lib/validations/package";
import type { PaymentRecordStatus } from "@/types/database";

// Status pelunasan jamaah (jamaah.payment_status) dihitung ulang otomatis oleh trigger
// database setiap kali pembayaran berubah, dari pembayaran berstatus "verified" saja.

function revalidatePayment(jamaahId: string) {
  revalidatePath(`/jamaah/${jamaahId}`);
  revalidatePath("/jamaah");
  revalidatePath("/dashboard");
}

export async function addPayment(
  jamaahId: string,
  packageId: string,
  values: PaymentFormValues,
): Promise<ActionResult> {
  const parsed = paymentSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, message: "Data pembayaran belum valid." };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from("payments").insert({
      jamaah_id: jamaahId,
      package_id: packageId,
      amount: parsed.data.amount,
      payment_date: parsed.data.payment_date,
      payment_method: parsed.data.payment_method,
      reference_number: parsed.data.reference_number?.trim() || null,
      notes: parsed.data.notes?.trim() || null,
      status: "pending",
      created_by: user?.id ?? null,
    });

    if (error) return { success: false, message: describeDbError(error) };

    revalidatePayment(jamaahId);
    return { success: true };
  } catch {
    return { success: false, message: "Gagal mencatat pembayaran." };
  }
}

export async function setPaymentStatus(
  paymentId: string,
  jamaahId: string,
  status: PaymentRecordStatus,
): Promise<ActionResult> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("payments")
      .update({ status })
      .eq("id", paymentId)
      .select("id");
    if (error) return { success: false, message: describeDbError(error) };
    if (!data || data.length === 0) {
      return { success: false, message: "Akun Anda tidak memiliki izin untuk perubahan ini." };
    }

    revalidatePayment(jamaahId);
    return { success: true };
  } catch {
    return { success: false, message: "Gagal memperbarui status pembayaran." };
  }
}

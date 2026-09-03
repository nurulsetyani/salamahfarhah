"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/actions/jamaah";
import { paymentSchema, type PaymentFormValues } from "@/lib/validations/package";

export async function addPayment(
  registrationId: string,
  jamaahId: string,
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
      registration_id: registrationId,
      amount: parsed.data.amount,
      payment_date: parsed.data.payment_date,
      payment_method: parsed.data.payment_method,
      notes: parsed.data.notes || null,
      created_by: user?.id ?? null,
    });

    if (error) return { success: false, message: error.message };

    revalidatePath(`/jamaah/${jamaahId}`);
    revalidatePath("/dashboard");
    return { success: true };
  } catch {
    return { success: false, message: "Gagal mencatat pembayaran." };
  }
}

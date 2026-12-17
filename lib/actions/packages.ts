"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/actions/jamaah";
import { describeDbError } from "@/lib/db-errors";
import { packageSchema, type PackageFormValues } from "@/lib/validations/package";

function computeDuration(departure: string, ret: string) {
  const ms = new Date(ret).getTime() - new Date(departure).getTime();
  const days = Math.max(1, Math.round(ms / (1000 * 60 * 60 * 24)) + 1);
  return { duration_days: days, duration_nights: Math.max(0, days - 1) };
}

export async function createPackage(values: PackageFormValues): Promise<ActionResult> {
  const parsed = packageSchema.safeParse(values);
  if (!parsed.success) return { success: false, message: "Data paket belum valid." };

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("packages")
      .insert({
        name: parsed.data.name.trim(),
        code: parsed.data.code.trim().toUpperCase(),
        departure_date: parsed.data.departure_date,
        return_date: parsed.data.return_date,
        ...computeDuration(parsed.data.departure_date, parsed.data.return_date),
        price: parsed.data.price,
        quota: parsed.data.quota,
        status: parsed.data.status,
      })
      .select("id")
      .single();

    if (error) {
      if (error.code === "23505") return { success: false, message: "Kode paket sudah digunakan." };
      return { success: false, message: describeDbError(error) };
    }

    revalidatePath("/paket");
    revalidatePath("/dashboard");
    return { success: true, id: data.id };
  } catch {
    return { success: false, message: "Gagal menyimpan paket." };
  }
}

export async function updatePackage(id: string, values: PackageFormValues): Promise<ActionResult> {
  const parsed = packageSchema.safeParse(values);
  if (!parsed.success) return { success: false, message: "Data paket belum valid." };

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("packages")
      .update({
        name: parsed.data.name.trim(),
        code: parsed.data.code.trim().toUpperCase(),
        departure_date: parsed.data.departure_date,
        return_date: parsed.data.return_date,
        ...computeDuration(parsed.data.departure_date, parsed.data.return_date),
        price: parsed.data.price,
        quota: parsed.data.quota,
        status: parsed.data.status,
      })
      .eq("id", id);

    if (error) {
      if (error.code === "23505") return { success: false, message: "Kode paket sudah digunakan." };
      return { success: false, message: describeDbError(error) };
    }

    revalidatePath("/paket");
    revalidatePath(`/paket/${id}`);
    revalidatePath("/dashboard");
    return { success: true, id };
  } catch {
    return { success: false, message: "Gagal menyimpan paket." };
  }
}

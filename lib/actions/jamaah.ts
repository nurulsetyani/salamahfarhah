"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { jamaahSchema, type JamaahFormValues } from "@/lib/validations/jamaah";
import { describeDbError } from "@/lib/db-errors";

export interface ActionResult {
  success: boolean;
  message?: string;
  id?: string;
}

/** String kosong dari form disimpan sebagai NULL (kolom opsional di database). */
function orNull(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function cleanValues(values: JamaahFormValues) {
  return {
    package_id: values.package_id,
    full_name: values.full_name.trim(),
    gender: values.gender,
    birth_date: orNull(values.birth_date),
    birth_place: orNull(values.birth_place),
    nik: orNull(values.nik),
    phone: orNull(values.phone),
    email: orNull(values.email),
    address: orNull(values.address),
    passport_number: orNull(values.passport_number),
    passport_issued_date: orNull(values.passport_issued_date),
    passport_expiry: orNull(values.passport_expiry),
    passport_issued_city: orNull(values.passport_issued_city),
    emergency_contact_name: orNull(values.emergency_contact_name),
    emergency_contact_relation: orNull(values.emergency_contact_relation),
    emergency_contact_phone: orNull(values.emergency_contact_phone),
  };
}

export async function createJamaah(values: JamaahFormValues): Promise<ActionResult> {
  const parsed = jamaahSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, message: "Data belum valid. Periksa kembali form." };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("jamaah")
      .insert({ ...cleanValues(parsed.data), registration_status: "registered" })
      .select("id")
      .single();

    if (error) {
      return { success: false, message: describeDbError(error) };
    }

    revalidatePath("/jamaah");
    revalidatePath("/pendaftaran");
    revalidatePath("/paket", "layout");
    revalidatePath("/dashboard");
    return { success: true, id: data.id };
  } catch {
    return {
      success: false,
      message: "Tidak dapat terhubung ke server. Pastikan kredensial Supabase sudah dikonfigurasi.",
    };
  }
}

export async function updateJamaah(id: string, values: JamaahFormValues): Promise<ActionResult> {
  const parsed = jamaahSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, message: "Data belum valid. Periksa kembali form." };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("jamaah").update(cleanValues(parsed.data)).eq("id", id);

    if (error) {
      return { success: false, message: describeDbError(error) };
    }

    revalidatePath("/jamaah");
    revalidatePath(`/jamaah/${id}`);
    revalidatePath("/pendaftaran");
    revalidatePath("/paket", "layout");
    revalidatePath("/dashboard");
    return { success: true, id };
  } catch {
    return {
      success: false,
      message: "Tidak dapat terhubung ke server. Pastikan kredensial Supabase sudah dikonfigurasi.",
    };
  }
}

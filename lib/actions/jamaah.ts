"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { jamaahSchema, type JamaahFormValues } from "@/lib/validations/jamaah";

export interface ActionResult {
  success: boolean;
  message?: string;
  id?: string;
}

function cleanValues(values: JamaahFormValues) {
  return {
    full_name: values.full_name.trim(),
    gender: values.gender,
    date_of_birth: values.date_of_birth,
    place_of_birth: values.place_of_birth.trim(),
    nik: values.nik.trim(),
    phone: values.phone.trim(),
    email: values.email ? values.email.trim() : null,
    address: values.address.trim(),
    passport_number: values.passport_number.trim(),
    passport_issue_date: values.passport_issue_date || null,
    passport_expiry_date: values.passport_expiry_date || null,
    passport_issuing_location: values.passport_issuing_location?.trim() || null,
    emergency_contact_name: values.emergency_contact_name.trim(),
    emergency_contact_relationship: values.emergency_contact_relationship.trim(),
    emergency_contact_phone: values.emergency_contact_phone.trim(),
  };
}

export async function createJamaah(values: JamaahFormValues): Promise<ActionResult> {
  const parsed = jamaahSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, message: "Data belum valid. Periksa kembali form." };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from("jamaah")
      .insert({ ...cleanValues(parsed.data), created_by: user?.id ?? null })
      .select("id")
      .single();

    if (error) {
      if (error.code === "23505") {
        return { success: false, message: "NIK atau Nomor Paspor sudah terdaftar." };
      }
      return { success: false, message: error.message };
    }

    revalidatePath("/jamaah");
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
      if (error.code === "23505") {
        return { success: false, message: "NIK atau Nomor Paspor sudah terdaftar." };
      }
      return { success: false, message: error.message };
    }

    revalidatePath("/jamaah");
    revalidatePath(`/jamaah/${id}`);
    return { success: true, id };
  } catch {
    return {
      success: false,
      message: "Tidak dapat terhubung ke server. Pastikan kredensial Supabase sudah dikonfigurasi.",
    };
  }
}

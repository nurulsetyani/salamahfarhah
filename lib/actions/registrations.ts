"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/actions/jamaah";
import type { RegistrationStatus } from "@/types/database";

export async function createRegistration(jamaahId: string, packageId: string): Promise<ActionResult> {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("registrations")
      .insert({ jamaah_id: jamaahId, package_id: packageId, status: "terdaftar" });

    if (error) {
      if (error.code === "23505") {
        return { success: false, message: "Jamaah sudah terdaftar pada paket ini." };
      }
      return { success: false, message: error.message };
    }

    revalidatePath(`/jamaah/${jamaahId}`);
    revalidatePath("/pendaftaran");
    revalidatePath("/dashboard");
    return { success: true };
  } catch {
    return { success: false, message: "Gagal mendaftarkan jamaah ke paket." };
  }
}

export async function updateRegistrationStatus(
  registrationId: string,
  jamaahId: string,
  status: RegistrationStatus,
): Promise<ActionResult> {
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("registrations").update({ status }).eq("id", registrationId);
    if (error) return { success: false, message: error.message };

    revalidatePath(`/jamaah/${jamaahId}`);
    revalidatePath("/pendaftaran");
    revalidatePath("/dashboard");
    return { success: true };
  } catch {
    return { success: false, message: "Gagal memperbarui status pendaftaran." };
  }
}

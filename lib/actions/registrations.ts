"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/actions/jamaah";
import { describeDbError } from "@/lib/db-errors";
import type { RegistrationStatus } from "@/types/database";

// Pendaftaran disimpan langsung di baris jamaah (package_id + registration_status).

function revalidateRegistration(jamaahId: string) {
  revalidatePath(`/jamaah/${jamaahId}`);
  revalidatePath("/jamaah");
  revalidatePath("/pendaftaran");
  revalidatePath("/paket", "layout");
  revalidatePath("/dashboard");
}

export async function updateRegistrationStatus(
  jamaahId: string,
  status: RegistrationStatus,
): Promise<ActionResult> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("jamaah")
      .update({ registration_status: status })
      .eq("id", jamaahId)
      .select("id");
    if (error) return { success: false, message: describeDbError(error) };
    if (!data || data.length === 0) {
      return { success: false, message: "Akun Anda tidak memiliki izin untuk perubahan ini." };
    }

    revalidateRegistration(jamaahId);
    return { success: true };
  } catch {
    return { success: false, message: "Gagal memperbarui status pendaftaran." };
  }
}

export async function changePackage(jamaahId: string, packageId: string): Promise<ActionResult> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("jamaah")
      .update({ package_id: packageId })
      .eq("id", jamaahId)
      .select("id");
    if (error) return { success: false, message: describeDbError(error) };
    if (!data || data.length === 0) {
      return { success: false, message: "Akun Anda tidak memiliki izin untuk perubahan ini." };
    }

    revalidateRegistration(jamaahId);
    return { success: true };
  } catch {
    return { success: false, message: "Gagal memindahkan paket." };
  }
}

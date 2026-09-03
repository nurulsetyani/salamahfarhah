"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/actions/jamaah";

export async function updateProfileName(fullName: string): Promise<ActionResult> {
  const name = fullName.trim();
  if (name.length < 3) return { success: false, message: "Nama minimal 3 karakter." };

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { success: false, message: "Sesi tidak ditemukan, silakan masuk kembali." };

    const { error } = await supabase.from("profiles").update({ full_name: name }).eq("id", user.id);
    if (error) return { success: false, message: error.message };

    revalidatePath("/pengaturan");
    return { success: true };
  } catch {
    return { success: false, message: "Gagal memperbarui profil." };
  }
}

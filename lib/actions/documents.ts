"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/actions/jamaah";
import { describeDbError } from "@/lib/db-errors";
import { DOCUMENT_BUCKET } from "@/lib/constants";
import type { DocumentType } from "@/types/database";

/** Dipanggil setelah file berhasil diunggah ke Storage dari client, untuk mencatat/memperbarui baris dokumen. */
export async function recordDocumentUpload(
  jamaahId: string,
  documentType: DocumentType,
  filePath: string,
): Promise<ActionResult> {
  try {
    const supabase = await createClient();

    const { data: existing } = await supabase
      .from("jamaah_documents")
      .select("id, file_path")
      .eq("jamaah_id", jamaahId)
      .eq("document_type", documentType)
      .maybeSingle();

    // Hapus file lama dari storage bila ini adalah penggantian dokumen.
    if (existing?.file_path && existing.file_path !== filePath) {
      await supabase.storage.from(DOCUMENT_BUCKET).remove([existing.file_path]);
    }

    const payload = {
      jamaah_id: jamaahId,
      document_type: documentType,
      file_path: filePath,
      status: "uploaded" as const,
      uploaded_at: new Date().toISOString(),
    };

    const { error } = existing
      ? await supabase.from("jamaah_documents").update(payload).eq("id", existing.id)
      : await supabase.from("jamaah_documents").insert(payload);

    if (error) return { success: false, message: describeDbError(error) };

    revalidatePath(`/jamaah/${jamaahId}`);
    revalidatePath("/dashboard");
    return { success: true };
  } catch {
    return { success: false, message: "Gagal menyimpan data dokumen." };
  }
}

export async function verifyDocument(documentId: string, jamaahId: string): Promise<ActionResult> {
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("jamaah_documents").update({ status: "verified" }).eq("id", documentId);
    if (error) return { success: false, message: describeDbError(error) };

    revalidatePath(`/jamaah/${jamaahId}`);
    revalidatePath("/dashboard");
    return { success: true };
  } catch {
    return { success: false, message: "Gagal memverifikasi dokumen." };
  }
}

export async function updateDocumentNotes(
  documentId: string,
  jamaahId: string,
  notes: string,
): Promise<ActionResult> {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("jamaah_documents")
      .update({ notes: notes || null })
      .eq("id", documentId);
    if (error) return { success: false, message: describeDbError(error) };

    revalidatePath(`/jamaah/${jamaahId}`);
    return { success: true };
  } catch {
    return { success: false, message: "Gagal menyimpan catatan." };
  }
}

export async function deleteDocument(
  documentId: string,
  filePath: string | null,
  jamaahId: string,
): Promise<ActionResult> {
  try {
    const supabase = await createClient();

    if (filePath) {
      await supabase.storage.from(DOCUMENT_BUCKET).remove([filePath]);
    }

    const { error } = await supabase
      .from("jamaah_documents")
      .update({ file_path: null, status: "missing", uploaded_at: null })
      .eq("id", documentId);

    if (error) return { success: false, message: describeDbError(error) };

    revalidatePath(`/jamaah/${jamaahId}`);
    revalidatePath("/dashboard");
    return { success: true };
  } catch {
    return { success: false, message: "Gagal menghapus dokumen." };
  }
}

export async function rejectDocument(documentId: string, jamaahId: string): Promise<ActionResult> {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("jamaah_documents")
      .update({ status: "rejected" })
      .eq("id", documentId);
    if (error) return { success: false, message: describeDbError(error) };

    revalidatePath(`/jamaah/${jamaahId}`);
    revalidatePath("/dashboard");
    return { success: true };
  } catch {
    return { success: false, message: "Gagal menolak dokumen." };
  }
}

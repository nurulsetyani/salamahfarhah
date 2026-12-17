"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, CheckCircle2, Circle, Clock, Eye, Loader2, Trash2, Upload, XCircle } from "lucide-react";
import { toast } from "sonner";

import { createClient } from "@/lib/supabase/client";
import { deleteDocument, recordDocumentUpload, rejectDocument, verifyDocument } from "@/lib/actions/documents";
import {
  DISPLAYED_DOCUMENT_TYPES,
  DOCUMENT_BUCKET,
  DOCUMENT_TYPE_LABEL,
  REQUIRED_DOCUMENT_TYPES,
} from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { DocumentStatusBadge } from "@/components/shared/status-badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { DocumentStatus, DocumentType } from "@/types/database";

const ACCEPTED = ".jpg,.jpeg,.png,.pdf";
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

interface DocRow {
  id: string;
  document_type: DocumentType;
  status: DocumentStatus;
  file_path: string | null;
  uploaded_at: string | null;
}

function statusIcon(status: DocumentStatus) {
  if (status === "verified") return <CheckCircle2 className="size-4 text-emerald-600" />;
  if (status === "uploaded") return <Clock className="size-4 text-gold-600" />;
  if (status === "rejected") return <XCircle className="size-4 text-destructive" />;
  return <Circle className="size-4 text-charcoal-300" />;
}

function DocumentRow({
  jamaahId,
  type,
  doc,
}: {
  jamaahId: string;
  type: DocumentType;
  doc?: DocRow;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [reviewing, setReviewing] = useState<"verify" | "reject" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function handleFile(file: File) {
    if (!ACCEPTED.split(",").some((ext) => file.name.toLowerCase().endsWith(ext))) {
      toast.error("Format file tidak didukung", { description: "Gunakan JPG, JPEG, PNG, atau PDF." });
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.error("Ukuran file terlalu besar", { description: "Maksimal 10MB." });
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop();
      const path = `${jamaahId}/${type}-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from(DOCUMENT_BUCKET)
        .upload(path, file, { upsert: true });

      if (uploadError) {
        toast.error("Gagal mengunggah file", { description: uploadError.message });
        return;
      }

      const result = await recordDocumentUpload(jamaahId, type, path);
      if (!result.success) {
        toast.error("Gagal menyimpan dokumen", { description: result.message });
        return;
      }

      toast.success(`${DOCUMENT_TYPE_LABEL[type]} berhasil diunggah`);
      router.refresh();
    } finally {
      setUploading(false);
    }
  }

  async function handlePreview() {
    if (!doc?.file_path) return;
    const supabase = createClient();
    const { data, error } = await supabase.storage
      .from(DOCUMENT_BUCKET)
      .createSignedUrl(doc.file_path, 120);
    if (error || !data) {
      toast.error("Gagal membuka pratinjau");
      return;
    }
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  async function handleReview(action: "verify" | "reject") {
    if (!doc) return;
    setReviewing(action);
    const result =
      action === "verify" ? await verifyDocument(doc.id, jamaahId) : await rejectDocument(doc.id, jamaahId);
    setReviewing(null);
    if (!result.success) {
      toast.error(action === "verify" ? "Gagal memverifikasi" : "Gagal menolak", {
        description: result.message,
      });
      return;
    }
    toast.success(
      action === "verify"
        ? `${DOCUMENT_TYPE_LABEL[type]} ditandai lengkap`
        : `${DOCUMENT_TYPE_LABEL[type]} ditolak`,
    );
    router.refresh();
  }

  async function handleDelete() {
    if (!doc) return;
    const result = await deleteDocument(doc.id, doc.file_path, jamaahId);
    setConfirmDelete(false);
    if (!result.success) {
      toast.error("Gagal menghapus", { description: result.message });
      return;
    }
    toast.success("Dokumen dihapus");
    router.refresh();
  }

  const status = doc?.status ?? "missing";
  const required = REQUIRED_DOCUMENT_TYPES.includes(type);

  return (
    <div className="flex items-center gap-4 px-5 py-4">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
        {statusIcon(status)}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-charcoal-800">
          {DOCUMENT_TYPE_LABEL[type]}
          {!required && <span className="ml-1.5 text-xs font-normal text-charcoal-400">(opsional)</span>}
        </p>
        <p className="mt-0.5 text-xs text-charcoal-400">
          {doc?.uploaded_at ? `Diunggah ${formatDate(doc.uploaded_at)}` : "Belum ada file"}
        </p>
      </div>
      <DocumentStatusBadge status={status} />

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />

      <div className="flex shrink-0 items-center gap-1">
        {doc?.file_path && (
          <Button variant="ghost" size="icon-sm" onClick={handlePreview} aria-label="Lihat dokumen">
            <Eye />
          </Button>
        )}
        {status === "uploaded" && (
          <>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => handleReview("verify")}
              disabled={reviewing !== null}
              className="text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
              aria-label="Tandai lengkap (terverifikasi)"
              title="Tandai lengkap"
            >
              {reviewing === "verify" ? <Loader2 className="animate-spin" /> : <BadgeCheck />}
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => handleReview("reject")}
              disabled={reviewing !== null}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              aria-label="Tolak dokumen"
              title="Tolak dokumen"
            >
              {reviewing === "reject" ? <Loader2 className="animate-spin" /> : <XCircle />}
            </Button>
          </>
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          aria-label={doc?.file_path ? "Ganti dokumen" : "Unggah dokumen"}
        >
          {uploading ? <Loader2 className="animate-spin" /> : <Upload />}
        </Button>
        {doc?.file_path && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setConfirmDelete(true)}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            aria-label="Hapus dokumen"
          >
            <Trash2 />
          </Button>
        )}
      </div>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus {DOCUMENT_TYPE_LABEL[type]}?</DialogTitle>
            <DialogDescription>
              File akan dihapus permanen dan status dokumen kembali menjadi &ldquo;Belum Upload&rdquo;.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>
              Batal
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 /> Hapus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function DocumentsTab({ jamaahId, documents }: { jamaahId: string; documents: DocRow[] }) {
  const byType = new Map(documents.map((d) => [d.document_type, d]));

  return (
    <div className="divide-y divide-border rounded-2xl border border-border bg-card shadow-elevated">
      {DISPLAYED_DOCUMENT_TYPES.map((type) => (
        <DocumentRow key={type} jamaahId={jamaahId} type={type} doc={byType.get(type)} />
      ))}
    </div>
  );
}

import { REQUIRED_DOCUMENT_TYPES } from "@/lib/constants";
import type { JamaahDetail } from "@/lib/queries/jamaah";
import type { DocumentType } from "@/types/database";

export function getDocumentByType(jamaah: JamaahDetail, type: DocumentType) {
  return jamaah.documents.find((d) => d.document_type === type);
}

export function getRequiredDocsCompletion(jamaah: JamaahDetail) {
  const completed = REQUIRED_DOCUMENT_TYPES.filter(
    (type) => getDocumentByType(jamaah, type)?.status === "verified",
  ).length;
  return { completed, total: REQUIRED_DOCUMENT_TYPES.length };
}

/**
 * Ringkasan pembayaran. Hanya pembayaran terverifikasi yang mengurangi tagihan —
 * sama dengan cara trigger database menghitung jamaah.payment_status.
 */
export function getPaymentSummary(jamaah: JamaahDetail) {
  const price = jamaah.package?.price ?? 0;
  const verified = jamaah.payments.filter((p) => p.status === "verified");
  const paid = verified.reduce((sum, p) => sum + p.amount, 0);
  const pending = jamaah.payments
    .filter((p) => p.status === "pending")
    .reduce((sum, p) => sum + p.amount, 0);
  return {
    price,
    paid,
    pending,
    remaining: Math.max(0, price - paid),
    payments: jamaah.payments,
  };
}

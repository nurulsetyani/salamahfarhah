import { REQUIRED_DOCUMENT_TYPES } from "@/lib/constants";
import type { JamaahDetail } from "@/lib/queries/jamaah";
import type { DocumentType } from "@/types/database";

export function getCurrentRegistration(jamaah: JamaahDetail) {
  return [...jamaah.registrations].sort(
    (a, b) => new Date(b.registered_at).getTime() - new Date(a.registered_at).getTime(),
  )[0];
}

export function getDocumentByType(jamaah: JamaahDetail, type: DocumentType) {
  return jamaah.documents.find((d) => d.document_type === type);
}

export function getRequiredDocsCompletion(jamaah: JamaahDetail) {
  const completed = REQUIRED_DOCUMENT_TYPES.filter(
    (type) => getDocumentByType(jamaah, type)?.status === "lengkap",
  ).length;
  return { completed, total: REQUIRED_DOCUMENT_TYPES.length };
}

export function getPaymentSummary(jamaah: JamaahDetail) {
  const registration = getCurrentRegistration(jamaah);
  if (!registration) return { price: 0, paid: 0, remaining: 0, payments: [] as never[] };

  const paid = registration.payments.reduce((sum, p) => sum + p.amount, 0);
  const price = registration.package.price;
  return {
    price,
    paid,
    remaining: Math.max(0, price - paid),
    payments: registration.payments,
  };
}

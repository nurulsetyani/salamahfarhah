import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  DOCUMENT_STATUS_LABEL,
  OVERALL_STATUS_LABEL,
  PACKAGE_STATUS_LABEL,
  PAYMENT_STATUS_LABEL,
  REGISTRATION_STATUS_LABEL,
} from "@/lib/constants";
import type {
  DocumentStatus,
  OverallStatus,
  PackageStatus,
  PaymentStatus,
  RegistrationStatus,
} from "@/types/database";

const toneClass = {
  neutral: "bg-charcoal-100 text-charcoal-600 border-charcoal-200",
  warning: "bg-gold-200/60 text-gold-700 border-gold-300/70",
  success: "bg-emerald-100 text-emerald-700 border-emerald-200",
  danger: "bg-destructive/10 text-destructive border-destructive/20",
  info: "bg-maroon-700/8 text-maroon-700 border-maroon-700/15",
};

function StatusPill({ label, tone }: { label: string; tone: keyof typeof toneClass }) {
  return (
    <Badge variant="outline" className={cn("gap-1 rounded-full font-medium", toneClass[tone])}>
      {label}
    </Badge>
  );
}

export function DocumentStatusBadge({ status }: { status: DocumentStatus }) {
  const tone = status === "lengkap" ? "success" : status === "menunggu_verifikasi" ? "warning" : "neutral";
  return <StatusPill label={DOCUMENT_STATUS_LABEL[status]} tone={tone} />;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const tone =
    status === "lunas" ? "success" : status === "belum_bayar" ? "neutral" : "warning";
  return <StatusPill label={PAYMENT_STATUS_LABEL[status]} tone={tone} />;
}

export function OverallStatusBadge({ status }: { status: OverallStatus }) {
  const tone =
    status === "selesai" ? "info" : status === "batal" ? "danger" : status === "siap_berangkat" ? "success" : "neutral";
  return <StatusPill label={OVERALL_STATUS_LABEL[status]} tone={tone} />;
}

export function PackageStatusBadge({ status }: { status: PackageStatus }) {
  const tone =
    status === "open" ? "success" : status === "full" ? "warning" : status === "closed" ? "danger" : "neutral";
  return <StatusPill label={PACKAGE_STATUS_LABEL[status]} tone={tone} />;
}

export function RegistrationStatusBadge({ status }: { status: RegistrationStatus }) {
  const tone =
    status === "batal" ? "danger" : status === "selesai" || status === "siap_berangkat" ? "success" : "info";
  return <StatusPill label={REGISTRATION_STATUS_LABEL[status]} tone={tone} />;
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, CalendarDays, Loader2, Package, XCircle } from "lucide-react";
import { toast } from "sonner";

import { createRegistration, updateRegistrationStatus } from "@/lib/actions/registrations";
import { REGISTRATION_STATUS_FLOW, REGISTRATION_STATUS_LABEL } from "@/lib/constants";
import { formatCurrency, formatDateLong } from "@/lib/format";
import { StatusStepper } from "@/components/registrations/status-stepper";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import type { PackageOption } from "@/lib/queries/packages";
import type { RegistrationStatus } from "@/types/database";

interface RegistrationTabProps {
  jamaahId: string;
  registration?: {
    id: string;
    status: RegistrationStatus;
    package: { id: string; name: string; code: string; price: number; departure_date: string };
  };
  availablePackages: PackageOption[];
  documentsComplete: boolean;
  paymentComplete: boolean;
}

const GATED_STATUSES: RegistrationStatus[] = ["siap_berangkat", "selesai"];

export function RegistrationTab({
  jamaahId,
  registration,
  availablePackages,
  documentsComplete,
  paymentComplete,
}: RegistrationTabProps) {
  const router = useRouter();
  const [selectedPackage, setSelectedPackage] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<RegistrationStatus | null>(null);

  async function handleRegister() {
    if (!selectedPackage) {
      toast.error("Pilih paket terlebih dahulu");
      return;
    }
    setSubmitting(true);
    const result = await createRegistration(jamaahId, selectedPackage);
    setSubmitting(false);
    if (!result.success) {
      toast.error("Gagal mendaftarkan", { description: result.message });
      return;
    }
    toast.success("Jamaah berhasil didaftarkan ke paket");
    router.refresh();
  }

  function requestStatusChange(status: RegistrationStatus) {
    const isGated = GATED_STATUSES.includes(status) && (!documentsComplete || !paymentComplete);
    if (isGated) {
      setPendingStatus(status);
      return;
    }
    handleStatusChange(status);
  }

  async function handleStatusChange(status: RegistrationStatus) {
    if (!registration) return;
    const result = await updateRegistrationStatus(registration.id, jamaahId, status);
    if (!result.success) {
      toast.error("Gagal memperbarui status", { description: result.message });
      return;
    }
    toast.success("Status pendaftaran diperbarui");
    setPendingStatus(null);
    router.refresh();
  }

  async function handleCancel() {
    if (!registration) return;
    const result = await updateRegistrationStatus(registration.id, jamaahId, "batal");
    setCancelOpen(false);
    if (!result.success) {
      toast.error("Gagal membatalkan", { description: result.message });
      return;
    }
    toast.success("Pendaftaran dibatalkan");
    router.refresh();
  }

  if (!registration) {
    if (availablePackages.length === 0) {
      return (
        <EmptyState
          icon={Package}
          title="Belum ada paket tersedia"
          description="Buka paket umrah baru terlebih dahulu sebelum mendaftarkan jamaah."
          actionLabel="Kelola Paket Umroh"
          actionHref="/paket"
        />
      );
    }

    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/60 p-6">
        <h3 className="text-[15px] font-semibold text-charcoal-800">Daftarkan ke Paket Umroh</h3>
        <p className="mt-1 text-sm text-charcoal-500">
          Jamaah ini belum terdaftar pada paket manapun.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Select value={selectedPackage} onValueChange={setSelectedPackage}>
            <SelectTrigger className="w-full sm:max-w-sm">
              <SelectValue placeholder="Pilih paket umrah" />
            </SelectTrigger>
            <SelectContent>
              {availablePackages.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name} &middot; {formatDateLong(p.departure_date)} &middot; {p.registered}/{p.quota}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            onClick={handleRegister}
            disabled={submitting}
            className="bg-maroon-700 text-ivory-50 hover:bg-maroon-600"
          >
            {submitting && <Loader2 className="animate-spin" />} Daftarkan
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-elevated sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-maroon-700/8 text-maroon-700">
              <CalendarDays className="size-[18px]" />
            </div>
            <div>
              <Link href={`/paket/${registration.package.id}`} className="text-sm font-semibold text-charcoal-800 hover:text-maroon-700">
                {registration.package.name}
              </Link>
              <p className="mt-0.5 text-xs text-charcoal-400">
                {registration.package.code} &middot; Berangkat {formatDateLong(registration.package.departure_date)}
              </p>
              <p className="mt-1 text-sm font-medium text-charcoal-700">
                {formatCurrency(registration.package.price)}
              </p>
            </div>
          </div>

          {registration.status !== "batal" && (
            <div className="flex items-center gap-2">
              <Select value={registration.status} onValueChange={(v) => requestStatusChange(v as RegistrationStatus)}>
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REGISTRATION_STATUS_FLOW.map((s) => (
                    <SelectItem key={s} value={s}>
                      {REGISTRATION_STATUS_LABEL[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCancelOpen(true)}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                aria-label="Batalkan pendaftaran"
              >
                <XCircle />
              </Button>
            </div>
          )}
        </div>

        <div className="mt-6 border-t border-border pt-6">
          <StatusStepper status={registration.status} />
        </div>
      </div>

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Batalkan pendaftaran?</DialogTitle>
            <DialogDescription>
              Status pendaftaran akan diubah menjadi &ldquo;Batal&rdquo;. Data pembayaran dan dokumen tetap tersimpan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelOpen(false)}>
              Tutup
            </Button>
            <Button variant="destructive" onClick={handleCancel}>
              <XCircle /> Batalkan Pendaftaran
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={pendingStatus !== null} onOpenChange={(open) => !open && setPendingStatus(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="size-5 text-gold-600" /> Belum semua syarat terpenuhi
            </DialogTitle>
            <DialogDescription>
              Jamaah akan ditandai &ldquo;{pendingStatus && REGISTRATION_STATUS_LABEL[pendingStatus]}&rdquo;, tapi:
            </DialogDescription>
          </DialogHeader>
          <ul className="-mt-2 space-y-1.5 text-sm text-charcoal-600">
            {!documentsComplete && (
              <li className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-destructive" /> Dokumen wajib belum lengkap
              </li>
            )}
            {!paymentComplete && (
              <li className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-destructive" /> Pembayaran belum lunas
              </li>
            )}
          </ul>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingStatus(null)}>
              Batal
            </Button>
            <Button
              className="bg-maroon-700 text-ivory-50 hover:bg-maroon-600"
              onClick={() => pendingStatus && handleStatusChange(pendingStatus)}
            >
              Lanjutkan Tetap
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

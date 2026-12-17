"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, ArrowRightLeft, CalendarDays, Loader2, RotateCcw, XCircle } from "lucide-react";
import { toast } from "sonner";

import { changePackage, updateRegistrationStatus } from "@/lib/actions/registrations";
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
import type { JamaahDetailPackage } from "@/lib/queries/jamaah";
import type { PackageOption } from "@/lib/queries/packages";
import type { RegistrationStatus } from "@/types/database";

interface RegistrationTabProps {
  jamaahId: string;
  status: RegistrationStatus;
  currentPackage: JamaahDetailPackage | null;
  availablePackages: PackageOption[];
  documentsComplete: boolean;
  paymentComplete: boolean;
}

/** Status yang sebaiknya hanya dipakai bila dokumen lengkap dan pembayaran lunas. */
const GATED_STATUSES: RegistrationStatus[] = ["ready", "departed", "completed"];

export function RegistrationTab({
  jamaahId,
  status,
  currentPackage,
  availablePackages,
  documentsComplete,
  paymentComplete,
}: RegistrationTabProps) {
  const router = useRouter();
  const [movingOpen, setMovingOpen] = useState(false);
  const [targetPackage, setTargetPackage] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<RegistrationStatus | null>(null);

  const otherPackages = availablePackages.filter((p) => p.id !== currentPackage?.id);

  async function handleMove() {
    if (!targetPackage) {
      toast.error("Pilih paket tujuan terlebih dahulu");
      return;
    }
    setSubmitting(true);
    const result = await changePackage(jamaahId, targetPackage);
    setSubmitting(false);
    if (!result.success) {
      toast.error("Gagal memindahkan paket", { description: result.message });
      return;
    }
    toast.success("Jamaah dipindahkan ke paket baru");
    setMovingOpen(false);
    setTargetPackage("");
    router.refresh();
  }

  function requestStatusChange(next: RegistrationStatus) {
    const isGated = GATED_STATUSES.includes(next) && (!documentsComplete || !paymentComplete);
    if (isGated) {
      setPendingStatus(next);
      return;
    }
    handleStatusChange(next);
  }

  async function handleStatusChange(next: RegistrationStatus) {
    const result = await updateRegistrationStatus(jamaahId, next);
    if (!result.success) {
      toast.error("Gagal memperbarui status", { description: result.message });
      return;
    }
    toast.success(next === "cancelled" ? "Pendaftaran dibatalkan" : "Status pendaftaran diperbarui");
    setPendingStatus(null);
    setCancelOpen(false);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-elevated sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-maroon-700/8 text-maroon-700">
              <CalendarDays className="size-[18px]" />
            </div>
            {currentPackage ? (
              <div>
                <Link
                  href={`/paket/${currentPackage.id}`}
                  className="text-sm font-semibold text-charcoal-800 hover:text-maroon-700"
                >
                  {currentPackage.name}
                </Link>
                <p className="mt-0.5 text-xs text-charcoal-400">
                  {currentPackage.code} &middot;{" "}
                  {currentPackage.departure_date
                    ? `Berangkat ${formatDateLong(currentPackage.departure_date)}`
                    : "Tanggal keberangkatan belum ditentukan"}
                </p>
                <p className="mt-1 text-sm font-medium text-charcoal-700">
                  {formatCurrency(currentPackage.price)}
                </p>
              </div>
            ) : (
              <p className="text-sm text-charcoal-500">Paket tidak dapat dibaca.</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {otherPackages.length > 0 && status !== "cancelled" && (
              <Button variant="outline" onClick={() => setMovingOpen(true)}>
                <ArrowRightLeft /> Pindah Paket
              </Button>
            )}
            {status === "cancelled" ? (
              <Button variant="outline" onClick={() => handleStatusChange("registered")}>
                <RotateCcw /> Aktifkan Kembali
              </Button>
            ) : (
              <>
                <Select value={status} onValueChange={(v) => requestStatusChange(v as RegistrationStatus)}>
                  <SelectTrigger className="w-44" aria-label="Status pendaftaran">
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
              </>
            )}
          </div>
        </div>

        <div className="mt-6 border-t border-border pt-6">
          <StatusStepper status={status} />
        </div>
      </div>

      <Dialog open={movingOpen} onOpenChange={setMovingOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pindah ke paket lain</DialogTitle>
            <DialogDescription>
              Riwayat pembayaran tetap tersimpan dan dihitung terhadap harga paket yang baru.
            </DialogDescription>
          </DialogHeader>
          <Select value={targetPackage} onValueChange={setTargetPackage}>
            <SelectTrigger className="w-full" aria-label="Paket tujuan">
              <SelectValue placeholder="Pilih paket tujuan" />
            </SelectTrigger>
            <SelectContent>
              {otherPackages.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                  {p.departure_date ? ` · ${formatDateLong(p.departure_date)}` : ""} · {p.registered}/
                  {p.quota}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMovingOpen(false)}>
              Batal
            </Button>
            <Button
              onClick={handleMove}
              disabled={submitting}
              className="bg-maroon-700 text-ivory-50 hover:bg-maroon-600"
            >
              {submitting && <Loader2 className="animate-spin" />} Pindahkan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
            <Button variant="destructive" onClick={() => handleStatusChange("cancelled")}>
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

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, Loader2, XCircle } from "lucide-react";
import { toast } from "sonner";

import { setPaymentStatus } from "@/lib/actions/payments";
import { Button } from "@/components/ui/button";
import type { PaymentRecordStatus } from "@/types/database";

/** Tombol verifikasi / tolak untuk pembayaran yang masih "Menunggu Verifikasi". */
export function PaymentReviewButtons({ paymentId, jamaahId }: { paymentId: string; jamaahId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<PaymentRecordStatus | null>(null);

  async function review(status: "verified" | "rejected") {
    setBusy(status);
    const result = await setPaymentStatus(paymentId, jamaahId, status);
    setBusy(null);
    if (!result.success) {
      toast.error("Gagal memperbarui pembayaran", { description: result.message });
      return;
    }
    toast.success(status === "verified" ? "Pembayaran diverifikasi" : "Pembayaran ditolak");
    router.refresh();
  }

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => review("verified")}
        disabled={busy !== null}
        className="text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
        aria-label="Verifikasi pembayaran"
        title="Verifikasi pembayaran"
      >
        {busy === "verified" ? <Loader2 className="animate-spin" /> : <BadgeCheck />}
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => review("rejected")}
        disabled={busy !== null}
        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        aria-label="Tolak pembayaran"
        title="Tolak pembayaran"
      >
        {busy === "rejected" ? <Loader2 className="animate-spin" /> : <XCircle />}
      </Button>
    </div>
  );
}

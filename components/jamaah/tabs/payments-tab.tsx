import { Banknote, Receipt } from "lucide-react";

import type { JamaahDetail } from "@/lib/queries/jamaah";
import { getPaymentSummary } from "@/lib/jamaah-helpers";
import { formatCurrency, formatDate } from "@/lib/format";
import { PAYMENT_METHOD_LABEL } from "@/lib/constants";
import { Progress } from "@/components/ui/progress";
import { PaymentRecordStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import { AddPaymentDialog } from "@/components/payments/add-payment-dialog";
import { PaymentReviewButtons } from "@/components/payments/payment-review-buttons";
import { EmptyState } from "@/components/shared/empty-state";

export function PaymentsTab({ jamaah }: { jamaah: JamaahDetail }) {
  if (!jamaah.package) {
    return (
      <EmptyState
        icon={Banknote}
        title="Paket tidak ditemukan"
        description="Paket jamaah ini tidak dapat dibaca. Periksa tab Pendaftaran."
      />
    );
  }

  const { price, paid, pending, remaining, payments } = getPaymentSummary(jamaah);
  const pct = price > 0 ? Math.min(100, Math.round((paid / price) * 100)) : 0;
  const sortedPayments = [...payments].sort(
    (a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime(),
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-elevated sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="grid grid-cols-3 gap-6">
            <div>
              <p className="text-xs text-charcoal-400">Total Paket</p>
              <p className="mt-1 font-display text-xl text-charcoal-900">{formatCurrency(price)}</p>
            </div>
            <div>
              <p className="text-xs text-charcoal-400">Sudah Dibayar</p>
              <p className="mt-1 font-display text-xl text-emerald-600">{formatCurrency(paid)}</p>
            </div>
            <div>
              <p className="text-xs text-charcoal-400">Sisa Tagihan</p>
              <p className="mt-1 font-display text-xl text-maroon-700">{formatCurrency(remaining)}</p>
            </div>
          </div>
          <PaymentStatusBadge status={jamaah.payment_status} />
        </div>

        <div className="mt-5 flex items-center gap-3">
          <Progress value={pct} className="h-2 flex-1" />
          <span className="shrink-0 text-xs font-medium text-charcoal-500">{pct}%</span>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-charcoal-400">
            {pending > 0
              ? `${formatCurrency(pending)} menunggu verifikasi. Hanya pembayaran terverifikasi yang dihitung.`
              : "Hanya pembayaran terverifikasi yang dihitung."}
          </p>
          <AddPaymentDialog
            jamaahId={jamaah.id}
            packageId={jamaah.package.id}
            remaining={Math.max(0, remaining - pending)}
          />
        </div>
      </div>

      <div>
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-charcoal-800">
          <Receipt className="size-4 text-charcoal-400" /> Riwayat Pembayaran
        </h3>

        {sortedPayments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-10 text-center text-sm text-charcoal-400">
            Belum ada pembayaran tercatat.
          </div>
        ) : (
          <div className="divide-y divide-border rounded-2xl border border-border bg-card shadow-elevated">
            {sortedPayments.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-charcoal-800">{formatCurrency(p.amount)}</p>
                  <p className="mt-0.5 text-xs text-charcoal-400">
                    {formatDate(p.payment_date)} &middot; {PAYMENT_METHOD_LABEL[p.payment_method]}
                    {p.reference_number && <> &middot; Ref. {p.reference_number}</>}
                  </p>
                  {p.notes && <p className="mt-0.5 truncate text-xs text-charcoal-400">{p.notes}</p>}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <PaymentRecordStatusBadge status={p.status} />
                  {p.status === "pending" && (
                    <PaymentReviewButtons paymentId={p.id} jamaahId={jamaah.id} />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

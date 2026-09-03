import { Banknote, Receipt } from "lucide-react";

import type { JamaahDetail } from "@/lib/queries/jamaah";
import { getCurrentRegistration, getPaymentSummary } from "@/lib/jamaah-helpers";
import { formatCurrency, formatDate } from "@/lib/format";
import { getPaymentStatus, PAYMENT_METHOD_LABEL } from "@/lib/constants";
import { Progress } from "@/components/ui/progress";
import { PaymentStatusBadge } from "@/components/shared/status-badge";
import { AddPaymentDialog } from "@/components/payments/add-payment-dialog";
import { EmptyState } from "@/components/shared/empty-state";

export function PaymentsTab({ jamaah }: { jamaah: JamaahDetail }) {
  const registration = getCurrentRegistration(jamaah);

  if (!registration) {
    return (
      <EmptyState
        icon={Banknote}
        title="Belum ada paket terdaftar"
        description="Daftarkan jamaah ke paket umrah terlebih dahulu untuk mulai mencatat pembayaran."
      />
    );
  }

  const { price, paid, remaining, payments } = getPaymentSummary(jamaah);
  const pct = price > 0 ? Math.min(100, Math.round((paid / price) * 100)) : 0;
  const status = getPaymentStatus(paid, price);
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
          <PaymentStatusBadge status={status} />
        </div>

        <div className="mt-5 flex items-center gap-3">
          <Progress value={pct} className="h-2 flex-1" />
          <span className="shrink-0 text-xs font-medium text-charcoal-500">{pct}%</span>
        </div>

        <div className="mt-5 flex justify-end">
          <AddPaymentDialog registrationId={registration.id} jamaahId={jamaah.id} remaining={remaining} />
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
              <div key={p.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div>
                  <p className="text-sm font-medium text-charcoal-800">{formatCurrency(p.amount)}</p>
                  <p className="mt-0.5 text-xs text-charcoal-400">
                    {formatDate(p.payment_date)} &middot; {PAYMENT_METHOD_LABEL[p.payment_method as keyof typeof PAYMENT_METHOD_LABEL]}
                  </p>
                </div>
                {p.notes && <p className="max-w-[45%] truncate text-xs text-charcoal-400">{p.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { CalendarDays, FileCheck2, IdCard, Phone, Wallet } from "lucide-react";

import type { JamaahDetail } from "@/lib/queries/jamaah";
import { getCurrentRegistration, getPaymentSummary, getRequiredDocsCompletion } from "@/lib/jamaah-helpers";
import { formatCurrency, formatDate } from "@/lib/format";
import { Progress } from "@/components/ui/progress";
import { RegistrationStatusBadge } from "@/components/shared/status-badge";

function InfoRow({ icon: Icon, label, value }: { icon: typeof Phone; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-charcoal-500">
        <Icon className="size-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-charcoal-400">{label}</p>
        <p className="truncate text-sm font-medium text-charcoal-800">{value}</p>
      </div>
    </div>
  );
}

export function OverviewTab({ jamaah }: { jamaah: JamaahDetail }) {
  const registration = getCurrentRegistration(jamaah);
  const docs = getRequiredDocsCompletion(jamaah);
  const payment = getPaymentSummary(jamaah);
  const docsPct = docs.total > 0 ? Math.round((docs.completed / docs.total) * 100) : 0;
  const payPct = payment.price > 0 ? Math.min(100, Math.round((payment.paid / payment.price) * 100)) : 0;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-elevated">
        <h3 className="text-sm font-semibold text-charcoal-800">Data Ringkas</h3>
        <InfoRow icon={IdCard} label="Nomor Paspor" value={jamaah.passport_number} />
        <InfoRow icon={Phone} label="Nomor HP" value={jamaah.phone} />
        <InfoRow icon={CalendarDays} label="Tanggal Lahir" value={formatDate(jamaah.date_of_birth)} />
      </div>

      <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-elevated">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-charcoal-800">
            <FileCheck2 className="size-4 text-charcoal-400" /> Dokumen
          </h3>
          <span className="text-xs font-medium text-charcoal-500">
            {docs.completed}/{docs.total}
          </span>
        </div>
        <Progress value={docsPct} className="h-1.5" />
        <p className="text-xs text-charcoal-400">
          {docsPct === 100 ? "Semua dokumen wajib telah lengkap." : "Beberapa dokumen wajib belum lengkap."}
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-elevated">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-charcoal-800">
            <Wallet className="size-4 text-charcoal-400" /> Pembayaran
          </h3>
          {registration && <RegistrationStatusBadge status={registration.status} />}
        </div>
        {registration ? (
          <>
            <Progress value={payPct} className="h-1.5" />
            <p className="text-xs text-charcoal-500">
              {formatCurrency(payment.paid)}{" "}
              <span className="text-charcoal-400">/ {formatCurrency(payment.price)}</span>
            </p>
          </>
        ) : (
          <p className="text-xs text-charcoal-400">Belum terdaftar pada paket manapun.</p>
        )}
      </div>
    </div>
  );
}

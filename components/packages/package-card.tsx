import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";

import type { PackageRow } from "@/lib/queries/packages";
import { formatCurrency, formatDateLong } from "@/lib/format";
import { PackageStatusBadge } from "@/components/shared/status-badge";
import { QuotaProgress } from "@/components/packages/quota-progress";

export function PackageCard({ pkg }: { pkg: PackageRow }) {
  return (
    <Link
      href={`/paket/${pkg.id}`}
      className="group flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-elevated transition-all duration-200 hover:-translate-y-0.5 hover:shadow-floating"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-charcoal-900 group-hover:text-maroon-700">
            {pkg.name}
          </p>
          <p className="mt-0.5 text-xs uppercase tracking-wide text-charcoal-400">{pkg.code}</p>
        </div>
        <PackageStatusBadge status={pkg.status} />
      </div>

      <div className="flex items-center gap-2 text-sm text-charcoal-500">
        <CalendarDays className="size-3.5 text-charcoal-400" />
        {pkg.departure_date ? formatDateLong(pkg.departure_date) : "Tanggal belum ditentukan"}
      </div>

      <div className="flex items-center gap-2 text-sm text-charcoal-500">
        <MapPin className="size-3.5 text-charcoal-400" />
        {pkg.duration_days ? `${pkg.duration_days} hari` : "Durasi belum ditentukan"}
      </div>

      <p className="font-display text-xl text-maroon-700">{formatCurrency(pkg.price)}</p>

      <QuotaProgress registered={pkg.registered} quota={pkg.quota} />
    </Link>
  );
}

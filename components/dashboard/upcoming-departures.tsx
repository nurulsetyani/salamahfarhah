import Link from "next/link";
import { CalendarDays, ChevronRight, PlaneTakeoff } from "lucide-react";

import type { UpcomingDeparture } from "@/lib/queries/dashboard";
import { formatDateLong, daysUntil } from "@/lib/format";
import { Progress } from "@/components/ui/progress";

export function UpcomingDepartures({ departures }: { departures: UpcomingDeparture[] }) {
  if (departures.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
        <div className="flex size-11 items-center justify-center rounded-full bg-maroon-700/8 text-maroon-700">
          <PlaneTakeoff className="size-5" />
        </div>
        <p className="mt-4 text-sm font-medium text-charcoal-700">Belum ada keberangkatan terjadwal</p>
        <p className="mt-1 max-w-xs text-sm text-charcoal-400">
          Buka paket umrah untuk mulai menerima pendaftaran jamaah.
        </p>
        <Link
          href="/paket"
          className="mt-4 text-sm font-medium text-maroon-700 underline-offset-4 hover:underline"
        >
          Kelola Paket Umroh →
        </Link>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border rounded-2xl border border-border bg-card shadow-elevated">
      {departures.map((d) => {
        const pct = d.quota > 0 ? Math.min(100, Math.round((d.registered / d.quota) * 100)) : 0;
        const days = daysUntil(d.departureDate);
        return (
          <Link
            key={d.id}
            href={`/paket/${d.id}`}
            className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-muted/60"
          >
            <div className="flex size-11 shrink-0 flex-col items-center justify-center rounded-xl bg-maroon-700/8 text-maroon-700">
              <CalendarDays className="size-[18px]" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3">
                <p className="truncate text-sm font-semibold text-charcoal-900">{d.name}</p>
                <span className="shrink-0 text-xs font-medium text-charcoal-400">
                  {days === 0 ? "Hari ini" : days > 0 ? `${days} hari lagi` : formatDateLong(d.departureDate)}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-charcoal-400">{formatDateLong(d.departureDate)}</p>
              <div className="mt-2.5 flex items-center gap-3">
                <Progress value={pct} className="h-1.5 flex-1" />
                <span className="shrink-0 text-xs font-medium tabular-nums text-charcoal-600">
                  {d.registered} / {d.quota}
                </span>
              </div>
            </div>
            <ChevronRight className="size-4 shrink-0 text-charcoal-300" />
          </Link>
        );
      })}
    </div>
  );
}

import type { Metadata } from "next";
import { FileWarning, PlaneTakeoff, UserCheck, Users, Wallet } from "lucide-react";

import { getDashboardStats, getUpcomingDepartures } from "@/lib/queries/dashboard";
import { formatNumber } from "@/lib/format";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { UpcomingDepartures } from "@/components/dashboard/upcoming-departures";

export const metadata: Metadata = { title: "Dashboard — Safar Tour" };

export default async function DashboardPage() {
  const [stats, departures] = await Promise.all([getDashboardStats(), getUpcomingDepartures()]);

  const today = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-medium text-charcoal-900 sm:text-[28px]">Dashboard</h1>
        <p className="mt-1 text-sm text-charcoal-500">{today}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard label="Total Jamaah" value={formatNumber(stats.totalJamaah)} icon={Users} />
        <SummaryCard label="Jamaah Aktif" value={formatNumber(stats.jamaahAktif)} icon={UserCheck} />
        <SummaryCard
          label="Dokumen Belum Lengkap"
          value={formatNumber(stats.dokumenBelumLengkap)}
          icon={FileWarning}
          tone="warning"
        />
        <SummaryCard
          label="Pembayaran Belum Lunas"
          value={formatNumber(stats.pembayaranBelumLunas)}
          icon={Wallet}
          tone="warning"
        />
      </div>

      <div>
        <div className="mb-3 flex items-center gap-2">
          <PlaneTakeoff className="size-4 text-charcoal-400" />
          <h2 className="text-[15px] font-semibold text-charcoal-800">Keberangkatan Terdekat</h2>
        </div>
        <UpcomingDepartures departures={departures} />
      </div>
    </div>
  );
}

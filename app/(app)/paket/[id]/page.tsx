import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight, Clock, Pencil, Users } from "lucide-react";

import { getPackageById, getPackageRegistrants } from "@/lib/queries/packages";
import { formatCurrency, formatDateLong } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { PackageStatusBadge, RegistrationStatusBadge } from "@/components/shared/status-badge";
import { QuotaProgress } from "@/components/packages/quota-progress";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata: Metadata = { title: "Detail Paket — Safar Tour" };

interface PaketDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function PaketDetailPage({ params }: PaketDetailPageProps) {
  const { id } = await params;
  const [pkg, registrants] = await Promise.all([getPackageById(id), getPackageRegistrants(id)]);

  if (!pkg) notFound();

  const activeRegistrants = registrants.filter((r) => r.status !== "cancelled");

  return (
    <div className="space-y-6">
      <Link
        href="/paket"
        className="inline-flex items-center gap-1 text-sm text-charcoal-400 transition-colors hover:text-charcoal-700"
      >
        <ChevronLeft className="size-3.5" /> Kembali ke Paket Umroh
      </Link>

      <div className="rounded-2xl border border-border bg-card p-5 shadow-elevated sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-medium text-charcoal-900 sm:text-2xl">{pkg.name}</h1>
              <PackageStatusBadge status={pkg.status} />
            </div>
            <p className="mt-1 text-xs uppercase tracking-wide text-charcoal-400">{pkg.code}</p>
          </div>
          <Button asChild variant="outline">
            <Link href={`/paket/${id}/edit`}>
              <Pencil /> Edit Paket
            </Link>
          </Button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-6 sm:grid-cols-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs text-charcoal-400">
              <CalendarDays className="size-3.5" /> Keberangkatan
            </p>
            <p className="mt-1 text-sm font-medium text-charcoal-800">{formatDateLong(pkg.departure_date)}</p>
          </div>
          <div>
            <p className="flex items-center gap-1.5 text-xs text-charcoal-400">
              <CalendarDays className="size-3.5" /> Kepulangan
            </p>
            <p className="mt-1 text-sm font-medium text-charcoal-800">{formatDateLong(pkg.return_date)}</p>
          </div>
          <div>
            <p className="flex items-center gap-1.5 text-xs text-charcoal-400">
              <Clock className="size-3.5" /> Durasi
            </p>
            <p className="mt-1 text-sm font-medium text-charcoal-800">
              {pkg.duration_days ? `${pkg.duration_days} hari` : "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-charcoal-400">Harga Paket</p>
            <p className="mt-1 font-display text-lg text-maroon-700">{formatCurrency(pkg.price)}</p>
          </div>
        </div>

        <div className="mt-6 border-t border-border pt-6">
          <div className="mb-2 flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-sm font-medium text-charcoal-700">
              <Users className="size-4 text-charcoal-400" /> Kuota Jamaah
            </p>
          </div>
          <QuotaProgress registered={activeRegistrants.length} quota={pkg.quota} />
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-[15px] font-semibold text-charcoal-800">Jamaah Terdaftar</h2>
        {registrants.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Belum ada jamaah terdaftar"
            description="Tambahkan jamaah dan pilih paket ini pada form jamaah."
          />
        ) : (
          <div className="divide-y divide-border rounded-2xl border border-border bg-card shadow-elevated">
            {registrants.map((r) => (
              <Link
                key={r.jamaahId}
                href={`/jamaah/${r.jamaahId}`}
                className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-muted/60"
              >
                <div>
                  <p className="text-sm font-medium text-charcoal-800">{r.fullName}</p>
                  <p className="mt-0.5 text-xs text-charcoal-400">{r.phone ?? "—"}</p>
                </div>
                <div className="flex items-center gap-3">
                  <RegistrationStatusBadge status={r.status} />
                  <ChevronRight className="size-4 text-charcoal-300" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

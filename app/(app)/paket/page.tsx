import type { Metadata } from "next";
import Link from "next/link";
import { Package as PackageIcon, Plus } from "lucide-react";

import { listPackages } from "@/lib/queries/packages";
import { Button } from "@/components/ui/button";
import { PackageCard } from "@/components/packages/package-card";
import { EmptyState } from "@/components/shared/empty-state";
import { PackageStatusFilter } from "@/components/packages/package-status-filter";
import type { PackageStatus } from "@/types/database";

export const metadata: Metadata = { title: "Paket Umroh — Safar Tour" };

interface PaketPageProps {
  searchParams: Promise<{ status?: string }>;
}

export default async function PaketPage({ searchParams }: PaketPageProps) {
  const params = await searchParams;
  const status = ((params.status as PackageStatus) || "semua") as PackageStatus | "semua";
  const packages = await listPackages(status);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-medium text-charcoal-900 sm:text-[28px]">Paket Umroh</h1>
          <p className="mt-1 text-sm text-charcoal-500">
            {packages.length > 0 ? `${packages.length} paket` : "Kelola paket keberangkatan umrah"}
          </p>
        </div>
        <Button asChild className="bg-maroon-700 text-ivory-50 shadow-elevated hover:bg-maroon-600">
          <Link href="/paket/baru">
            <Plus /> Tambah Paket
          </Link>
        </Button>
      </div>

      <PackageStatusFilter />

      {packages.length === 0 ? (
        <EmptyState
          icon={PackageIcon}
          title={status !== "semua" ? "Tidak ada paket dengan status ini" : "Belum ada Paket Umroh"}
          description={
            status !== "semua"
              ? "Coba pilih status lain untuk melihat paket."
              : "Buat paket umrah pertama untuk mulai menerima pendaftaran."
          }
          actionLabel={status !== "semua" ? undefined : "Tambah Paket"}
          actionHref={status !== "semua" ? undefined : "/paket/baru"}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
}

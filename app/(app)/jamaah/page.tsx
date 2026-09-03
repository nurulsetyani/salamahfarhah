import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Users } from "lucide-react";

import { listJamaah } from "@/lib/queries/jamaah";
import { Button } from "@/components/ui/button";
import { JamaahFilters } from "@/components/jamaah/jamaah-filters";
import { JamaahTable } from "@/components/jamaah/jamaah-table";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import type { OverallStatus } from "@/types/database";

export const metadata: Metadata = { title: "Jamaah — Safar Tour" };

interface JamaahPageProps {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}

export default async function JamaahPage({ searchParams }: JamaahPageProps) {
  const params = await searchParams;
  const page = Number(params.page) || 1;

  const { rows, total, pageCount } = await listJamaah({
    search: params.q,
    status: (params.status as OverallStatus) || "semua",
    page,
  });

  const hasFilters = Boolean(params.q || params.status);

  function buildHref(nextPage: number) {
    const sp = new URLSearchParams();
    if (params.q) sp.set("q", params.q);
    if (params.status) sp.set("status", params.status);
    if (nextPage > 1) sp.set("page", String(nextPage));
    const qs = sp.toString();
    return qs ? `/jamaah?${qs}` : "/jamaah";
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-medium text-charcoal-900 sm:text-[28px]">Jamaah</h1>
          <p className="mt-1 text-sm text-charcoal-500">
            {total > 0 ? `${total} jamaah terdaftar` : "Kelola data jamaah Safar Tour"}
          </p>
        </div>
        <Button asChild className="bg-maroon-700 text-ivory-50 shadow-elevated hover:bg-maroon-600">
          <Link href="/jamaah/baru">
            <Plus /> Tambah Jamaah
          </Link>
        </Button>
      </div>

      <JamaahFilters />

      {rows.length === 0 ? (
        <EmptyState
          icon={Users}
          title={hasFilters ? "Tidak ada jamaah yang cocok" : "Belum ada Jamaah"}
          description={
            hasFilters
              ? "Coba ubah kata kunci pencarian atau filter status."
              : "Tambahkan jamaah pertama untuk memulai."
          }
          actionLabel={hasFilters ? undefined : "Tambah Jamaah"}
          actionHref={hasFilters ? undefined : "/jamaah/baru"}
        />
      ) : (
        <>
          <JamaahTable rows={rows} />
          <Pagination page={page} pageCount={pageCount} buildHref={buildHref} />
        </>
      )}
    </div>
  );
}

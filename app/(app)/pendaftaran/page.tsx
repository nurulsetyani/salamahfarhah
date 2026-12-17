import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ClipboardList } from "lucide-react";

import { listRegistrations } from "@/lib/queries/registrations";
import { formatDateLong } from "@/lib/format";
import { RegistrationFilters } from "@/components/registrations/registration-filters";
import { RegistrationStatusBadge } from "@/components/shared/status-badge";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import type { RegistrationStatus } from "@/types/database";

export const metadata: Metadata = { title: "Pendaftaran — Safar Tour" };

interface PendaftaranPageProps {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}

export default async function PendaftaranPage({ searchParams }: PendaftaranPageProps) {
  const params = await searchParams;
  const page = Number(params.page) || 1;

  const { rows, total, pageCount } = await listRegistrations({
    search: params.q,
    status: (params.status as RegistrationStatus) || "semua",
    page,
  });

  const hasFilters = Boolean(params.q || params.status);

  function buildHref(nextPage: number) {
    const sp = new URLSearchParams();
    if (params.q) sp.set("q", params.q);
    if (params.status) sp.set("status", params.status);
    if (nextPage > 1) sp.set("page", String(nextPage));
    const qs = sp.toString();
    return qs ? `/pendaftaran?${qs}` : "/pendaftaran";
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-charcoal-900 sm:text-[28px]">Pendaftaran</h1>
        <p className="mt-1 text-sm text-charcoal-500">
          {total > 0 ? `${total} pendaftaran` : "Pantau status pendaftaran jamaah pada paket umrah"}
        </p>
      </div>

      <RegistrationFilters />

      {rows.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={hasFilters ? "Tidak ada pendaftaran yang cocok" : "Belum ada Pendaftaran"}
          description={
            hasFilters
              ? "Coba ubah kata kunci pencarian atau filter status."
              : "Tambahkan jamaah dan pilih paket umrahnya untuk membuat pendaftaran."
          }
          actionLabel={hasFilters ? undefined : "Lihat Jamaah"}
          actionHref={hasFilters ? undefined : "/jamaah"}
        />
      ) : (
        <>
          <div className="divide-y divide-border rounded-2xl border border-border bg-card shadow-elevated">
            {rows.map((r) => (
              <Link
                key={r.id}
                href={`/jamaah/${r.jamaah.id}?tab=pendaftaran`}
                className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-muted/60"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-charcoal-800">{r.jamaah.full_name}</p>
                  <p className="mt-0.5 truncate text-xs text-charcoal-400">
                    {r.package?.name ?? "—"}
                    {r.package?.departure_date && <> &middot; Berangkat {formatDateLong(r.package.departure_date)}</>}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <RegistrationStatusBadge status={r.status} />
                  <ChevronRight className="size-4 text-charcoal-300" />
                </div>
              </Link>
            ))}
          </div>
          <Pagination page={page} pageCount={pageCount} buildHref={buildHref} />
        </>
      )}
    </div>
  );
}

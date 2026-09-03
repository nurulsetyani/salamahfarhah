import Link from "next/link";
import { ChevronRight, Eye, Pencil, UserRound } from "lucide-react";

import type { JamaahRow } from "@/lib/queries/jamaah";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getInitials } from "@/lib/format";
import {
  DocumentStatusBadge,
  OverallStatusBadge,
  PaymentStatusBadge,
} from "@/components/shared/status-badge";

function JamaahAvatar({ row }: { row: JamaahRow }) {
  return (
    <Avatar className="size-9 border border-border">
      {row.photo_url && <AvatarImage src={row.photo_url} alt={row.full_name} />}
      <AvatarFallback className="bg-maroon-700/8 text-xs font-semibold text-maroon-700">
        {getInitials(row.full_name) || <UserRound className="size-4" />}
      </AvatarFallback>
    </Avatar>
  );
}

export function JamaahTable({ rows }: { rows: JamaahRow[] }) {
  return (
    <>
      {/* Desktop */}
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-elevated lg:block">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[240px]">Nama</TableHead>
              <TableHead>No. Paspor</TableHead>
              <TableHead>No. HP</TableHead>
              <TableHead>Paket</TableHead>
              <TableHead>Dokumen</TableHead>
              <TableHead>Pembayaran</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id} className="group">
                <TableCell>
                  <Link href={`/jamaah/${row.id}`} className="flex items-center gap-3">
                    <JamaahAvatar row={row} />
                    <span className="font-medium text-charcoal-800 group-hover:text-maroon-700">
                      {row.full_name}
                    </span>
                  </Link>
                </TableCell>
                <TableCell className="tabular-nums text-charcoal-500">{row.passport_number}</TableCell>
                <TableCell className="tabular-nums text-charcoal-500">{row.phone}</TableCell>
                <TableCell className="text-charcoal-500">{row.package_name ?? "—"}</TableCell>
                <TableCell>
                  <DocumentStatusBadge status={row.documentStatus === "lengkap" ? "lengkap" : "belum_upload"} />
                </TableCell>
                <TableCell>
                  <PaymentStatusBadge status={row.paymentStatus} />
                </TableCell>
                <TableCell>
                  <OverallStatusBadge status={row.overallStatus} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button asChild variant="ghost" size="icon-sm">
                      <Link href={`/jamaah/${row.id}`} aria-label="Lihat detail">
                        <Eye />
                      </Link>
                    </Button>
                    <Button asChild variant="ghost" size="icon-sm">
                      <Link href={`/jamaah/${row.id}/edit`} aria-label="Edit jamaah">
                        <Pencil />
                      </Link>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile */}
      <div className="space-y-3 lg:hidden">
        {rows.map((row) => (
          <Link
            key={row.id}
            href={`/jamaah/${row.id}`}
            className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-elevated transition-transform active:scale-[0.99]"
          >
            <JamaahAvatar row={row} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-charcoal-800">{row.full_name}</p>
              <p className="mt-0.5 truncate text-xs text-charcoal-400">
                {row.passport_number} &middot; {row.package_name ?? "Belum ada paket"}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <DocumentStatusBadge status={row.documentStatus === "lengkap" ? "lengkap" : "belum_upload"} />
                <PaymentStatusBadge status={row.paymentStatus} />
                <OverallStatusBadge status={row.overallStatus} />
              </div>
            </div>
            <ChevronRight className="size-4 shrink-0 text-charcoal-300" />
          </Link>
        ))}
      </div>
    </>
  );
}

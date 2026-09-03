import Link from "next/link";
import { Pencil, UserRound } from "lucide-react";

import type { JamaahDetail } from "@/lib/queries/jamaah";
import { getOverallStatus } from "@/lib/constants";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { OverallStatusBadge } from "@/components/shared/status-badge";
import { getInitials } from "@/lib/format";

export function JamaahDetailHeader({ jamaah }: { jamaah: JamaahDetail }) {
  const current = [...jamaah.registrations].sort(
    (a, b) => new Date(b.registered_at).getTime() - new Date(a.registered_at).getTime(),
  )[0];
  const overallStatus = getOverallStatus(current?.status ?? null);

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-elevated sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="flex items-center gap-4">
        <Avatar className="size-16 border border-border">
          {jamaah.photo_url && <AvatarImage src={jamaah.photo_url} alt={jamaah.full_name} />}
          <AvatarFallback className="bg-maroon-700/8 text-lg font-semibold text-maroon-700">
            {getInitials(jamaah.full_name) || <UserRound className="size-6" />}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-xl font-medium text-charcoal-900 sm:text-2xl">{jamaah.full_name}</h1>
          <p className="mt-0.5 text-xs uppercase tracking-wide text-charcoal-400">
            ID {jamaah.id.slice(0, 8)}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <OverallStatusBadge status={overallStatus} />
            {current?.package && (
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-charcoal-600">
                {current.package.name}
              </span>
            )}
          </div>
        </div>
      </div>

      <Button asChild variant="outline" className="w-fit">
        <Link href={`/jamaah/${jamaah.id}/edit`}>
          <Pencil /> Edit Data
        </Link>
      </Button>
    </div>
  );
}

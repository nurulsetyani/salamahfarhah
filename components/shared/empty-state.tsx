import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}

export function EmptyState({ icon: Icon, title, description, actionLabel, actionHref }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-maroon-700/8 text-maroon-700">
        <Icon className="size-5" />
      </div>
      <p className="mt-4 text-[15px] font-medium text-charcoal-700">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-charcoal-400">{description}</p>
      {actionLabel && actionHref && (
        <Button asChild className="mt-5 bg-maroon-700 text-ivory-50 hover:bg-maroon-600">
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      )}
    </div>
  );
}

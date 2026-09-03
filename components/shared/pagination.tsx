import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  pageCount: number;
  buildHref: (page: number) => string;
}

export function Pagination({ page, pageCount, buildHref }: PaginationProps) {
  if (pageCount <= 1) return null;

  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === pageCount || Math.abs(p - page) <= 1,
  );

  return (
    <div className="flex items-center justify-between gap-3 pt-1">
      <Link
        href={buildHref(Math.max(1, page - 1))}
        aria-disabled={page === 1}
        className={cn(
          "inline-flex h-8 items-center gap-1 rounded-lg border border-border px-2.5 text-sm text-charcoal-600 transition-colors hover:bg-muted",
          page === 1 && "pointer-events-none opacity-40",
        )}
      >
        <ChevronLeft className="size-3.5" /> Sebelumnya
      </Link>

      <div className="flex items-center gap-1">
        {pages.map((p, i) => (
          <span key={p} className="flex items-center">
            {i > 0 && pages[i - 1] !== p - 1 && <span className="px-1 text-charcoal-300">…</span>}
            <Link
              href={buildHref(p)}
              className={cn(
                "inline-flex size-8 items-center justify-center rounded-lg text-sm font-medium transition-colors",
                p === page ? "bg-primary text-primary-foreground" : "text-charcoal-600 hover:bg-muted",
              )}
            >
              {p}
            </Link>
          </span>
        ))}
      </div>

      <Link
        href={buildHref(Math.min(pageCount, page + 1))}
        aria-disabled={page === pageCount}
        className={cn(
          "inline-flex h-8 items-center gap-1 rounded-lg border border-border px-2.5 text-sm text-charcoal-600 transition-colors hover:bg-muted",
          page === pageCount && "pointer-events-none opacity-40",
        )}
      >
        Selanjutnya <ChevronRight className="size-3.5" />
      </Link>
    </div>
  );
}

"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { PACKAGE_STATUS_LABEL } from "@/lib/constants";
import { cn } from "@/lib/utils";

const OPTIONS = [{ value: "semua", label: "Semua" }, ...Object.entries(PACKAGE_STATUS_LABEL).map(([value, label]) => ({ value, label }))];

export function PackageStatusFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = searchParams.get("status") ?? "semua";

  function setStatus(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "semua") params.delete("status");
    else params.set("status", value);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          onClick={() => setStatus(opt.value)}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
            active === opt.value
              ? "border-maroon-700 bg-maroon-700 text-ivory-50"
              : "border-border bg-card text-charcoal-600 hover:bg-muted",
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

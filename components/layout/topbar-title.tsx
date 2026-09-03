"use client";

import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/nav-config";
import { Settings } from "lucide-react";

export function TopbarTitle() {
  const pathname = usePathname();

  const active =
    NAV_ITEMS.find((item) =>
      item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href),
    ) ?? (pathname.startsWith("/pengaturan") ? { label: "Pengaturan", icon: Settings } : null);

  if (!active) return null;
  const Icon = active.icon;

  return (
    <div className="flex items-center gap-2 text-charcoal-700">
      <Icon className="size-4 text-charcoal-400" strokeWidth={2} />
      <span className="text-sm font-medium">{active.label}</span>
    </div>
  );
}

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface SummaryCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  tone?: "default" | "warning";
  hint?: string;
}

export function SummaryCard({ label, value, icon: Icon, tone = "default", hint }: SummaryCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-elevated transition-transform duration-200 hover:-translate-y-0.5">
      <div
        className={cn(
          "absolute -right-6 -top-6 size-24 rounded-full opacity-[0.07] transition-transform duration-300 group-hover:scale-110",
          tone === "warning" ? "bg-gold-500" : "bg-maroon-600",
        )}
      />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-[13px] font-medium text-charcoal-500">{label}</p>
          <p className="mt-2 font-display text-[28px] leading-none text-charcoal-900">{value}</p>
          {hint && <p className="mt-2 text-xs text-charcoal-400">{hint}</p>}
        </div>
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            tone === "warning" ? "bg-gold-200/70 text-gold-700" : "bg-maroon-700/8 text-maroon-700",
          )}
        >
          <Icon className="size-[18px]" strokeWidth={2} />
        </div>
      </div>
    </div>
  );
}

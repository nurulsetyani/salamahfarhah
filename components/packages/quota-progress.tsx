import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export function QuotaProgress({
  registered,
  quota,
  className,
}: {
  registered: number;
  quota: number;
  className?: string;
}) {
  const pct = quota > 0 ? Math.min(100, Math.round((registered / quota) * 100)) : 0;
  const full = registered >= quota;

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <Progress value={pct} className={cn("h-1.5 flex-1", full && "[&>div]:bg-gold-500")} />
      <span className="shrink-0 text-xs font-medium tabular-nums text-charcoal-600">
        {registered}/{quota}
      </span>
    </div>
  );
}

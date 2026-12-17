import { Check, X } from "lucide-react";
import { REGISTRATION_STATUS_FLOW, REGISTRATION_STATUS_LABEL } from "@/lib/constants";
import type { RegistrationStatus } from "@/types/database";
import { cn } from "@/lib/utils";

function StepDot({ done, active, index }: { done: boolean; active: boolean; index: number }) {
  return (
    <div
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors",
        done && "border-maroon-700 bg-maroon-700 text-white",
        active && "border-maroon-700 bg-white text-maroon-700 ring-4 ring-maroon-700/10",
        !done && !active && "border-charcoal-200 bg-white text-charcoal-300",
      )}
    >
      {done ? <Check className="size-3.5" /> : index + 1}
    </div>
  );
}

export function StatusStepper({ status }: { status: RegistrationStatus }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive">
        <X className="size-4" /> Pendaftaran Dibatalkan
      </div>
    );
  }

  const currentIndex = REGISTRATION_STATUS_FLOW.indexOf(status);

  return (
    <>
      {/* Desktop — horizontal */}
      <ol className="hidden sm:flex sm:items-start">
        {REGISTRATION_STATUS_FLOW.map((step, i) => {
          const done = i < currentIndex;
          const active = i === currentIndex;
          return (
            <li key={step} className="flex flex-1 flex-col items-center gap-2 last:flex-none">
              <div className="flex w-full items-center">
                <StepDot done={done} active={active} index={i} />
                {i < REGISTRATION_STATUS_FLOW.length - 1 && (
                  <div className={cn("h-0.5 flex-1", done ? "bg-maroon-700" : "bg-charcoal-200")} />
                )}
              </div>
              <span
                className={cn(
                  "text-xs font-medium",
                  active ? "text-maroon-700" : done ? "text-charcoal-700" : "text-charcoal-400",
                )}
              >
                {REGISTRATION_STATUS_LABEL[step]}
              </span>
            </li>
          );
        })}
      </ol>

      {/* Mobile — vertical */}
      <ol className="flex flex-col sm:hidden">
        {REGISTRATION_STATUS_FLOW.map((step, i) => {
          const done = i < currentIndex;
          const active = i === currentIndex;
          return (
            <li key={step} className="flex gap-3">
              <div className="flex flex-col items-center">
                <StepDot done={done} active={active} index={i} />
                {i < REGISTRATION_STATUS_FLOW.length - 1 && (
                  <div className={cn("w-0.5 flex-1 py-1", done ? "bg-maroon-700" : "bg-charcoal-200")} />
                )}
              </div>
              <span
                className={cn(
                  "pb-6 pt-1 text-sm font-medium",
                  active ? "text-maroon-700" : done ? "text-charcoal-700" : "text-charcoal-400",
                )}
              >
                {REGISTRATION_STATUS_LABEL[step]}
              </span>
            </li>
          );
        })}
      </ol>
    </>
  );
}

import { Check } from "lucide-react";
import { cn } from "../lib/cn";

export function Stepper({
  steps,
  current,
  rejected = false,
  compact = false,
}: {
  steps: string[];
  /** Index of the last completed step. -1 means nothing done. */
  current: number;
  rejected?: boolean;
  compact?: boolean;
}) {
  return (
    <ol className="grid gap-1" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
      {steps.map((step, i) => {
        const done = !rejected && current >= i;
        const isRejectedHere = rejected && i === current;
        return (
          <li key={step} className="text-center">
            <div className="flex items-center">
              <span
                className={cn(
                  "grid shrink-0 place-items-center rounded-full text-white",
                  compact ? "h-5 w-5" : "h-6 w-6",
                  isRejectedHere
                    ? "bg-rose-500"
                    : done
                      ? "bg-gold-500"
                      : "bg-slate-200 text-slate-400",
                )}
              >
                {done ? (
                  <Check className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />
                ) : (
                  <span className="text-[10px] font-bold">{i + 1}</span>
                )}
              </span>
              {i < steps.length - 1 && (
                <span
                  className={cn(
                    "h-0.5 flex-1",
                    !rejected && current > i ? "bg-gold-500" : "bg-slate-200",
                  )}
                />
              )}
            </div>
            <p
              className={cn(
                "mt-1 leading-tight",
                compact ? "text-[9px]" : "text-[10px]",
                isRejectedHere
                  ? "font-semibold text-rose-600"
                  : done
                    ? "font-semibold text-gold-700"
                    : "font-medium text-slate-400",
              )}
            >
              {step}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

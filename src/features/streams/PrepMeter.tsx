import { Check } from "lucide-react";
import { PREP_STEPS, prepScore } from "@/lib/domain";
import { cn } from "@/lib/utils";
import type { StreamPrep } from "@/types/db";

export function PrepMeter({
  prep,
  onToggle,
  compact = false,
}: {
  prep: StreamPrep;
  onToggle?: (key: keyof StreamPrep, next: boolean) => void;
  compact?: boolean;
}) {
  const score = prepScore(prep);

  if (compact) {
    // Tiny three-segment indicator for cards.
    return (
      <div className="flex items-center gap-1" title={`Voorbereiding ${score}%`}>
        {PREP_STEPS.map((s) => (
          <span
            key={s.key}
            className={cn(
              "h-1 w-4 rounded-full",
              prep?.[s.key] ? "bg-signal" : "bg-base-400",
            )}
          />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="mono-label">Voorbereiding</span>
        <span className="font-mono text-xs text-signal">{score}%</span>
      </div>
      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-base-300">
        <div
          className="h-full rounded-full bg-signal transition-all"
          style={{ width: `${score}%` }}
        />
      </div>
      <div className="grid grid-cols-3 gap-2">
        {PREP_STEPS.map((s) => {
          const done = Boolean(prep?.[s.key]);
          return (
            <button
              key={s.key}
              type="button"
              disabled={!onToggle}
              onClick={() => onToggle?.(s.key, !done)}
              className={cn(
                "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors",
                done
                  ? "border-signal/40 bg-signal-soft text-signal"
                  : "border-hairline bg-base-200 text-ink-muted hover:text-ink",
                !onToggle && "cursor-default",
              )}
            >
              <span
                className={cn(
                  "flex h-4 w-4 items-center justify-center rounded border",
                  done ? "border-signal bg-signal text-base-50" : "border-ink-faint",
                )}
              >
                {done && <Check className="h-3 w-3" />}
              </span>
              {s.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

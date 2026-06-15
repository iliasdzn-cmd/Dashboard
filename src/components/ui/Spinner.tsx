import { cn } from "@/lib/utils";

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Bezig met laden"
      className={cn(
        "inline-block h-4 w-4 animate-spin rounded-full border-2 border-signal/30 border-t-signal",
        className,
      )}
    />
  );
}

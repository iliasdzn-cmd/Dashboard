import { cn } from "@/lib/utils";
import type { ChipStyle } from "@/lib/domain";

export function Chip({
  style,
  withDot = true,
  className,
}: {
  style: ChipStyle;
  withDot?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("chip", style.className, className)}>
      {withDot && style.dot && (
        <span className={cn("h-1.5 w-1.5 rounded-full", style.dot)} />
      )}
      {style.label}
    </span>
  );
}

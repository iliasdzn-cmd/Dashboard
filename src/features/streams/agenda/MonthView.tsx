import { format, isSameMonth, isToday } from "date-fns";
import { nl } from "date-fns/locale";
import { Plus } from "lucide-react";
import { StreamPill } from "../StreamCard";
import { monthGrid, WEEKDAY_LABELS, isoKey, groupByDate } from "./calendar";
import { cn } from "@/lib/utils";
import type { StreamWithContacts } from "@/types/db";

export function MonthView({
  anchor,
  streams,
  onOpen,
  onAddOnDate,
}: {
  anchor: Date;
  streams: StreamWithContacts[];
  onOpen: (id: string) => void;
  onAddOnDate: (dateISO: string) => void;
}) {
  const days = monthGrid(anchor);
  const byDate = groupByDate(streams);

  return (
    <div className="panel overflow-hidden">
      {/* Weekday header */}
      <div className="grid grid-cols-7 border-b border-hairline bg-base-100">
        {WEEKDAY_LABELS.map((d) => (
          <div
            key={d}
            className="px-2 py-2 text-center font-mono text-[11px] uppercase tracking-wide text-ink-faint"
          >
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((day) => {
          const key = isoKey(day);
          const dayStreams = byDate.get(key) ?? [];
          const inMonth = isSameMonth(day, anchor);
          const today = isToday(day);
          return (
            <div
              key={key}
              className={cn(
                "group/cell relative min-h-[104px] border-b border-r border-hairline p-1.5 last:border-r-0 sm:min-h-[124px]",
                !inMonth && "bg-base-100/40",
              )}
            >
              <div className="mb-1 flex items-center justify-between px-0.5">
                <span
                  className={cn(
                    "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-mono text-[11px]",
                    today
                      ? "bg-signal text-base-50"
                      : inMonth
                        ? "text-ink-muted"
                        : "text-ink-faint",
                  )}
                >
                  {format(day, "d", { locale: nl })}
                </span>
                <button
                  onClick={() => onAddOnDate(key)}
                  className="opacity-0 transition-opacity hover:text-signal focus:opacity-100 group-hover/cell:opacity-100"
                  aria-label={`Stream toevoegen op ${format(day, "d MMMM", { locale: nl })}`}
                >
                  <Plus className="h-3.5 w-3.5 text-ink-faint hover:text-signal" />
                </button>
              </div>
              <div className="space-y-1">
                {dayStreams.slice(0, 3).map((s) => (
                  <StreamPill key={s.id} stream={s} onOpen={onOpen} />
                ))}
                {dayStreams.length > 3 && (
                  <div className="px-1 text-[11px] text-ink-faint">
                    +{dayStreams.length - 3} meer
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

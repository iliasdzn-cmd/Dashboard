import { format, isToday } from "date-fns";
import { nl } from "date-fns/locale";
import { Plus } from "lucide-react";
import { StreamPill } from "../StreamCard";
import { weekDays, isoKey, groupByDate } from "./calendar";
import { cn } from "@/lib/utils";
import type { StreamWithContacts } from "@/types/db";

export function WeekView({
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
  const days = weekDays(anchor);
  const byDate = groupByDate(streams);

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-7 sm:gap-0 sm:overflow-hidden sm:rounded-xl sm:border sm:border-hairline">
      {days.map((day) => {
        const key = isoKey(day);
        const dayStreams = byDate.get(key) ?? [];
        const today = isToday(day);
        return (
          <div
            key={key}
            className={cn(
              "panel flex min-h-[160px] flex-col sm:rounded-none sm:border-0 sm:border-r sm:border-hairline sm:last:border-r-0",
              today && "ring-1 ring-inset ring-signal/30",
            )}
          >
            <div
              className={cn(
                "flex items-center justify-between border-b border-hairline px-2.5 py-2",
                today ? "bg-signal-soft" : "bg-base-100",
              )}
            >
              <div className="leading-tight">
                <div className="font-mono text-[10px] uppercase tracking-wide text-ink-faint">
                  {format(day, "EEE", { locale: nl })}
                </div>
                <div className={cn("text-sm", today ? "text-signal" : "text-ink")}>
                  {format(day, "d MMM", { locale: nl })}
                </div>
              </div>
              <button
                onClick={() => onAddOnDate(key)}
                className="text-ink-faint hover:text-signal"
                aria-label={`Stream toevoegen op ${format(day, "d MMMM", { locale: nl })}`}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-1.5 p-2">
              {dayStreams.length === 0 ? (
                <p className="px-1 py-2 text-[11px] text-ink-faint">—</p>
              ) : (
                dayStreams.map((s) => (
                  <StreamPill key={s.id} stream={s} onOpen={onOpen} />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

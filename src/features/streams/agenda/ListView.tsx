import { Fragment, useMemo } from "react";
import { CalendarPlus } from "lucide-react";
import { StreamCard } from "../StreamCard";
import { EmptyState } from "@/components/ui/States";
import { relativeDay, fmtDateLong, todayISO } from "@/lib/datetime";
import type { StreamWithContacts } from "@/types/db";

// Upcoming-first list, grouped by day. Past streams drop to the bottom.
export function ListView({
  streams,
  onOpen,
  onAdd,
}: {
  streams: StreamWithContacts[];
  onOpen: (id: string) => void;
  onAdd: () => void;
}) {
  const groups = useMemo(() => {
    const today = todayISO();
    const upcoming = streams
      .filter((s) => s.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date) || (a.start_time ?? "").localeCompare(b.start_time ?? ""));
    const past = streams
      .filter((s) => s.date < today)
      .sort((a, b) => b.date.localeCompare(a.date));

    const byDay = new Map<string, StreamWithContacts[]>();
    for (const s of [...upcoming, ...past]) {
      const list = byDay.get(s.date) ?? [];
      list.push(s);
      byDay.set(s.date, list);
    }
    return Array.from(byDay.entries());
  }, [streams]);

  if (streams.length === 0) {
    return (
      <EmptyState
        icon={<CalendarPlus className="h-6 w-6" />}
        title="Nog geen streams ingepland"
        description="Zet je eerste uitzending in de agenda. Onderwerp, tijd, met wie — en de voorbereiding loopt vanzelf mee."
        action={
          <button className="btn-primary" onClick={onAdd}>
            <CalendarPlus className="h-4 w-4" />
            Eerste stream inplannen
          </button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      {groups.map(([date, items]) => (
        <Fragment key={date}>
          <div className="flex items-baseline gap-3">
            <h3 className="font-serif text-lg text-ink">{relativeDay(date)}</h3>
            <span className="font-mono text-[11px] uppercase tracking-wide text-ink-faint">
              {fmtDateLong(date)}
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {items.map((s) => (
              <StreamCard key={s.id} stream={s} onOpen={onOpen} />
            ))}
          </div>
        </Fragment>
      ))}
    </div>
  );
}

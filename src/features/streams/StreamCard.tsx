import { Clock, Users } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { PrepMeter } from "./PrepMeter";
import { STREAM_STATUS, DEFAULT_PREP } from "@/lib/domain";
import { fmtTime } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import type { StreamWithContacts } from "@/types/db";

// Full card used in list view and the overview.
export function StreamCard({
  stream,
  onOpen,
}: {
  stream: StreamWithContacts;
  onOpen: (id: string) => void;
}) {
  return (
    <button
      onClick={() => onOpen(stream.id)}
      className="group w-full rounded-xl border border-hairline bg-panel p-4 text-left transition-colors hover:border-signal/30 hover:bg-panel-raised"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-medium text-ink group-hover:text-signal">
            {stream.title}
          </h3>
          {stream.angle && (
            <p className="mt-0.5 line-clamp-1 text-[13px] text-ink-muted">{stream.angle}</p>
          )}
        </div>
        <Chip style={STREAM_STATUS[stream.status]} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-ink-muted">
        {stream.start_time && (
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Clock className="h-3.5 w-3.5 text-ink-faint" />
            {fmtTime(stream.start_time)}
            {stream.duration_min ? ` · ${stream.duration_min}m` : ""}
          </span>
        )}
        {stream.contacts.length > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-ink-faint" />
            {stream.contacts.map((c) => c.name).join(", ")}
          </span>
        )}
        <span className="ml-auto">
          <PrepMeter prep={{ ...DEFAULT_PREP, ...stream.prep }} compact />
        </span>
      </div>
    </button>
  );
}

// Compact pill used inside month-grid day cells.
export function StreamPill({
  stream,
  onOpen,
}: {
  stream: StreamWithContacts;
  onOpen: (id: string) => void;
}) {
  const style = STREAM_STATUS[stream.status];
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onOpen(stream.id);
      }}
      className={cn(
        "flex w-full items-center gap-1.5 rounded-md border px-1.5 py-1 text-left text-[11.5px] leading-tight transition-colors hover:brightness-125",
        style.className,
      )}
      title={stream.title}
    >
      {stream.start_time && (
        <span className="shrink-0 font-mono text-[10px] opacity-80">
          {fmtTime(stream.start_time)}
        </span>
      )}
      <span className="truncate font-medium">{stream.title}</span>
    </button>
  );
}

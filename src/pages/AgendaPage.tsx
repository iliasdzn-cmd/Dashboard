import { useState } from "react";
import { format } from "date-fns";
import { nl } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Plus, CalendarPlus } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { MonthView } from "@/features/streams/agenda/MonthView";
import { WeekView } from "@/features/streams/agenda/WeekView";
import { ListView } from "@/features/streams/agenda/ListView";
import { shiftMonth, shiftWeek, weekDays } from "@/features/streams/agenda/calendar";
import { StreamForm, type StreamFormPrefill } from "@/features/streams/StreamForm";
import { useStreams } from "@/features/streams/api";
import { useUi } from "@/store/ui";
import { cn } from "@/lib/utils";

type View = "maand" | "week" | "lijst";
const VIEWS: View[] = ["maand", "week", "lijst"];

export function AgendaPage() {
  const { data: streams = [], isLoading, isError, error, refetch } = useStreams();
  const view = useUi((s) => s.agendaView);
  const setView = useUi((s) => s.setAgendaView);
  const openStream = useUi((s) => s.openStream);

  const [anchor, setAnchor] = useState(new Date());
  const [formOpen, setFormOpen] = useState(false);
  const [prefill, setPrefill] = useState<StreamFormPrefill | undefined>();

  function openNew(prefillData?: StreamFormPrefill) {
    setPrefill(prefillData);
    setFormOpen(true);
  }

  function go(dir: -1 | 1) {
    setAnchor((a) => (view === "week" ? shiftWeek(a, dir) : shiftMonth(a, dir)));
  }

  // Period label for the nav bar.
  let periodLabel = "";
  if (view === "maand") {
    periodLabel = format(anchor, "MMMM yyyy", { locale: nl });
  } else if (view === "week") {
    const wd = weekDays(anchor);
    periodLabel = `${format(wd[0], "d MMM", { locale: nl })} – ${format(wd[6], "d MMM", { locale: nl })}`;
  }

  return (
    <>
      <PageHeader
        title="Agenda"
        subtitle="Het hart van je planning — alle uitzendingen op een rij."
        actions={
          <button className="btn-primary" onClick={() => openNew()}>
            <CalendarPlus className="h-4 w-4" />
            Nieuwe stream
          </button>
        }
      />

      {/* View toggle + period nav */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-lg border border-hairline bg-base-100 p-1">
          {VIEWS.map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium capitalize transition-colors",
                view === v ? "bg-signal-soft text-signal" : "text-ink-muted hover:text-ink",
              )}
            >
              {v}
            </button>
          ))}
        </div>

        {view !== "lijst" && (
          <div className="flex items-center gap-2">
            <button
              className="btn-secondary btn-sm h-8 w-8 p-0"
              onClick={() => go(-1)}
              aria-label="Vorige periode"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[148px] text-center font-mono text-sm capitalize text-ink">
              {periodLabel}
            </span>
            <button
              className="btn-secondary btn-sm h-8 w-8 p-0"
              onClick={() => go(1)}
              aria-label="Volgende periode"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              className="btn-ghost btn-sm"
              onClick={() => setAnchor(new Date())}
            >
              Vandaag
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <LoadingState label="Agenda laden…" />
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : view === "maand" ? (
        <MonthView
          anchor={anchor}
          streams={streams}
          onOpen={openStream}
          onAddOnDate={(date) => openNew({ date })}
        />
      ) : view === "week" ? (
        <WeekView
          anchor={anchor}
          streams={streams}
          onOpen={openStream}
          onAddOnDate={(date) => openNew({ date })}
        />
      ) : (
        <ListView streams={streams} onOpen={openStream} onAdd={() => openNew()} />
      )}

      {/* Floating add for month/week empty feel */}
      {!isLoading && !isError && view !== "lijst" && streams.length === 0 && (
        <div className="mt-6 flex justify-center">
          <button className="btn-secondary" onClick={() => openNew()}>
            <Plus className="h-4 w-4" />
            Plan je eerste stream
          </button>
        </div>
      )}

      <StreamForm open={formOpen} onClose={() => setFormOpen(false)} prefill={prefill} />
    </>
  );
}

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarPlus,
  Plus,
  ArrowRight,
  Clock,
  Users,
  Radio,
  CheckSquare,
  Pin,
  Scissors,
  Sunrise,
} from "lucide-react";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { Chip } from "@/components/ui/Chip";
import { PrepMeter } from "@/features/streams/PrepMeter";
import { StreamForm } from "@/features/streams/StreamForm";
import { useStreams } from "@/features/streams/api";
import { useTasks, useUpdateTask } from "@/features/tasks/api";
import { useNotes } from "@/features/notes/api";
import { useClips } from "@/features/clips/api";
import { STREAM_STATUS, PRIORITY, DEFAULT_PREP } from "@/lib/domain";
import { todayISO, isToday, fmtTime, relativeDay, fmtDateLong } from "@/lib/datetime";
import { useUi } from "@/store/ui";
import { friendlyError, cn } from "@/lib/utils";
import { useAuth } from "@/auth/AuthProvider";

export function OverzichtPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const openStream = useUi((s) => s.openStream);

  const streamsQ = useStreams();
  const tasksQ = useTasks();
  const notesQ = useNotes();
  const clipsQ = useClips();
  const updateTask = useUpdateTask();
  const notify = useUi((s) => s.notify);

  const [streamFormOpen, setStreamFormOpen] = useState(false);

  const today = todayISO();
  const streams = streamsQ.data ?? [];
  const tasks = tasksQ.data ?? [];
  const notes = notesQ.data ?? [];
  const clips = clipsQ.data ?? [];

  const todayStreams = useMemo(
    () =>
      streams
        .filter((s) => isToday(s.date))
        .sort((a, b) => (a.start_time ?? "").localeCompare(b.start_time ?? "")),
    [streams],
  );

  const nextStream = useMemo(
    () =>
      streams
        .filter((s) => s.date >= today && s.status !== "geannuleerd" && !isToday(s.date))
        .sort(
          (a, b) =>
            a.date.localeCompare(b.date) ||
            (a.start_time ?? "").localeCompare(b.start_time ?? ""),
        )[0],
    [streams, today],
  );

  const openTasks = useMemo(
    () => tasks.filter((t) => !t.done).slice(0, 6),
    [tasks],
  );
  const pinnedNotes = useMemo(() => notes.filter((n) => n.pinned).slice(0, 4), [notes]);
  const clipsTodo = useMemo(
    () => clips.filter((c) => c.status !== "gepost").slice(0, 6),
    [clips],
  );

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 6) return "Nog wakker";
    if (h < 12) return "Goedemorgen";
    if (h < 18) return "Goedemiddag";
    return "Goedenavond";
  }, []);

  const isLoading =
    streamsQ.isLoading || tasksQ.isLoading || notesQ.isLoading || clipsQ.isLoading;
  const errorQ = [streamsQ, tasksQ, notesQ, clipsQ].find((q) => q.isError);

  async function toggleTask(id: string, done: boolean) {
    try {
      await updateTask.mutateAsync({ id, patch: { done } });
    } catch (err) {
      notify("error", friendlyError(err));
    }
  }

  if (isLoading) return <LoadingState label="Overzicht laden…" />;
  if (errorQ) return <ErrorState error={errorQ.error} onRetry={() => errorQ.refetch()} />;

  const name = user?.email?.split("@")[0] ?? "Kolonel";

  return (
    <>
      {/* Greeting */}
      <div className="mb-6">
        <h2 className="section-title">
          {greeting}, <span className="capitalize">{name}</span>.
        </h2>
        <p className="mt-1 text-sm capitalize text-ink-muted">{fmtDateLong(today)}</p>
      </div>

      {/* Vandaag-widget */}
      <section className="panel mb-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-hairline bg-gradient-to-r from-signal-soft/40 to-transparent px-5 py-3">
          <div className="flex items-center gap-2">
            <Sunrise className="h-4.5 w-4.5 text-signal" />
            <h3 className="font-serif text-lg text-ink">Vandaag</h3>
          </div>
          <div className="flex items-center gap-1.5">
            <button className="btn-secondary btn-sm" onClick={() => setStreamFormOpen(true)}>
              <CalendarPlus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Stream</span>
            </button>
            <button className="btn-secondary btn-sm" onClick={() => navigate("/onderwerpen")}>
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Onderwerp</span>
            </button>
            <button className="btn-secondary btn-sm" onClick={() => navigate("/taken")}>
              <CheckSquare className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Taak</span>
            </button>
          </div>
        </div>

        <div className="p-5">
          {todayStreams.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <p className="text-sm text-ink-muted">
                Geen streams gepland voor vandaag.
              </p>
              <button
                className="btn-ghost btn-sm mt-2 text-signal"
                onClick={() => setStreamFormOpen(true)}
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                Plan er een in
              </button>
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {todayStreams.map((s) => (
                <button
                  key={s.id}
                  onClick={() => openStream(s.id)}
                  className="group rounded-xl border border-hairline bg-base-100 p-4 text-left transition-colors hover:border-signal/30"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="truncate font-medium text-ink group-hover:text-signal">
                        {s.title}
                      </h4>
                      {s.angle && (
                        <p className="mt-0.5 line-clamp-1 text-[13px] text-ink-muted">{s.angle}</p>
                      )}
                    </div>
                    <Chip style={STREAM_STATUS[s.status]} />
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-ink-muted">
                      {s.start_time && (
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Clock className="h-3.5 w-3.5 text-ink-faint" />
                          {fmtTime(s.start_time)}
                        </span>
                      )}
                      {s.contacts.length > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-ink-faint" />
                          {s.contacts.length}
                        </span>
                      )}
                    </div>
                    <PrepMeter prep={{ ...DEFAULT_PREP, ...s.prep }} compact />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Grid of modules */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Eerstvolgende stream */}
        <Card
          title="Eerstvolgende stream"
          icon={<Radio className="h-4 w-4" />}
          onAll={() => navigate("/agenda")}
        >
          {!nextStream ? (
            <Empty text="Niets in de planning na vandaag." />
          ) : (
            <button
              onClick={() => openStream(nextStream.id)}
              className="group w-full rounded-lg border border-hairline bg-base-100 p-3.5 text-left transition-colors hover:border-signal/30"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-wide text-signal">
                  {relativeDay(nextStream.date)}
                  {nextStream.start_time ? ` · ${fmtTime(nextStream.start_time)}` : ""}
                </span>
                <Chip style={STREAM_STATUS[nextStream.status]} />
              </div>
              <h4 className="mt-1.5 font-medium text-ink group-hover:text-signal">
                {nextStream.title}
              </h4>
              {nextStream.angle && (
                <p className="mt-0.5 line-clamp-1 text-[13px] text-ink-muted">
                  {nextStream.angle}
                </p>
              )}
              {nextStream.contacts.length > 0 && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-[12.5px] text-ink-muted">
                  <Users className="h-3.5 w-3.5 text-ink-faint" />
                  {nextStream.contacts.map((c) => c.name).join(", ")}
                </p>
              )}
            </button>
          )}
        </Card>

        {/* Openstaande taken */}
        <Card
          title="Openstaande taken"
          icon={<CheckSquare className="h-4 w-4" />}
          count={tasks.filter((t) => !t.done).length}
          onAll={() => navigate("/taken")}
        >
          {openTasks.length === 0 ? (
            <Empty text="Alles afgevinkt. Niets op je lijst." />
          ) : (
            <ul className="space-y-1.5">
              {openTasks.map((t) => {
                const overdue = t.due_date && t.due_date < today;
                return (
                  <li key={t.id} className="flex items-center gap-2.5">
                    <button
                      onClick={() => toggleTask(t.id, true)}
                      className="h-4 w-4 shrink-0 rounded border border-ink-faint transition-colors hover:border-signal"
                      aria-label="Taak afvinken"
                    />
                    <span className="flex-1 truncate text-[13.5px] text-ink">{t.title}</span>
                    {t.due_date && (
                      <span
                        className={cn(
                          "font-mono text-[11px]",
                          overdue ? "text-live" : "text-ink-faint",
                        )}
                      >
                        {relativeDay(t.due_date)}
                      </span>
                    )}
                    <Chip style={PRIORITY[t.priority]} withDot={false} />
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* Vastgepinde notities */}
        <Card
          title="Vastgepinde notities"
          icon={<Pin className="h-4 w-4" />}
          onAll={() => navigate("/notities")}
        >
          {pinnedNotes.length === 0 ? (
            <Empty text="Pin een notitie om 'm hier te zien." />
          ) : (
            <div className="space-y-2">
              {pinnedNotes.map((n) => (
                <button
                  key={n.id}
                  onClick={() => navigate("/notities")}
                  className="block w-full rounded-lg border border-hairline bg-base-100 p-3 text-left transition-colors hover:border-signal/30"
                >
                  <p className="text-[13.5px] font-medium text-ink">
                    {n.title || "Zonder titel"}
                  </p>
                  {n.body && (
                    <p className="mt-0.5 line-clamp-2 text-[12.5px] text-ink-muted">{n.body}</p>
                  )}
                </button>
              ))}
            </div>
          )}
        </Card>

        {/* Clips nog te posten */}
        <Card
          title="Clips nog te posten"
          icon={<Scissors className="h-4 w-4" />}
          count={clips.filter((c) => c.status !== "gepost").length}
          onAll={() => navigate("/clips")}
        >
          {clipsTodo.length === 0 ? (
            <Empty text="Geen openstaande clips. Alles gepost." />
          ) : (
            <ul className="space-y-1.5">
              {clipsTodo.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center gap-2.5 rounded-lg border border-hairline bg-base-100 px-3 py-2"
                >
                  <span className="flex-1 truncate text-[13.5px] text-ink">{c.title}</span>
                  <span className="shrink-0 rounded border border-hairline bg-base-300 px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                    {c.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <StreamForm open={streamFormOpen} onClose={() => setStreamFormOpen(false)} />
    </>
  );
}

function Card({
  title,
  icon,
  count,
  onAll,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  count?: number;
  onAll: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="panel flex flex-col p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-ink">
          <span className="text-signal">{icon}</span>
          <h3 className="text-sm font-semibold">{title}</h3>
          {count !== undefined && count > 0 && (
            <span className="rounded-full bg-base-300 px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
              {count}
            </span>
          )}
        </div>
        <button
          onClick={onAll}
          className="inline-flex items-center gap-1 text-[12px] text-ink-faint transition-colors hover:text-signal"
        >
          Bekijk alles
          <ArrowRight className="h-3 w-3" />
        </button>
      </div>
      <div className="flex-1">{children}</div>
    </section>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="flex h-full min-h-[80px] items-center justify-center rounded-lg border border-dashed border-hairline bg-base-100/40 px-3 py-4 text-center">
      <p className="text-[13px] text-ink-faint">{text}</p>
    </div>
  );
}

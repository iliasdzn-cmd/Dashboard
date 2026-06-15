import { useEffect, useMemo, useState } from "react";
import { CheckSquare, Plus, Pencil, Trash2, Check, CalendarClock } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { Chip } from "@/components/ui/Chip";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FieldRow, TextInput, Select } from "@/components/ui/Field";
import {
  useTasks,
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
} from "@/features/tasks/api";
import { PRIORITY, PRIORITY_ORDER, PRIORITY_RANK } from "@/lib/domain";
import { relativeDay, todayISO } from "@/lib/datetime";
import { useUi } from "@/store/ui";
import { friendlyError, cn } from "@/lib/utils";
import type { Task, Priority } from "@/types/db";

export function TakenPage() {
  const { data: tasks = [], isLoading, isError, error, refetch } = useTasks();
  const update = useUpdateTask();
  const del = useDeleteTask();
  const notify = useUi((s) => s.notify);

  const [formOpen, setFormOpen] = useState(false);
  const [edit, setEdit] = useState<Task | null>(null);
  const [confirm, setConfirm] = useState<Task | null>(null);

  const { open, done } = useMemo(() => {
    const sorted = [...tasks].sort((a, b) => {
      if (a.priority !== b.priority) return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      return (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999");
    });
    return {
      open: sorted.filter((t) => !t.done),
      done: sorted.filter((t) => t.done),
    };
  }, [tasks]);

  async function toggle(t: Task) {
    try {
      await update.mutateAsync({ id: t.id, patch: { done: !t.done } });
    } catch (err) {
      notify("error", friendlyError(err));
    }
  }

  async function remove() {
    if (!confirm) return;
    try {
      await del.mutateAsync(confirm.id);
      notify("ok", "Taak verwijderd.");
      setConfirm(null);
    } catch (err) {
      notify("error", friendlyError(err));
    }
  }

  const today = todayISO();

  function TaskRow({ t }: { t: Task }) {
    const overdue = !t.done && t.due_date && t.due_date < today;
    return (
      <div className="group flex items-center gap-3 rounded-lg border border-hairline bg-panel px-3 py-2.5 transition-colors hover:border-signal/20">
        <button
          onClick={() => toggle(t)}
          className={cn(
            "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
            t.done
              ? "border-signal bg-signal text-base-50"
              : "border-ink-faint hover:border-signal",
          )}
          aria-label={t.done ? "Markeer als open" : "Markeer als klaar"}
        >
          {t.done && <Check className="h-3.5 w-3.5" />}
        </button>

        <div className="min-w-0 flex-1">
          <p className={cn("text-sm text-ink", t.done && "text-ink-faint line-through")}>
            {t.title}
          </p>
          {t.due_date && (
            <span
              className={cn(
                "mt-0.5 inline-flex items-center gap-1 font-mono text-[11px]",
                overdue ? "text-live" : "text-ink-faint",
              )}
            >
              <CalendarClock className="h-3 w-3" />
              {overdue ? "Te laat · " : ""}
              {relativeDay(t.due_date)}
            </span>
          )}
        </div>

        {!t.done && <Chip style={PRIORITY[t.priority]} withDot={false} />}

        <div className="flex shrink-0 gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            className="btn-ghost h-7 w-7 rounded-lg p-0"
            onClick={() => {
              setEdit(t);
              setFormOpen(true);
            }}
            aria-label="Bewerken"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            className="btn-ghost h-7 w-7 rounded-lg p-0 hover:text-live"
            onClick={() => setConfirm(t)}
            aria-label="Verwijderen"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Taken"
        subtitle="Alles wat nog moet gebeuren, met deadline en prioriteit."
        actions={
          <button
            className="btn-primary"
            onClick={() => {
              setEdit(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Nieuwe taak
          </button>
        }
      />

      {isLoading ? (
        <LoadingState label="Taken laden…" />
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-6 w-6" />}
          title="Geen openstaande taken"
          description="Niets op je lijst. Voeg een taak toe — een thumbnail die af moet, een gast die je nog moet bevestigen, een bron om na te lezen."
          action={
            <button
              className="btn-primary"
              onClick={() => {
                setEdit(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Eerste taak toevoegen
            </button>
          }
        />
      ) : (
        <div className="max-w-2xl space-y-6">
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <h3 className="mono-label">Openstaand</h3>
              <span className="font-mono text-[11px] text-ink-faint">{open.length}</span>
            </div>
            {open.length === 0 ? (
              <p className="rounded-lg border border-dashed border-hairline bg-base-100/40 px-3 py-4 text-center text-sm text-ink-faint">
                Alles afgevinkt. Sterk werk.
              </p>
            ) : (
              <div className="space-y-2">
                {open.map((t) => (
                  <TaskRow key={t.id} t={t} />
                ))}
              </div>
            )}
          </div>

          {done.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-baseline justify-between">
                <h3 className="mono-label">Afgerond</h3>
                <span className="font-mono text-[11px] text-ink-faint">{done.length}</span>
              </div>
              <div className="space-y-2">
                {done.map((t) => (
                  <TaskRow key={t.id} t={t} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <TaskForm open={formOpen} onClose={() => setFormOpen(false)} edit={edit} />
      <ConfirmDialog
        open={Boolean(confirm)}
        title="Taak verwijderen?"
        message={`"${confirm?.title}" wordt verwijderd.`}
        busy={del.isPending}
        onConfirm={remove}
        onClose={() => setConfirm(null)}
      />
    </>
  );
}

function TaskForm({
  open,
  onClose,
  edit,
}: {
  open: boolean;
  onClose: () => void;
  edit: Task | null;
}) {
  const create = useCreateTask();
  const update = useUpdateTask();
  const notify = useUi((s) => s.notify);

  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<Priority>("midden");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setTitle(edit?.title ?? "");
    setDueDate(edit?.due_date ?? "");
    setPriority(edit?.priority ?? "midden");
  }, [open, edit]);

  const busy = create.isPending || update.isPending;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Beschrijf kort wat er moet gebeuren.");
      return;
    }
    const payload = {
      title: title.trim(),
      due_date: dueDate || null,
      priority,
    };
    try {
      if (edit) await update.mutateAsync({ id: edit.id, patch: payload });
      else await create.mutateAsync(payload);
      notify("ok", edit ? "Taak bijgewerkt." : "Taak toegevoegd.");
      onClose();
    } catch (err) {
      setError(friendlyError(err));
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={edit ? "Taak bewerken" : "Nieuwe taak"}
      size="sm"
      footer={
        <>
          <button className="btn-ghost" onClick={onClose} disabled={busy}>
            Annuleren
          </button>
          <button className="btn-primary" form="task-form" type="submit" disabled={busy}>
            {edit ? "Wijzigingen opslaan" : "Taak opslaan"}
          </button>
        </>
      }
    >
      <form id="task-form" onSubmit={submit} className="space-y-4">
        <FieldRow label="Wat moet er gebeuren?" htmlFor="tk-title">
          <TextInput
            id="tk-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Bijv. Thumbnail maken voor donderdag"
            autoFocus
          />
        </FieldRow>
        <div className="grid grid-cols-2 gap-3">
          <FieldRow label="Deadline" htmlFor="tk-due">
            <TextInput
              id="tk-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </FieldRow>
          <FieldRow label="Prioriteit" htmlFor="tk-prio">
            <Select
              id="tk-prio"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
            >
              {PRIORITY_ORDER.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY[p].label}
                </option>
              ))}
            </Select>
          </FieldRow>
        </div>
        {error && (
          <div className="rounded-lg border border-live/30 bg-live/10 px-3 py-2 text-sm text-red-200">
            {error}
          </div>
        )}
      </form>
    </Modal>
  );
}

import { useEffect, useMemo, useState } from "react";
import { StickyNote, Plus, Pencil, Trash2, Pin, PinOff, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FieldRow, TextInput, TextArea } from "@/components/ui/Field";
import {
  useNotes,
  useCreateNote,
  useUpdateNote,
  useDeleteNote,
} from "@/features/notes/api";
import { fmtDateTime } from "@/lib/datetime";
import { useUi } from "@/store/ui";
import { friendlyError, cn } from "@/lib/utils";
import type { Note } from "@/types/db";

export function NotitiesPage() {
  const { data: notes = [], isLoading, isError, error, refetch } = useNotes();
  const update = useUpdateNote();
  const del = useDeleteNote();
  const notify = useUi((s) => s.notify);

  const [formOpen, setFormOpen] = useState(false);
  const [edit, setEdit] = useState<Note | null>(null);
  const [confirm, setConfirm] = useState<Note | null>(null);
  const [q, setQ] = useState("");

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return notes;
    return notes.filter((n) =>
      [n.title, n.body].some((v) => v.toLowerCase().includes(needle)),
    );
  }, [notes, q]);

  async function togglePin(n: Note) {
    try {
      await update.mutateAsync({ id: n.id, patch: { pinned: !n.pinned } });
    } catch (err) {
      notify("error", friendlyError(err));
    }
  }

  async function remove() {
    if (!confirm) return;
    try {
      await del.mutateAsync(confirm.id);
      notify("ok", "Notitie verwijderd.");
      setConfirm(null);
    } catch (err) {
      notify("error", friendlyError(err));
    }
  }

  return (
    <>
      <PageHeader
        title="Notities"
        subtitle="Losse aantekeningen — pin het belangrijke bovenaan."
        actions={
          <button
            className="btn-primary"
            onClick={() => {
              setEdit(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Nieuwe notitie
          </button>
        }
      />

      {notes.length > 0 && (
        <div className="relative mb-4 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <TextInput
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Zoek in notities…"
            className="pl-9"
          />
        </div>
      )}

      {isLoading ? (
        <LoadingState label="Notities laden…" />
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : notes.length === 0 ? (
        <EmptyState
          icon={<StickyNote className="h-6 w-6" />}
          title="Nog geen notities"
          description="Een losse gedachte, een bron, een idee voor later. Zet het hier neer en pin wat je snel terug wil vinden."
          action={
            <button
              className="btn-primary"
              onClick={() => {
                setEdit(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Eerste notitie maken
            </button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState title="Niets gevonden" description={`Geen notitie matcht "${q}".`} />
      ) : (
        <div className="columns-1 gap-3 sm:columns-2 lg:columns-3 [&>*]:mb-3 [&>*]:break-inside-avoid">
          {visible.map((n) => (
            <article
              key={n.id}
              className={cn(
                "panel p-4",
                n.pinned && "border-signal/30 bg-signal-soft/30",
              )}
            >
              <div className="mb-1.5 flex items-start justify-between gap-2">
                <h3 className="font-medium text-ink">
                  {n.title || <span className="text-ink-faint">Zonder titel</span>}
                </h3>
                <div className="flex shrink-0 gap-0.5">
                  <button
                    className={cn(
                      "btn-ghost h-7 w-7 rounded-lg p-0",
                      n.pinned && "text-signal",
                    )}
                    onClick={() => togglePin(n)}
                    aria-label={n.pinned ? "Losmaken" : "Vastpinnen"}
                    title={n.pinned ? "Losmaken" : "Vastpinnen"}
                  >
                    {n.pinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    className="btn-ghost h-7 w-7 rounded-lg p-0"
                    onClick={() => {
                      setEdit(n);
                      setFormOpen(true);
                    }}
                    aria-label="Bewerken"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    className="btn-ghost h-7 w-7 rounded-lg p-0 hover:text-live"
                    onClick={() => setConfirm(n)}
                    aria-label="Verwijderen"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              {n.body && (
                <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-ink-muted">
                  {n.body}
                </p>
              )}
              <p className="mt-3 font-mono text-[10px] uppercase tracking-wide text-ink-faint">
                {fmtDateTime(n.updated_at)}
              </p>
            </article>
          ))}
        </div>
      )}

      <NoteForm open={formOpen} onClose={() => setFormOpen(false)} edit={edit} />
      <ConfirmDialog
        open={Boolean(confirm)}
        title="Notitie verwijderen?"
        message="Deze notitie wordt definitief verwijderd."
        busy={del.isPending}
        onConfirm={remove}
        onClose={() => setConfirm(null)}
      />
    </>
  );
}

function NoteForm({
  open,
  onClose,
  edit,
}: {
  open: boolean;
  onClose: () => void;
  edit: Note | null;
}) {
  const create = useCreateNote();
  const update = useUpdateNote();
  const notify = useUi((s) => s.notify);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [pinned, setPinned] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setTitle(edit?.title ?? "");
    setBody(edit?.body ?? "");
    setPinned(edit?.pinned ?? false);
  }, [open, edit]);

  const busy = create.isPending || update.isPending;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() && !body.trim()) {
      setError("Schrijf een titel of wat tekst.");
      return;
    }
    const payload = { title: title.trim(), body: body.trim(), pinned };
    try {
      if (edit) await update.mutateAsync({ id: edit.id, patch: payload });
      else await create.mutateAsync(payload);
      notify("ok", edit ? "Notitie bijgewerkt." : "Notitie opgeslagen.");
      onClose();
    } catch (err) {
      setError(friendlyError(err));
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={edit ? "Notitie bewerken" : "Nieuwe notitie"}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose} disabled={busy}>
            Annuleren
          </button>
          <button className="btn-primary" form="note-form" type="submit" disabled={busy}>
            {edit ? "Wijzigingen opslaan" : "Notitie opslaan"}
          </button>
        </>
      }
    >
      <form id="note-form" onSubmit={submit} className="space-y-4">
        <FieldRow label="Titel" htmlFor="n-title">
          <TextInput
            id="n-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Korte kop"
            autoFocus
          />
        </FieldRow>
        <FieldRow label="Tekst" htmlFor="n-body">
          <TextArea
            id="n-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Je notitie…"
            className="min-h-[160px]"
          />
        </FieldRow>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-muted">
          <input
            type="checkbox"
            checked={pinned}
            onChange={(e) => setPinned(e.target.checked)}
            className="h-4 w-4 rounded border-hairline bg-base-100 text-signal focus:ring-signal-ring"
          />
          <Pin className="h-3.5 w-3.5" />
          Vastpinnen bovenaan
        </label>
        {error && (
          <div className="rounded-lg border border-live/30 bg-live/10 px-3 py-2 text-sm text-red-200">
            {error}
          </div>
        )}
      </form>
    </Modal>
  );
}

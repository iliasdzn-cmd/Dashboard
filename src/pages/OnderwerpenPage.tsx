import { useEffect, useMemo, useState } from "react";
import {
  Lightbulb,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  CalendarPlus,
  Link2,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { Chip } from "@/components/ui/Chip";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FieldRow, TextInput, TextArea, Select } from "@/components/ui/Field";
import { TagInput } from "@/components/ui/TagInput";
import { StreamForm, type StreamFormPrefill } from "@/features/streams/StreamForm";
import {
  useTopics,
  useCreateTopic,
  useUpdateTopic,
  useDeleteTopic,
} from "@/features/topics/api";
import {
  PRIORITY,
  PRIORITY_ORDER,
  PRIORITY_RANK,
  TOPIC_STATUS,
  TOPIC_STATUS_ORDER,
} from "@/lib/domain";
import { useUi } from "@/store/ui";
import { friendlyError, cn } from "@/lib/utils";
import type { Topic, Priority, TopicStatus } from "@/types/db";

export function OnderwerpenPage() {
  const { data: topics = [], isLoading, isError, error, refetch } = useTopics();
  const del = useDeleteTopic();
  const notify = useUi((s) => s.notify);

  const [formOpen, setFormOpen] = useState(false);
  const [editTopic, setEditTopic] = useState<Topic | null>(null);
  const [confirm, setConfirm] = useState<Topic | null>(null);
  const [filter, setFilter] = useState<TopicStatus | "alle">("alle");

  const [streamPrefill, setStreamPrefill] = useState<StreamFormPrefill | undefined>();
  const [streamOpen, setStreamOpen] = useState(false);

  const visible = useMemo(() => {
    const list = filter === "alle" ? topics : topics.filter((t) => t.status === filter);
    return [...list].sort(
      (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority],
    );
  }, [topics, filter]);

  function scheduleFromTopic(t: Topic) {
    setStreamPrefill({
      title: t.title,
      angle: t.angle ?? "",
      briefing: t.notes ?? "",
    });
    setStreamOpen(true);
  }

  async function remove() {
    if (!confirm) return;
    try {
      await del.mutateAsync(confirm.id);
      notify("ok", "Onderwerp verwijderd.");
      setConfirm(null);
    } catch (err) {
      notify("error", friendlyError(err));
    }
  }

  return (
    <>
      <PageHeader
        title="Onderwerpen"
        subtitle="Je backlog van geopolitieke topics — van idee tot uitgezonden."
        actions={
          <button
            className="btn-primary"
            onClick={() => {
              setEditTopic(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Nieuw onderwerp
          </button>
        }
      />

      {/* Status filter */}
      <div className="mb-4 inline-flex flex-wrap gap-1 rounded-lg border border-hairline bg-base-100 p-1">
        {(["alle", ...TOPIC_STATUS_ORDER] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-medium capitalize transition-colors",
              filter === f ? "bg-signal-soft text-signal" : "text-ink-muted hover:text-ink",
            )}
          >
            {f === "alle" ? "Alle" : TOPIC_STATUS[f].label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingState label="Onderwerpen laden…" />
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Lightbulb className="h-6 w-6" />}
          title={filter === "alle" ? "Nog geen onderwerpen" : "Niets in deze status"}
          description={
            filter === "alle"
              ? "Verzamel hier je ideeën voor streams. Prioriteer ze, hang er bronnen aan en plan ze in één klik in."
              : "Pas het filter aan of voeg een nieuw onderwerp toe."
          }
          action={
            <button
              className="btn-primary"
              onClick={() => {
                setEditTopic(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Onderwerp toevoegen
            </button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {visible.map((t) => (
            <article key={t.id} className="panel flex flex-col p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-medium text-ink">{t.title}</h3>
                  {t.angle && (
                    <p className="mt-0.5 text-[13px] text-ink-muted">{t.angle}</p>
                  )}
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    className="btn-ghost h-7 w-7 rounded-lg p-0"
                    onClick={() => {
                      setEditTopic(t);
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

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Chip style={PRIORITY[t.priority]} />
                <Chip style={TOPIC_STATUS[t.status]} />
                {t.source_links.length > 0 && (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-faint">
                    <Link2 className="h-3 w-3" />
                    {t.source_links.length} bron{t.source_links.length > 1 ? "nen" : ""}
                  </span>
                )}
              </div>

              {t.notes && (
                <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-ink-muted">
                  {t.notes}
                </p>
              )}

              {t.source_links.length > 0 && (
                <div className="mt-3 space-y-1">
                  {t.source_links.slice(0, 3).map((url) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 truncate font-mono text-[12px] text-sky-400 hover:underline"
                    >
                      <ExternalLink className="h-3 w-3 shrink-0" />
                      <span className="truncate">{url}</span>
                    </a>
                  ))}
                </div>
              )}

              <div className="mt-4 flex items-center justify-end border-t border-hairline pt-3">
                <button className="btn-secondary btn-sm" onClick={() => scheduleFromTopic(t)}>
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Inplannen als stream
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <TopicForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        edit={editTopic}
      />
      <StreamForm
        open={streamOpen}
        onClose={() => setStreamOpen(false)}
        prefill={streamPrefill}
      />
      <ConfirmDialog
        open={Boolean(confirm)}
        title="Onderwerp verwijderen?"
        message={`"${confirm?.title}" wordt verwijderd uit je backlog.`}
        busy={del.isPending}
        onConfirm={remove}
        onClose={() => setConfirm(null)}
      />
    </>
  );
}

function TopicForm({
  open,
  onClose,
  edit,
}: {
  open: boolean;
  onClose: () => void;
  edit: Topic | null;
}) {
  const create = useCreateTopic();
  const update = useUpdateTopic();
  const notify = useUi((s) => s.notify);

  const [title, setTitle] = useState("");
  const [angle, setAngle] = useState("");
  const [priority, setPriority] = useState<Priority>("midden");
  const [status, setStatus] = useState<TopicStatus>("idee");
  const [links, setLinks] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setError(null);
      setTitle(edit?.title ?? "");
      setAngle(edit?.angle ?? "");
      setPriority(edit?.priority ?? "midden");
      setStatus(edit?.status ?? "idee");
      setLinks(edit?.source_links ?? []);
      setNotes(edit?.notes ?? "");
    }
  }, [open, edit]);

  const busy = create.isPending || update.isPending;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Geef het onderwerp een titel.");
      return;
    }
    const payload = {
      title: title.trim(),
      angle: angle.trim() || null,
      priority,
      status,
      source_links: links,
      notes: notes.trim() || null,
    };
    try {
      if (edit) await update.mutateAsync({ id: edit.id, patch: payload });
      else await create.mutateAsync(payload);
      notify("ok", edit ? "Onderwerp bijgewerkt." : "Onderwerp toegevoegd.");
      onClose();
    } catch (err) {
      setError(friendlyError(err));
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={edit ? "Onderwerp bewerken" : "Nieuw onderwerp"}
      size="md"
      footer={
        <>
          <button className="btn-ghost" onClick={onClose} disabled={busy}>
            Annuleren
          </button>
          <button className="btn-primary" form="topic-form" type="submit" disabled={busy}>
            {edit ? "Wijzigingen opslaan" : "Onderwerp opslaan"}
          </button>
        </>
      }
    >
      <form id="topic-form" onSubmit={submit} className="space-y-4">
        <FieldRow label="Titel" htmlFor="t-title">
          <TextInput
            id="t-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Bijv. Sahel-coups en de Wagner-erfenis"
            autoFocus
          />
        </FieldRow>
        <FieldRow label="Hoek / insteek" htmlFor="t-angle">
          <TextInput
            id="t-angle"
            value={angle}
            onChange={(e) => setAngle(e.target.value)}
            placeholder="De invalshoek"
          />
        </FieldRow>
        <div className="grid grid-cols-2 gap-3">
          <FieldRow label="Prioriteit" htmlFor="t-prio">
            <Select
              id="t-prio"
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
          <FieldRow label="Status" htmlFor="t-status">
            <Select
              id="t-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TopicStatus)}
            >
              {TOPIC_STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  {TOPIC_STATUS[s].label}
                </option>
              ))}
            </Select>
          </FieldRow>
        </div>
        <FieldRow label="Bronlinks" hint="Plak een URL en druk op Enter.">
          <TagInput value={links} onChange={setLinks} type="url" placeholder="https://…" />
        </FieldRow>
        <FieldRow label="Notities" htmlFor="t-notes">
          <TextArea
            id="t-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Kernpunten, context, vragen…"
          />
        </FieldRow>
        {error && (
          <div className="rounded-lg border border-live/30 bg-live/10 px-3 py-2 text-sm text-red-200">
            {error}
          </div>
        )}
      </form>
    </Modal>
  );
}

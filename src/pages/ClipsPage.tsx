import { useEffect, useMemo, useState } from "react";
import {
  Scissors,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Clock,
  Film,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FieldRow, TextInput, Select } from "@/components/ui/Field";
import {
  useClips,
  useCreateClip,
  useUpdateClip,
  useDeleteClip,
} from "@/features/clips/api";
import { useStreams } from "@/features/streams/api";
import {
  CLIP_STATUS,
  CLIP_STATUS_ORDER,
  CLIP_PLATFORMS,
} from "@/lib/domain";
import { fmtDateTime } from "@/lib/datetime";
import { useUi } from "@/store/ui";
import { friendlyError, cn } from "@/lib/utils";
import type { Clip, ClipStatus } from "@/types/db";

export function ClipsPage() {
  const { data: clips = [], isLoading, isError, error, refetch } = useClips();
  const { data: streams = [] } = useStreams();
  const updateClip = useUpdateClip();
  const del = useDeleteClip();
  const notify = useUi((s) => s.notify);

  const [formOpen, setFormOpen] = useState(false);
  const [editClip, setEditClip] = useState<Clip | null>(null);
  const [confirm, setConfirm] = useState<Clip | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<ClipStatus | null>(null);

  const streamTitle = useMemo(() => {
    const map = new Map(streams.map((s) => [s.id, s.title]));
    return (id: string | null) => (id ? map.get(id) : undefined);
  }, [streams]);

  const byStatus = useMemo(() => {
    const map: Record<ClipStatus, Clip[]> = {
      "te knippen": [],
      bewerken: [],
      gepland: [],
      gepost: [],
    };
    for (const c of clips) map[c.status].push(c);
    return map;
  }, [clips]);

  async function move(clip: Clip, status: ClipStatus) {
    if (clip.status === status) return;
    try {
      await updateClip.mutateAsync({ id: clip.id, patch: { status } });
    } catch (err) {
      notify("error", friendlyError(err));
    }
  }

  async function remove() {
    if (!confirm) return;
    try {
      await del.mutateAsync(confirm.id);
      notify("ok", "Clip verwijderd.");
      setConfirm(null);
    } catch (err) {
      notify("error", friendlyError(err));
    }
  }

  return (
    <>
      <PageHeader
        title="Clips"
        subtitle="Van ruwe montage tot gepost — sleep kaarten naar de volgende kolom."
        actions={
          <button
            className="btn-primary"
            onClick={() => {
              setEditClip(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Nieuwe clip
          </button>
        }
      />

      {isLoading ? (
        <LoadingState label="Clips laden…" />
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : clips.length === 0 ? (
        <EmptyState
          icon={<Scissors className="h-6 w-6" />}
          title="Nog geen clips op het bord"
          description="Zet de momenten die je uit je streams wil knippen op het bord. Verplaats ze van 'te knippen' tot 'gepost' terwijl je werkt."
          action={
            <button
              className="btn-primary"
              onClick={() => {
                setEditClip(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Eerste clip toevoegen
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {CLIP_STATUS_ORDER.map((status) => {
            const items = byStatus[status];
            const style = CLIP_STATUS[status];
            return (
              <section
                key={status}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverCol(status);
                }}
                onDragLeave={() => setOverCol((c) => (c === status ? null : c))}
                onDrop={() => {
                  const clip = clips.find((c) => c.id === dragId);
                  if (clip) move(clip, status);
                  setDragId(null);
                  setOverCol(null);
                }}
                className={cn(
                  "flex flex-col rounded-xl border bg-base-100/40 transition-colors",
                  overCol === status ? "border-signal/50 bg-signal-soft/40" : "border-hairline",
                )}
              >
                <div className="flex items-center justify-between border-b border-hairline px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2 w-2 rounded-full", style.dot)} />
                    <span className="text-sm font-medium text-ink">{style.label}</span>
                  </div>
                  <span className="font-mono text-[11px] text-ink-faint">{items.length}</span>
                </div>

                <div className="flex-1 space-y-2 p-2">
                  {items.length === 0 ? (
                    <p className="px-2 py-6 text-center text-[12px] text-ink-faint">
                      Sleep hier een clip naartoe
                    </p>
                  ) : (
                    items.map((clip) => (
                      <ClipCard
                        key={clip.id}
                        clip={clip}
                        sourceTitle={streamTitle(clip.source_stream_id)}
                        onDragStart={() => setDragId(clip.id)}
                        onEdit={() => {
                          setEditClip(clip);
                          setFormOpen(true);
                        }}
                        onDelete={() => setConfirm(clip)}
                        onMove={(dir) => {
                          const idx = CLIP_STATUS_ORDER.indexOf(clip.status);
                          const next = CLIP_STATUS_ORDER[idx + dir];
                          if (next) move(clip, next);
                        }}
                      />
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <ClipForm open={formOpen} onClose={() => setFormOpen(false)} edit={editClip} />
      <ConfirmDialog
        open={Boolean(confirm)}
        title="Clip verwijderen?"
        message={`"${confirm?.title}" wordt van het bord verwijderd.`}
        busy={del.isPending}
        onConfirm={remove}
        onClose={() => setConfirm(null)}
      />
    </>
  );
}

function ClipCard({
  clip,
  sourceTitle,
  onDragStart,
  onEdit,
  onDelete,
  onMove,
}: {
  clip: Clip;
  sourceTitle?: string;
  onDragStart: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onMove: (dir: -1 | 1) => void;
}) {
  const idx = CLIP_STATUS_ORDER.indexOf(clip.status);
  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="group cursor-grab rounded-lg border border-hairline bg-panel p-3 active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-[13.5px] font-medium leading-snug text-ink">{clip.title}</h4>
        <div className="flex shrink-0 gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            className="btn-ghost h-6 w-6 rounded-md p-0"
            onClick={onEdit}
            aria-label="Clip bewerken"
          >
            <Pencil className="h-3 w-3" />
          </button>
          <button
            className="btn-ghost h-6 w-6 rounded-md p-0 hover:text-live"
            onClick={onDelete}
            aria-label="Clip verwijderen"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      </div>

      {sourceTitle && (
        <p className="mt-1.5 flex items-center gap-1 truncate text-[11.5px] text-ink-faint">
          <Film className="h-3 w-3 shrink-0" />
          <span className="truncate">{sourceTitle}</span>
        </p>
      )}

      {clip.platforms.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {clip.platforms.map((p) => (
            <span
              key={p}
              className="rounded border border-hairline bg-base-300 px-1.5 py-0.5 font-mono text-[10px] text-ink-muted"
            >
              {p}
            </span>
          ))}
        </div>
      )}

      {clip.scheduled_at && (
        <p className="mt-2 flex items-center gap-1 font-mono text-[11px] text-ink-faint">
          <Clock className="h-3 w-3" />
          {fmtDateTime(clip.scheduled_at)}
        </p>
      )}

      {clip.link && (
        <a
          href={clip.link}
          target="_blank"
          rel="noreferrer"
          className="mt-2 flex items-center gap-1 truncate font-mono text-[11px] text-sky-400 hover:underline"
        >
          <ExternalLink className="h-3 w-3 shrink-0" />
          <span className="truncate">{clip.link}</span>
        </a>
      )}

      {/* Move controls (touch / keyboard friendly) */}
      <div className="mt-2.5 flex items-center justify-between border-t border-hairline pt-2">
        <button
          className="btn-ghost btn-sm h-6 px-1.5 disabled:opacity-30"
          onClick={() => onMove(-1)}
          disabled={idx === 0}
          aria-label="Naar vorige kolom"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
        <button
          className="btn-ghost btn-sm h-6 px-1.5 disabled:opacity-30"
          onClick={() => onMove(1)}
          disabled={idx === CLIP_STATUS_ORDER.length - 1}
          aria-label="Naar volgende kolom"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

function ClipForm({
  open,
  onClose,
  edit,
}: {
  open: boolean;
  onClose: () => void;
  edit: Clip | null;
}) {
  const create = useCreateClip();
  const update = useUpdateClip();
  const { data: streams = [] } = useStreams();
  const notify = useUi((s) => s.notify);

  const [title, setTitle] = useState("");
  const [sourceId, setSourceId] = useState("");
  const [status, setStatus] = useState<ClipStatus>("te knippen");
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [scheduledAt, setScheduledAt] = useState("");
  const [link, setLink] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setTitle(edit?.title ?? "");
    setSourceId(edit?.source_stream_id ?? "");
    setStatus(edit?.status ?? "te knippen");
    setPlatforms(edit?.platforms ?? []);
    setScheduledAt(edit?.scheduled_at ? edit.scheduled_at.slice(0, 16) : "");
    setLink(edit?.link ?? "");
  }, [open, edit]);

  const busy = create.isPending || update.isPending;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Geef de clip een titel.");
      return;
    }
    const payload = {
      title: title.trim(),
      source_stream_id: sourceId || null,
      status,
      platforms,
      scheduled_at: scheduledAt ? new Date(scheduledAt).toISOString() : null,
      link: link.trim() || null,
    };
    try {
      if (edit) await update.mutateAsync({ id: edit.id, patch: payload });
      else await create.mutateAsync(payload);
      notify("ok", edit ? "Clip bijgewerkt." : "Clip toegevoegd.");
      onClose();
    } catch (err) {
      setError(friendlyError(err));
    }
  }

  function togglePlatform(p: string) {
    setPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p],
    );
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={edit ? "Clip bewerken" : "Nieuwe clip"}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose} disabled={busy}>
            Annuleren
          </button>
          <button className="btn-primary" form="clip-form" type="submit" disabled={busy}>
            {edit ? "Wijzigingen opslaan" : "Clip opslaan"}
          </button>
        </>
      }
    >
      <form id="clip-form" onSubmit={submit} className="space-y-4">
        <FieldRow label="Titel" htmlFor="c-title">
          <TextInput
            id="c-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Bijv. 'De kaart die alles verandert'"
            autoFocus
          />
        </FieldRow>
        <FieldRow label="Bronstream" htmlFor="c-source" hint="Waar komt de clip vandaan?">
          <Select id="c-source" value={sourceId} onChange={(e) => setSourceId(e.target.value)}>
            <option value="">Geen bronstream</option>
            {streams.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </Select>
        </FieldRow>
        <div className="grid grid-cols-2 gap-3">
          <FieldRow label="Status" htmlFor="c-status">
            <Select
              id="c-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as ClipStatus)}
            >
              {CLIP_STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  {CLIP_STATUS[s].label}
                </option>
              ))}
            </Select>
          </FieldRow>
          <FieldRow label="Inplannen op" htmlFor="c-sched">
            <TextInput
              id="c-sched"
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
            />
          </FieldRow>
        </div>
        <FieldRow label="Platforms">
          <div className="flex flex-wrap gap-1.5">
            {CLIP_PLATFORMS.map((p) => {
              const active = platforms.includes(p);
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePlatform(p)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-[13px] transition-colors",
                    active
                      ? "border-signal/40 bg-signal-soft text-signal"
                      : "border-hairline bg-base-200 text-ink-muted hover:text-ink",
                  )}
                >
                  {p}
                </button>
              );
            })}
          </div>
        </FieldRow>
        <FieldRow label="Link" htmlFor="c-link" hint="Naar de gepubliceerde of geplande post.">
          <TextInput
            id="c-link"
            type="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://…"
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

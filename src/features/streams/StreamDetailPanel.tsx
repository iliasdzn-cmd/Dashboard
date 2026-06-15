import { useEffect, useState } from "react";
import {
  Pencil,
  Trash2,
  Clock,
  Calendar,
  Tv,
  Users,
  Save,
  Loader2,
  X,
} from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { Chip } from "@/components/ui/Chip";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { TextArea, TextInput, FieldRow } from "@/components/ui/Field";
import { PrepMeter } from "./PrepMeter";
import { StreamForm } from "./StreamForm";
import { useStreams, useUpdateStream, useDeleteStream } from "./api";
import { useUi } from "@/store/ui";
import { STREAM_STATUS, CONTACT_ROLE, DEFAULT_PREP } from "@/lib/domain";
import { fmtDateLong, fmtTime } from "@/lib/datetime";
import { friendlyError } from "@/lib/utils";
import type { StreamPrep, StreamRecap } from "@/types/db";

export function StreamDetailPanel() {
  const openStreamId = useUi((s) => s.openStreamId);
  const openStream = useUi((s) => s.openStream);
  const notify = useUi((s) => s.notify);

  const { data: streams = [] } = useStreams();
  const update = useUpdateStream();
  const del = useDeleteStream();

  const stream = streams.find((s) => s.id === openStreamId) ?? null;

  const [editing, setEditing] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [notes, setNotes] = useState("");
  const [recap, setRecap] = useState<StreamRecap>({});
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (stream) {
      setNotes(stream.notes ?? "");
      setRecap(stream.recap ?? {});
      setDirty(false);
    }
  }, [stream?.id, stream?.updated_at]);

  if (!openStreamId) return null;

  async function togglePrep(key: keyof StreamPrep, next: boolean) {
    if (!stream) return;
    const prep = { ...DEFAULT_PREP, ...stream.prep, [key]: next };
    try {
      await update.mutateAsync({ id: stream.id, patch: { prep } });
    } catch (err) {
      notify("error", friendlyError(err));
    }
  }

  async function saveNotesAndRecap() {
    if (!stream) return;
    try {
      await update.mutateAsync({
        id: stream.id,
        patch: { notes: notes.trim() || null, recap },
      });
      setDirty(false);
      notify("ok", "Opgeslagen.");
    } catch (err) {
      notify("error", friendlyError(err));
    }
  }

  async function confirmDelete() {
    if (!stream) return;
    try {
      await del.mutateAsync(stream.id);
      notify("ok", "Stream verwijderd.");
      setConfirmDel(false);
      openStream(null);
    } catch (err) {
      notify("error", friendlyError(err));
    }
  }

  const isDone = stream?.status === "afgerond";

  return (
    <>
      <Drawer
        open={Boolean(stream)}
        onClose={() => openStream(null)}
        ariaLabel="Streamdetails"
      >
        {stream && (
          <>
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-hairline px-5 py-4">
              <div className="min-w-0">
                <div className="mb-2 flex items-center gap-2">
                  <Chip style={STREAM_STATUS[stream.status]} />
                  {stream.platform && (
                    <span className="font-mono text-[11px] uppercase tracking-wide text-ink-faint">
                      {stream.platform}
                    </span>
                  )}
                </div>
                <h2 className="font-serif text-2xl leading-tight text-ink">
                  {stream.title}
                </h2>
                {stream.angle && (
                  <p className="mt-1 text-sm text-ink-muted">{stream.angle}</p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  className="btn-ghost h-8 w-8 rounded-lg p-0"
                  onClick={() => setEditing(true)}
                  aria-label="Stream bewerken"
                  title="Bewerken"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  className="btn-ghost h-8 w-8 rounded-lg p-0 hover:text-live"
                  onClick={() => setConfirmDel(true)}
                  aria-label="Stream verwijderen"
                  title="Verwijderen"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  className="btn-ghost h-8 w-8 rounded-lg p-0"
                  onClick={() => openStream(null)}
                  aria-label="Sluiten"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
              {/* Meta */}
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-ink-faint" />
                  <span className="capitalize">{fmtDateLong(stream.date)}</span>
                </span>
                {stream.start_time && (
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Clock className="h-4 w-4 text-ink-faint" />
                    {fmtTime(stream.start_time)}
                    {stream.duration_min ? ` · ${stream.duration_min} min` : ""}
                  </span>
                )}
                {stream.platform && (
                  <span className="inline-flex items-center gap-1.5">
                    <Tv className="h-4 w-4 text-ink-faint" />
                    {stream.platform}
                  </span>
                )}
              </div>

              {/* Contacts */}
              <section>
                <div className="mb-2 flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-ink-faint" />
                  <span className="mono-label">Met wie</span>
                </div>
                {stream.contacts.length === 0 ? (
                  <p className="text-sm text-ink-faint">
                    Nog niemand gekoppeld.{" "}
                    <button
                      className="text-signal hover:underline"
                      onClick={() => setEditing(true)}
                    >
                      Voeg contacten toe
                    </button>
                    .
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {stream.contacts.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center gap-2 rounded-lg border border-hairline bg-base-200 px-2.5 py-1.5"
                      >
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-base-400 font-mono text-[10px] uppercase text-signal">
                          {c.name.slice(0, 2)}
                        </div>
                        <div className="leading-tight">
                          <div className="text-[13px] text-ink">{c.name}</div>
                          {c.handle && (
                            <div className="font-mono text-[11px] text-ink-faint">
                              {c.handle}
                            </div>
                          )}
                        </div>
                        <Chip style={CONTACT_ROLE[c.role]} withDot={false} className="ml-1" />
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Prep meter */}
              <section className="panel-raised p-4">
                <PrepMeter prep={{ ...DEFAULT_PREP, ...stream.prep }} onToggle={togglePrep} />
              </section>

              {/* Briefing */}
              {stream.briefing && (
                <section>
                  <span className="mono-label mb-2 block">Briefing</span>
                  <div className="whitespace-pre-wrap rounded-lg border border-hairline bg-base-100 p-3 text-sm leading-relaxed text-ink-muted">
                    {stream.briefing}
                  </div>
                </section>
              )}

              {/* Notes */}
              <section>
                <span className="mono-label mb-2 block">Losse notities</span>
                <TextArea
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="Snelle aantekeningen tijdens de voorbereiding…"
                />
              </section>

              {/* Recap */}
              <section className="panel-raised p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="mono-label">Terugblik</span>
                  {!isDone && (
                    <span className="text-[11px] text-ink-faint">
                      Vul in na afloop
                    </span>
                  )}
                </div>
                <div className="space-y-3">
                  <FieldRow label="Piek aantal kijkers">
                    <TextInput
                      type="number"
                      min={0}
                      value={recap.peak_viewers ?? ""}
                      onChange={(e) => {
                        setRecap((r) => ({
                          ...r,
                          peak_viewers: e.target.value ? Number(e.target.value) : null,
                        }));
                        setDirty(true);
                      }}
                      placeholder="Bijv. 1240"
                    />
                  </FieldRow>
                  <FieldRow label="Wat werkte goed">
                    <TextArea
                      value={recap.what_worked ?? ""}
                      onChange={(e) => {
                        setRecap((r) => ({ ...r, what_worked: e.target.value }));
                        setDirty(true);
                      }}
                      placeholder="Sterke segmenten, momentum, reacties…"
                      className="min-h-[70px]"
                    />
                  </FieldRow>
                  <FieldRow label="Clips eruit te halen">
                    <TextArea
                      value={recap.clips_todo ?? ""}
                      onChange={(e) => {
                        setRecap((r) => ({ ...r, clips_todo: e.target.value }));
                        setDirty(true);
                      }}
                      placeholder="Tijdstempels en momenten voor clips…"
                      className="min-h-[70px]"
                    />
                  </FieldRow>
                </div>
              </section>
            </div>

            {/* Footer save bar */}
            <div className="flex items-center justify-between gap-2 border-t border-hairline px-5 py-3.5">
              <span className="text-xs text-ink-faint">
                {dirty ? "Niet-opgeslagen wijzigingen" : "Alles opgeslagen"}
              </span>
              <button
                className="btn-primary"
                onClick={saveNotesAndRecap}
                disabled={!dirty || update.isPending}
              >
                {update.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Notities &amp; terugblik opslaan
              </button>
            </div>
          </>
        )}
      </Drawer>

      {stream && (
        <StreamForm
          open={editing}
          onClose={() => setEditing(false)}
          edit={stream}
        />
      )}

      <ConfirmDialog
        open={confirmDel}
        title="Stream verwijderen?"
        message={`"${stream?.title}" wordt definitief verwijderd. Gekoppelde clips blijven bestaan maar verliezen hun bronstream.`}
        busy={del.isPending}
        onConfirm={confirmDelete}
        onClose={() => setConfirmDel(false)}
      />
    </>
  );
}

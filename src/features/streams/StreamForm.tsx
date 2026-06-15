import { useEffect, useMemo, useState } from "react";
import { Loader2, Check } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { FieldRow, TextInput, TextArea, Select } from "@/components/ui/Field";
import { useContacts } from "@/features/contacts/api";
import { useTemplates } from "@/features/templates/api";
import {
  useCreateStream,
  useUpdateStream,
  useSetStreamContacts,
} from "./api";
import { useUi } from "@/store/ui";
import { friendlyError, cn } from "@/lib/utils";
import { todayISO } from "@/lib/datetime";
import { STREAM_STATUS, STREAM_STATUS_ORDER, CONTACT_ROLE } from "@/lib/domain";
import type { StreamWithContacts, StreamStatus } from "@/types/db";

export interface StreamFormPrefill {
  title?: string;
  angle?: string;
  briefing?: string;
  date?: string;
}

export function StreamForm({
  open,
  onClose,
  edit,
  prefill,
}: {
  open: boolean;
  onClose: () => void;
  edit?: StreamWithContacts | null;
  prefill?: StreamFormPrefill;
}) {
  const { data: contacts = [] } = useContacts();
  const { data: templates = [] } = useTemplates();
  const create = useCreateStream();
  const update = useUpdateStream();
  const setStreamContacts = useSetStreamContacts();
  const notify = useUi((s) => s.notify);

  const [title, setTitle] = useState("");
  const [angle, setAngle] = useState("");
  const [date, setDate] = useState(todayISO());
  const [startTime, setStartTime] = useState("");
  const [duration, setDuration] = useState("");
  const [status, setStatus] = useState<StreamStatus>("gepland");
  const [platform, setPlatform] = useState("Kick");
  const [formatId, setFormatId] = useState<string>("");
  const [briefing, setBriefing] = useState("");
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Seed the form whenever it opens (edit, prefill, or blank).
  useEffect(() => {
    if (!open) return;
    setError(null);
    if (edit) {
      setTitle(edit.title);
      setAngle(edit.angle ?? "");
      setDate(edit.date);
      setStartTime(edit.start_time?.slice(0, 5) ?? "");
      setDuration(edit.duration_min ? String(edit.duration_min) : "");
      setStatus(edit.status);
      setPlatform(edit.platform ?? "Kick");
      setFormatId(edit.format_id ?? "");
      setBriefing(edit.briefing ?? "");
      setSelectedContacts(edit.contacts.map((c) => c.id));
    } else {
      setTitle(prefill?.title ?? "");
      setAngle(prefill?.angle ?? "");
      setDate(prefill?.date ?? todayISO());
      setStartTime("");
      setDuration("");
      setStatus("gepland");
      setPlatform("Kick");
      setFormatId("");
      setBriefing(prefill?.briefing ?? "");
      setSelectedContacts([]);
    }
  }, [open, edit, prefill]);

  // Applying a template fills the briefing outline if empty.
  function applyTemplate(id: string) {
    setFormatId(id);
    const tpl = templates.find((t) => t.id === id);
    if (tpl && !briefing.trim()) {
      setBriefing(tpl.briefing_outline);
    }
  }

  const busy = create.isPending || update.isPending || setStreamContacts.isPending;

  const grouped = useMemo(() => contacts, [contacts]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Geef de stream een titel zodat je 'm terugvindt.");
      return;
    }
    setError(null);

    const payload = {
      title: title.trim(),
      angle: angle.trim() || null,
      date,
      start_time: startTime || null,
      duration_min: duration ? Number(duration) : null,
      status,
      platform: platform.trim() || null,
      format_id: formatId || null,
      briefing: briefing.trim() || null,
    };

    try {
      let streamId = edit?.id;
      if (edit) {
        await update.mutateAsync({ id: edit.id, patch: payload });
      } else {
        const created = await create.mutateAsync(payload);
        streamId = created.id;
      }
      if (streamId) {
        await setStreamContacts.mutateAsync({
          streamId,
          contactIds: selectedContacts,
        });
      }
      notify("ok", edit ? "Stream bijgewerkt." : "Stream ingepland.");
      onClose();
    } catch (err) {
      setError(friendlyError(err));
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={edit ? "Stream bewerken" : "Nieuwe stream inplannen"}
      description={
        edit
          ? "Pas de details van deze uitzending aan."
          : "Plan een nieuwe uitzending in — eventueel vanuit een format-sjabloon."
      }
      size="lg"
      footer={
        <>
          <button className="btn-ghost" onClick={onClose} disabled={busy}>
            Annuleren
          </button>
          <button className="btn-primary" form="stream-form" type="submit" disabled={busy}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {edit ? "Wijzigingen opslaan" : "Stream opslaan"}
          </button>
        </>
      }
    >
      <form id="stream-form" onSubmit={onSubmit} className="space-y-4">
        {!edit && templates.length > 0 && (
          <FieldRow label="Format-sjabloon" hint="Vult de briefing-opzet alvast in.">
            <Select value={formatId} onChange={(e) => applyTemplate(e.target.value)}>
              <option value="">Geen — vrije stream</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </Select>
          </FieldRow>
        )}

        <FieldRow label="Onderwerp" htmlFor="s-title">
          <TextInput
            id="s-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Bijv. Escalatie Rode Zee — wat nu?"
            autoFocus
          />
        </FieldRow>

        <FieldRow label="Hoek / insteek" htmlFor="s-angle" hint="De invalshoek die je pakt.">
          <TextInput
            id="s-angle"
            value={angle}
            onChange={(e) => setAngle(e.target.value)}
            placeholder="Bijv. Wat betekent dit voor NAVO-bevoorrading?"
          />
        </FieldRow>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <FieldRow label="Datum" htmlFor="s-date">
            <TextInput
              id="s-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </FieldRow>
          <FieldRow label="Starttijd" htmlFor="s-time">
            <TextInput
              id="s-time"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </FieldRow>
          <FieldRow label="Duur (min)" htmlFor="s-dur">
            <TextInput
              id="s-dur"
              type="number"
              min={0}
              step={15}
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="120"
            />
          </FieldRow>
          <FieldRow label="Platform" htmlFor="s-platform">
            <TextInput
              id="s-platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              placeholder="Kick"
            />
          </FieldRow>
        </div>

        <FieldRow label="Status" htmlFor="s-status">
          <Select
            id="s-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as StreamStatus)}
          >
            {STREAM_STATUS_ORDER.map((s) => (
              <option key={s} value={s}>
                {STREAM_STATUS[s].label}
              </option>
            ))}
          </Select>
        </FieldRow>

        {/* Contact picker — "met wie" */}
        <FieldRow label="Met wie" hint="Koppel co-hosts, gasten of analisten.">
          {grouped.length === 0 ? (
            <p className="rounded-lg border border-dashed border-hairline bg-base-100/40 px-3 py-2.5 text-sm text-ink-faint">
              Nog geen contacten. Voeg ze toe onder Contacten.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {grouped.map((c) => {
                const active = selectedContacts.includes(c.id);
                return (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() =>
                      setSelectedContacts((prev) =>
                        active ? prev.filter((id) => id !== c.id) : [...prev, c.id],
                      )
                    }
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[13px] transition-colors",
                      active
                        ? "border-signal/40 bg-signal-soft text-signal"
                        : "border-hairline bg-base-200 text-ink-muted hover:text-ink",
                    )}
                  >
                    {active && <Check className="h-3 w-3" />}
                    {c.name}
                    <span className="text-[11px] opacity-70">
                      {CONTACT_ROLE[c.role].label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </FieldRow>

        <FieldRow label="Briefing" htmlFor="s-briefing">
          <TextArea
            id="s-briefing"
            value={briefing}
            onChange={(e) => setBriefing(e.target.value)}
            placeholder="Kernpunten, bronnen, talking points…"
            className="min-h-[120px]"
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

import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Plus,
  Pencil,
  Trash2,
  AtSign,
  Phone,
  CalendarClock,
  History,
  Search,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { Chip } from "@/components/ui/Chip";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FieldRow, TextInput, TextArea, Select } from "@/components/ui/Field";
import {
  useContacts,
  useCreateContact,
  useUpdateContact,
  useDeleteContact,
} from "@/features/contacts/api";
import { CONTACT_ROLE, CONTACT_ROLE_ORDER } from "@/lib/domain";
import { useUi } from "@/store/ui";
import { friendlyError } from "@/lib/utils";
import type { Contact, ContactRole } from "@/types/db";

export function ContactenPage() {
  const { data: contacts = [], isLoading, isError, error, refetch } = useContacts();
  const del = useDeleteContact();
  const notify = useUi((s) => s.notify);

  const [formOpen, setFormOpen] = useState(false);
  const [edit, setEdit] = useState<Contact | null>(null);
  const [confirm, setConfirm] = useState<Contact | null>(null);
  const [q, setQ] = useState("");

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return contacts;
    return contacts.filter((c) =>
      [c.name, c.handle, c.platform, c.contact_info]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(needle)),
    );
  }, [contacts, q]);

  async function remove() {
    if (!confirm) return;
    try {
      await del.mutateAsync(confirm.id);
      notify("ok", "Contact verwijderd.");
      setConfirm(null);
    } catch (err) {
      notify("error", friendlyError(err));
    }
  }

  return (
    <>
      <PageHeader
        title="Contacten"
        subtitle="Iedereen met wie je streamt — co-hosts, gasten en analisten."
        actions={
          <button
            className="btn-primary"
            onClick={() => {
              setEdit(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Nieuw contact
          </button>
        }
      />

      {contacts.length > 0 && (
        <div className="relative mb-4 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <TextInput
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Zoek op naam, handle of platform…"
            className="pl-9"
          />
        </div>
      )}

      {isLoading ? (
        <LoadingState label="Contacten laden…" />
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : contacts.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="Je contactenboek is nog leeg"
          description="Voeg de mensen toe met wie je streamt. Dan koppel je ze in één klik aan een uitzending en zie je hun beschikbaarheid en historie."
          action={
            <button
              className="btn-primary"
              onClick={() => {
                setEdit(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Eerste contact toevoegen
            </button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState title="Geen contacten gevonden" description={`Niets voor "${q}".`} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((c) => (
            <article key={c.id} className="panel flex flex-col p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-base-300 font-mono text-sm uppercase text-signal">
                    {c.name.slice(0, 2)}
                  </div>
                  <div>
                    <h3 className="font-medium text-ink">{c.name}</h3>
                    <Chip style={CONTACT_ROLE[c.role]} className="mt-1" />
                  </div>
                </div>
                <div className="flex gap-0.5">
                  <button
                    className="btn-ghost h-7 w-7 rounded-lg p-0"
                    onClick={() => {
                      setEdit(c);
                      setFormOpen(true);
                    }}
                    aria-label="Bewerken"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    className="btn-ghost h-7 w-7 rounded-lg p-0 hover:text-live"
                    onClick={() => setConfirm(c)}
                    aria-label="Verwijderen"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-3 space-y-1.5 text-[13px] text-ink-muted">
                {c.handle && (
                  <p className="flex items-center gap-2">
                    <AtSign className="h-3.5 w-3.5 text-ink-faint" />
                    <span className="font-mono">{c.handle}</span>
                    {c.platform && <span className="text-ink-faint">· {c.platform}</span>}
                  </p>
                )}
                {c.contact_info && (
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-ink-faint" />
                    {c.contact_info}
                  </p>
                )}
                {c.availability_notes && (
                  <p className="flex items-start gap-2">
                    <CalendarClock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-faint" />
                    {c.availability_notes}
                  </p>
                )}
                {c.history && (
                  <p className="flex items-start gap-2">
                    <History className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-faint" />
                    {c.history}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <ContactForm open={formOpen} onClose={() => setFormOpen(false)} edit={edit} />
      <ConfirmDialog
        open={Boolean(confirm)}
        title="Contact verwijderen?"
        message={`"${confirm?.name}" wordt verwijderd en losgekoppeld van alle streams.`}
        busy={del.isPending}
        onConfirm={remove}
        onClose={() => setConfirm(null)}
      />
    </>
  );
}

function ContactForm({
  open,
  onClose,
  edit,
}: {
  open: boolean;
  onClose: () => void;
  edit: Contact | null;
}) {
  const create = useCreateContact();
  const update = useUpdateContact();
  const notify = useUi((s) => s.notify);

  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [platform, setPlatform] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [role, setRole] = useState<ContactRole>("gast");
  const [availability, setAvailability] = useState("");
  const [history, setHistory] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setName(edit?.name ?? "");
    setHandle(edit?.handle ?? "");
    setPlatform(edit?.platform ?? "");
    setContactInfo(edit?.contact_info ?? "");
    setRole(edit?.role ?? "gast");
    setAvailability(edit?.availability_notes ?? "");
    setHistory(edit?.history ?? "");
  }, [open, edit]);

  const busy = create.isPending || update.isPending;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Vul minstens een naam in.");
      return;
    }
    const payload = {
      name: name.trim(),
      handle: handle.trim() || null,
      platform: platform.trim() || null,
      contact_info: contactInfo.trim() || null,
      role,
      availability_notes: availability.trim() || null,
      history: history.trim() || null,
    };
    try {
      if (edit) await update.mutateAsync({ id: edit.id, patch: payload });
      else await create.mutateAsync(payload);
      notify("ok", edit ? "Contact bijgewerkt." : "Contact toegevoegd.");
      onClose();
    } catch (err) {
      setError(friendlyError(err));
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={edit ? "Contact bewerken" : "Nieuw contact"}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose} disabled={busy}>
            Annuleren
          </button>
          <button className="btn-primary" form="contact-form" type="submit" disabled={busy}>
            {edit ? "Wijzigingen opslaan" : "Contact opslaan"}
          </button>
        </>
      }
    >
      <form id="contact-form" onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <FieldRow label="Naam" htmlFor="ct-name">
            <TextInput
              id="ct-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Volledige naam"
              autoFocus
            />
          </FieldRow>
          <FieldRow label="Rol" htmlFor="ct-role">
            <Select
              id="ct-role"
              value={role}
              onChange={(e) => setRole(e.target.value as ContactRole)}
            >
              {CONTACT_ROLE_ORDER.map((r) => (
                <option key={r} value={r}>
                  {CONTACT_ROLE[r].label}
                </option>
              ))}
            </Select>
          </FieldRow>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FieldRow label="Handle" htmlFor="ct-handle">
            <TextInput
              id="ct-handle"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="@gebruikersnaam"
            />
          </FieldRow>
          <FieldRow label="Platform" htmlFor="ct-platform">
            <TextInput
              id="ct-platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              placeholder="X / Telegram / …"
            />
          </FieldRow>
        </div>
        <FieldRow label="Hoe te bereiken" htmlFor="ct-info">
          <TextInput
            id="ct-info"
            value={contactInfo}
            onChange={(e) => setContactInfo(e.target.value)}
            placeholder="E-mail, telefoon of DM-voorkeur"
          />
        </FieldRow>
        <FieldRow label="Beschikbaarheid" htmlFor="ct-avail">
          <TextArea
            id="ct-avail"
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            placeholder="Bijv. doordeweeks na 20:00, niet op vrijdag…"
            className="min-h-[70px]"
          />
        </FieldRow>
        <FieldRow label="Samenwerkingshistorie" htmlFor="ct-hist">
          <TextArea
            id="ct-hist"
            value={history}
            onChange={(e) => setHistory(e.target.value)}
            placeholder="Eerdere streams, hoe het ging, afspraken…"
            className="min-h-[70px]"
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

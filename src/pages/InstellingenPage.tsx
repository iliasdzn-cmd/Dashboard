import { useEffect, useState } from "react";
import { LayoutTemplate, Plus, Pencil, Trash2, ListChecks } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FieldRow, TextInput, TextArea } from "@/components/ui/Field";
import { TagInput } from "@/components/ui/TagInput";
import {
  useTemplates,
  useCreateTemplate,
  useUpdateTemplate,
  useDeleteTemplate,
} from "@/features/templates/api";
import { useAuth } from "@/auth/AuthProvider";
import { useUi } from "@/store/ui";
import { friendlyError } from "@/lib/utils";
import type { FormatTemplate } from "@/types/db";

export function InstellingenPage() {
  const { user } = useAuth();
  const { data: templates = [], isLoading, isError, error, refetch } = useTemplates();
  const del = useDeleteTemplate();
  const notify = useUi((s) => s.notify);

  const [formOpen, setFormOpen] = useState(false);
  const [edit, setEdit] = useState<FormatTemplate | null>(null);
  const [confirm, setConfirm] = useState<FormatTemplate | null>(null);

  async function remove() {
    if (!confirm) return;
    try {
      await del.mutateAsync(confirm.id);
      notify("ok", "Sjabloon verwijderd.");
      setConfirm(null);
    } catch (err) {
      notify("error", friendlyError(err));
    }
  }

  return (
    <>
      <PageHeader
        title="Instellingen"
        subtitle="Beheer je format-sjablonen en accountgegevens."
      />

      {/* Account */}
      <section className="panel mb-6 p-5">
        <h3 className="mono-label mb-3">Account</h3>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-base-300 font-mono text-sm uppercase text-signal">
            {(user?.email ?? "?").slice(0, 2)}
          </div>
          <div>
            <p className="text-sm text-ink">{user?.email}</p>
            <p className="font-mono text-[11px] uppercase tracking-wide text-ink-faint">
              Ingelogd · alleen jouw data
            </p>
          </div>
        </div>
      </section>

      {/* Templates */}
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h3 className="font-serif text-xl text-ink">Format-sjablonen</h3>
          <p className="mt-0.5 text-sm text-ink-muted">
            Blauwdrukken voor je streams — checklist en briefing-opzet.
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={() => {
            setEdit(null);
            setFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Nieuw sjabloon
        </button>
      </div>

      {isLoading ? (
        <LoadingState label="Sjablonen laden…" />
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : templates.length === 0 ? (
        <EmptyState
          icon={<LayoutTemplate className="h-6 w-6" />}
          title="Nog geen sjablonen"
          description="Maak een format-sjabloon voor terugkerende streamtypes. Bij het inplannen kies je 'm en is je briefing-opzet meteen klaar."
          action={
            <button
              className="btn-primary"
              onClick={() => {
                setEdit(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Eerste sjabloon maken
            </button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {templates.map((t) => (
            <article key={t.id} className="panel p-4">
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-medium text-ink">{t.name}</h4>
                <div className="flex gap-0.5">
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

              {t.default_checklist.length > 0 && (
                <div className="mt-3">
                  <p className="mb-1.5 flex items-center gap-1.5 text-[12px] text-ink-faint">
                    <ListChecks className="h-3.5 w-3.5" />
                    Checklist
                  </p>
                  <ul className="space-y-1">
                    {t.default_checklist.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-[13px] text-ink-muted">
                        <span className="h-1.5 w-1.5 rounded-full bg-signal/60" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {t.briefing_outline && (
                <p className="mt-3 line-clamp-3 whitespace-pre-wrap rounded-lg border border-hairline bg-base-100 p-2.5 text-[12.5px] leading-relaxed text-ink-muted">
                  {t.briefing_outline}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      <TemplateForm open={formOpen} onClose={() => setFormOpen(false)} edit={edit} />
      <ConfirmDialog
        open={Boolean(confirm)}
        title="Sjabloon verwijderen?"
        message={`"${confirm?.name}" wordt verwijderd. Bestaande streams blijven ongewijzigd.`}
        busy={del.isPending}
        onConfirm={remove}
        onClose={() => setConfirm(null)}
      />
    </>
  );
}

function TemplateForm({
  open,
  onClose,
  edit,
}: {
  open: boolean;
  onClose: () => void;
  edit: FormatTemplate | null;
}) {
  const create = useCreateTemplate();
  const update = useUpdateTemplate();
  const notify = useUi((s) => s.notify);

  const [name, setName] = useState("");
  const [checklist, setChecklist] = useState<string[]>([]);
  const [outline, setOutline] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setName(edit?.name ?? "");
    setChecklist(edit?.default_checklist ?? []);
    setOutline(edit?.briefing_outline ?? "");
  }, [open, edit]);

  const busy = create.isPending || update.isPending;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Geef het sjabloon een naam.");
      return;
    }
    const payload = {
      name: name.trim(),
      default_checklist: checklist,
      briefing_outline: outline,
    };
    try {
      if (edit) await update.mutateAsync({ id: edit.id, patch: payload });
      else await create.mutateAsync(payload);
      notify("ok", edit ? "Sjabloon bijgewerkt." : "Sjabloon opgeslagen.");
      onClose();
    } catch (err) {
      setError(friendlyError(err));
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={edit ? "Sjabloon bewerken" : "Nieuw format-sjabloon"}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose} disabled={busy}>
            Annuleren
          </button>
          <button className="btn-primary" form="tpl-form" type="submit" disabled={busy}>
            {edit ? "Wijzigingen opslaan" : "Sjabloon opslaan"}
          </button>
        </>
      }
    >
      <form id="tpl-form" onSubmit={submit} className="space-y-4">
        <FieldRow label="Naam" htmlFor="tp-name">
          <TextInput
            id="tp-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Bijv. Wekelijkse briefing"
            autoFocus
          />
        </FieldRow>
        <FieldRow label="Standaard checklist" hint="Eén item per regel — Enter om toe te voegen.">
          <TagInput
            value={checklist}
            onChange={setChecklist}
            placeholder="Bijv. Bronnen verzamelen"
          />
        </FieldRow>
        <FieldRow label="Briefing-opzet" htmlFor="tp-outline" hint="Wordt voorgevuld bij nieuwe streams.">
          <TextArea
            id="tp-outline"
            value={outline}
            onChange={(e) => setOutline(e.target.value)}
            placeholder={"1. Opening & context\n2. Kern\n3. Analyse\n4. Q&A"}
            className="min-h-[140px] font-mono text-[13px]"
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

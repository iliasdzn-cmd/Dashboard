import { ServerCog } from "lucide-react";

// Shown when VITE_SUPABASE_* env vars are absent — turns a blank white screen
// into actionable setup instructions.
export function ConfigMissing() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="panel w-full max-w-lg p-7">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-signal/30 bg-signal-soft text-signal">
          <ServerCog className="h-5 w-5" />
        </div>
        <h1 className="mb-2 font-serif text-2xl text-ink">
          Supabase is nog niet gekoppeld
        </h1>
        <p className="mb-4 text-sm leading-relaxed text-ink-muted">
          De app kan niet met de database praten omdat de verbindingsgegevens
          ontbreken. Zet de twee variabelen hieronder in een{" "}
          <code className="rounded bg-base-300 px-1.5 py-0.5 font-mono text-[12px] text-ink">
            .env
          </code>{" "}
          bestand (lokaal) of in je Vercel-projectinstellingen, en herstart.
        </p>
        <pre className="overflow-x-auto rounded-lg border border-hairline bg-base-100 p-3 font-mono text-[12.5px] leading-relaxed text-ink-muted">
{`VITE_SUPABASE_URL=https://jouw-project.supabase.co
VITE_SUPABASE_ANON_KEY=jouw-anon-public-key`}
        </pre>
        <p className="mt-4 text-xs text-ink-faint">
          Je vindt deze waarden in Supabase onder Project Settings → API.
        </p>
      </div>
    </div>
  );
}

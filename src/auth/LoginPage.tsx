import { useState, type FormEvent } from "react";
import { Radio, Loader2, PlayCircle } from "lucide-react";
import { supabase, isDemo } from "@/lib/supabase";
import { friendlyError } from "@/lib/utils";
import { FieldRow, TextInput } from "@/components/ui/Field";

type Mode = "login" | "signup";

export function LoginPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  // No backend configured → offer a one-click demo instead of a dead end.
  if (isDemo) return <DemoGate />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (!data.session) {
          setInfo(
            "Account aangemaakt. Check je inbox om je e-mailadres te bevestigen, daarna kun je inloggen.",
          );
        }
      }
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-signal/30 bg-signal-soft text-signal">
            <Radio className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-3xl text-ink">Command Center</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Je situatiekamer voor alles rond de stream.
          </p>
        </div>

        <div className="panel p-6">
          {/* Mode toggle */}
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg border border-hairline bg-base-100 p-1">
            {(["login", "signup"] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setError(null);
                  setInfo(null);
                }}
                className={
                  "rounded-md px-3 py-1.5 text-sm font-medium transition-colors " +
                  (mode === m
                    ? "bg-signal-soft text-signal"
                    : "text-ink-muted hover:text-ink")
                }
              >
                {m === "login" ? "Inloggen" : "Account aanmaken"}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <FieldRow label="E-mailadres" htmlFor="email">
              <TextInput
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jij@voorbeeld.nl"
              />
            </FieldRow>
            <FieldRow
              label="Wachtwoord"
              htmlFor="password"
              hint={mode === "signup" ? "Minimaal 6 tekens." : undefined}
            >
              <TextInput
                id="password"
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </FieldRow>

            {error && (
              <div className="rounded-lg border border-live/30 bg-live/10 px-3 py-2 text-sm text-red-200">
                {error}
              </div>
            )}
            {info && (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
                {info}
              </div>
            )}

            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "login" ? "Inloggen" : "Account aanmaken"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint">
          Alleen jij ziet jouw data
        </p>
      </div>
    </div>
  );
}

// Shown when no Supabase backend is configured: enter a fully clickable demo
// loaded with example data. Nothing is saved to a server.
function DemoGate() {
  const [busy, setBusy] = useState(false);

  async function enter() {
    setBusy(true);
    // The demo client accepts any credentials and returns a session.
    await supabase.auth.signInWithPassword({ email: "demo", password: "demo" } as never);
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-signal/30 bg-signal-soft text-signal">
            <Radio className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-3xl text-ink">Command Center</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Je situatiekamer voor alles rond de stream.
          </p>
        </div>

        <div className="panel p-6 text-center">
          <span className="chip border-signal/30 bg-signal-soft text-signal">Demo-modus</span>
          <p className="mt-4 text-sm leading-relaxed text-ink-muted">
            Er is geen database gekoppeld, dus je bekijkt een demo met
            voorbeelddata. Klik gerust overal doorheen — je kunt streams,
            clips, taken en notities aanmaken en bewerken. Wijzigingen blijven
            in dit browservenster en worden niet bewaard.
          </p>
          <button className="btn-primary mt-5 w-full" onClick={enter} disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlayCircle className="h-4 w-4" />}
            Demo openen
          </button>
        </div>

        <p className="mt-6 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint">
          Koppel later Supabase voor echte opslag
        </p>
      </div>
    </div>
  );
}

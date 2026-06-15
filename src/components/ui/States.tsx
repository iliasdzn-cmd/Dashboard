import type { ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Spinner } from "./Spinner";
import { friendlyError } from "@/lib/utils";

// Loading ---------------------------------------------------------------------
export function LoadingState({ label = "Laden…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-ink-muted">
      <Spinner />
      <span className="text-sm">{label}</span>
    </div>
  );
}

// Error -----------------------------------------------------------------------
export function ErrorState({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry?: () => void;
}) {
  return (
    <div className="panel mx-auto my-10 max-w-md p-6 text-center">
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-live/10 text-live">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h3 className="mb-1 font-serif text-xl text-ink">Dat liep mis</h3>
      <p className="mb-4 text-sm text-ink-muted">{friendlyError(error)}</p>
      {onRetry && (
        <button className="btn-secondary mx-auto" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" />
          Opnieuw proberen
        </button>
      )}
    </div>
  );
}

// Empty -----------------------------------------------------------------------
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-hairline bg-base-100/40 px-6 py-14 text-center">
      {icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-hairline bg-panel-raised text-signal">
          {icon}
        </div>
      )}
      <h3 className="mb-1.5 font-serif text-xl text-ink">{title}</h3>
      {description && (
        <p className="mb-5 max-w-sm text-sm leading-relaxed text-ink-muted">
          {description}
        </p>
      )}
      {action}
    </div>
  );
}

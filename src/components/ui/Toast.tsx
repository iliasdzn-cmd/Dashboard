import { useEffect } from "react";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { useUi } from "@/store/ui";
import { cn } from "@/lib/utils";

export function Toaster() {
  const toast = useUi((s) => s.toast);
  const clearToast = useUi((s) => s.clearToast);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clearToast, 3800);
    return () => clearTimeout(t);
  }, [toast, clearToast]);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 z-[60] -translate-x-1/2 sm:bottom-6"
    >
      <div
        className={cn(
          "flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-sm shadow-pop animate-slide-in",
          toast.kind === "ok"
            ? "border-emerald-500/30 bg-panel-raised text-emerald-200"
            : "border-live/40 bg-panel-raised text-red-200",
        )}
      >
        {toast.kind === "ok" ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
        ) : (
          <AlertTriangle className="h-4 w-4 text-live" />
        )}
        {toast.message}
      </div>
    </div>
  );
}

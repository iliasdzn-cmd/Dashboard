import { type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { Menu, FlaskConical } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { NAV } from "./nav";
import { useUi } from "@/store/ui";
import { todayISO } from "@/lib/datetime";
import { fmtDateLong } from "@/lib/datetime";
import { isDemo } from "@/lib/supabase";

export function Shell({ children }: { children: ReactNode }) {
  const setSidebarOpen = useUi((s) => s.setSidebarOpen);
  const { pathname } = useLocation();
  const current =
    NAV.find((n) => (n.end ? n.to === pathname : pathname.startsWith(n.to) && n.to !== "/")) ??
    NAV[0];

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="lg:pl-[248px]">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-hairline bg-base/80 px-4 backdrop-blur sm:px-6">
          <button
            className="btn-ghost h-9 w-9 rounded-lg p-0 lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Menu openen"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-baseline gap-3">
            <h1 className="font-serif text-lg text-ink">{current.label}</h1>
            <span className="hidden font-mono text-xs capitalize text-ink-faint sm:inline">
              {fmtDateLong(todayISO())}
            </span>
          </div>

          {isDemo && (
            <span
              className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-signal/30 bg-signal-soft px-2.5 py-1 text-[11.5px] font-medium text-signal"
              title="Demo-modus — wijzigingen worden niet bewaard"
            >
              <FlaskConical className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Demo-modus</span>
            </span>
          )}
        </header>

        <main className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

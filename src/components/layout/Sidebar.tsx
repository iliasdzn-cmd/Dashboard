import { NavLink } from "react-router-dom";
import { Radio, LogOut, X } from "lucide-react";
import { NAV } from "./nav";
import { useAuth } from "@/auth/AuthProvider";
import { useUi } from "@/store/ui";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const { user, signOut } = useAuth();
  const sidebarOpen = useUi((s) => s.sidebarOpen);
  const setSidebarOpen = useUi((s) => s.setSidebarOpen);

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-30 bg-black/60 backdrop-blur-sm transition-opacity lg:hidden",
          sidebarOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setSidebarOpen(false)}
        aria-hidden
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col border-r border-hairline bg-base-50/95 backdrop-blur transition-transform lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-5 pb-4 pt-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-signal/30 bg-signal-soft text-signal">
              <Radio className="h-4.5 w-4.5" />
            </div>
            <div className="leading-tight">
              <div className="font-serif text-[17px] text-ink">Command Center</div>
              <div className="mono-label">Stream HQ</div>
            </div>
          </div>
          <button
            className="btn-ghost h-8 w-8 rounded-lg p-0 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Menu sluiten"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-signal-soft text-signal"
                    : "text-ink-muted hover:bg-base-200 hover:text-ink",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn(
                      "h-4.5 w-4.5 shrink-0",
                      isActive ? "text-signal" : "text-ink-faint group-hover:text-ink-muted",
                    )}
                  />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="border-t border-hairline p-3">
          <div className="flex items-center gap-3 rounded-lg px-2 py-1.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-base-300 font-mono text-xs uppercase text-signal">
              {(user?.email ?? "?").slice(0, 2)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] text-ink">{user?.email}</div>
              <div className="mono-label">Ingelogd</div>
            </div>
            <button
              className="btn-ghost h-8 w-8 rounded-lg p-0"
              onClick={signOut}
              aria-label="Uitloggen"
              title="Uitloggen"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

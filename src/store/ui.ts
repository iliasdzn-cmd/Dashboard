import { create } from "zustand";

type AgendaView = "maand" | "week" | "lijst";

interface UiState {
  // Mobile sidebar drawer.
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;

  // Agenda view + focused date are kept in client state so navigation feels
  // instant and survives panel open/close.
  agendaView: AgendaView;
  setAgendaView: (v: AgendaView) => void;

  // Currently opened stream detail panel (stream id) — null when closed.
  openStreamId: string | null;
  openStream: (id: string | null) => void;

  // Toast / inline notifications.
  toast: { id: number; kind: "ok" | "error"; message: string } | null;
  notify: (kind: "ok" | "error", message: string) => void;
  clearToast: () => void;
}

let toastSeq = 0;

export const useUi = create<UiState>((set) => ({
  sidebarOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  agendaView: "maand",
  setAgendaView: (v) => set({ agendaView: v }),

  openStreamId: null,
  openStream: (id) => set({ openStreamId: id }),

  toast: null,
  notify: (kind, message) => set({ toast: { id: ++toastSeq, kind, message } }),
  clearToast: () => set({ toast: null }),
}));

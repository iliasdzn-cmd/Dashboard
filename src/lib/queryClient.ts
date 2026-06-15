import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Central registry of query keys so invalidation stays consistent app-wide.
export const qk = {
  streams: ["streams"] as const,
  stream: (id: string) => ["streams", id] as const,
  streamContacts: (id: string) => ["streams", id, "contacts"] as const,
  contacts: ["contacts"] as const,
  topics: ["topics"] as const,
  clips: ["clips"] as const,
  tasks: ["tasks"] as const,
  notes: ["notes"] as const,
  templates: ["templates"] as const,
};

import type {
  StreamStatus,
  ContactRole,
  Priority,
  TopicStatus,
  ClipStatus,
  StreamPrep,
} from "@/types/db";

// Consistent status -> chip styling across the whole app. Tailwind classes are
// listed literally so the JIT compiler can see them.
export interface ChipStyle {
  label: string;
  className: string;
  dot?: string;
}

export const STREAM_STATUS: Record<StreamStatus, ChipStyle> = {
  gepland: {
    label: "Gepland",
    className: "border-sky-500/30 bg-sky-500/10 text-sky-300",
    dot: "bg-sky-400",
  },
  bevestigd: {
    label: "Bevestigd",
    className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    dot: "bg-emerald-400",
  },
  live: {
    label: "Live",
    className: "border-live/40 bg-live/15 text-red-300",
    dot: "bg-live animate-pulse-live",
  },
  afgerond: {
    label: "Afgerond",
    className: "border-hairline bg-base-300 text-ink-muted",
    dot: "bg-ink-faint",
  },
  geannuleerd: {
    label: "Geannuleerd",
    className: "border-hairline bg-base-200 text-ink-faint line-through decoration-ink-faint/60",
    dot: "bg-ink-faint",
  },
};

export const STREAM_STATUS_ORDER: StreamStatus[] = [
  "gepland",
  "bevestigd",
  "live",
  "afgerond",
  "geannuleerd",
];

export const CONTACT_ROLE: Record<ContactRole, ChipStyle> = {
  "co-host": {
    label: "Co-host",
    className: "border-signal/30 bg-signal-soft text-signal",
  },
  gast: {
    label: "Gast",
    className: "border-violet-500/30 bg-violet-500/10 text-violet-300",
  },
  analist: {
    label: "Analist",
    className: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
  },
};

export const CONTACT_ROLE_ORDER: ContactRole[] = ["co-host", "gast", "analist"];

export const PRIORITY: Record<Priority, ChipStyle> = {
  laag: {
    label: "Laag",
    className: "border-hairline bg-base-300 text-ink-muted",
    dot: "bg-ink-faint",
  },
  midden: {
    label: "Midden",
    className: "border-sky-500/30 bg-sky-500/10 text-sky-300",
    dot: "bg-sky-400",
  },
  hoog: {
    label: "Hoog",
    className: "border-signal/40 bg-signal-soft text-signal",
    dot: "bg-signal",
  },
};

export const PRIORITY_ORDER: Priority[] = ["hoog", "midden", "laag"];
export const PRIORITY_RANK: Record<Priority, number> = { hoog: 0, midden: 1, laag: 2 };

export const TOPIC_STATUS: Record<TopicStatus, ChipStyle> = {
  idee: {
    label: "Idee",
    className: "border-hairline bg-base-300 text-ink-muted",
    dot: "bg-ink-faint",
  },
  uitgewerkt: {
    label: "Uitgewerkt",
    className: "border-sky-500/30 bg-sky-500/10 text-sky-300",
    dot: "bg-sky-400",
  },
  gestreamd: {
    label: "Gestreamd",
    className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    dot: "bg-emerald-400",
  },
};

export const TOPIC_STATUS_ORDER: TopicStatus[] = ["idee", "uitgewerkt", "gestreamd"];

export const CLIP_STATUS: Record<ClipStatus, ChipStyle> = {
  "te knippen": {
    label: "Te knippen",
    className: "border-hairline bg-base-300 text-ink-muted",
    dot: "bg-ink-faint",
  },
  bewerken: {
    label: "Bewerken",
    className: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    dot: "bg-amber-400",
  },
  gepland: {
    label: "Gepland",
    className: "border-sky-500/30 bg-sky-500/10 text-sky-300",
    dot: "bg-sky-400",
  },
  gepost: {
    label: "Gepost",
    className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    dot: "bg-emerald-400",
  },
};

export const CLIP_STATUS_ORDER: ClipStatus[] = [
  "te knippen",
  "bewerken",
  "gepland",
  "gepost",
];

export const CLIP_PLATFORMS = ["TikTok", "YT Shorts", "Insta"] as const;

export const PREP_STEPS: { key: keyof StreamPrep; label: string }[] = [
  { key: "briefing_done", label: "Briefing" },
  { key: "clipplan_done", label: "Clip-plan" },
  { key: "thumbnail_done", label: "Thumbnail" },
];

export function prepScore(prep: StreamPrep): number {
  const steps = PREP_STEPS.map((s) => prep?.[s.key]);
  const done = steps.filter(Boolean).length;
  return Math.round((done / steps.length) * 100);
}

export const DEFAULT_PREP: StreamPrep = {
  briefing_done: false,
  clipplan_done: false,
  thumbnail_done: false,
};

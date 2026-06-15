// Domain types mirroring the Supabase schema (see supabase/migrations/0001_init.sql).

export type StreamStatus =
  | "gepland"
  | "bevestigd"
  | "live"
  | "afgerond"
  | "geannuleerd";

export type ContactRole = "co-host" | "gast" | "analist";
export type Priority = "laag" | "midden" | "hoog";
export type TopicStatus = "idee" | "uitgewerkt" | "gestreamd";
export type ClipStatus = "te knippen" | "bewerken" | "gepland" | "gepost";

export interface StreamPrep {
  briefing_done: boolean;
  clipplan_done: boolean;
  thumbnail_done: boolean;
}

export interface StreamRecap {
  peak_viewers?: number | null;
  what_worked?: string;
  clips_todo?: string;
}

export interface FormatTemplate {
  id: string;
  user_id: string;
  name: string;
  default_checklist: string[];
  briefing_outline: string;
  created_at: string;
  updated_at: string;
}

export interface Contact {
  id: string;
  user_id: string;
  name: string;
  handle: string | null;
  platform: string | null;
  contact_info: string | null;
  role: ContactRole;
  availability_notes: string | null;
  history: string | null;
  created_at: string;
  updated_at: string;
}

export interface Stream {
  id: string;
  user_id: string;
  title: string;
  angle: string | null;
  date: string; // yyyy-mm-dd
  start_time: string | null; // HH:mm(:ss)
  duration_min: number | null;
  status: StreamStatus;
  platform: string | null;
  format_id: string | null;
  briefing: string | null;
  notes: string | null;
  prep: StreamPrep;
  recap: StreamRecap;
  created_at: string;
  updated_at: string;
}

export interface StreamContact {
  id: string;
  user_id: string;
  stream_id: string;
  contact_id: string;
  role: string | null;
  created_at: string;
}

// A stream enriched with its joined contacts (built client-side).
export interface StreamWithContacts extends Stream {
  contacts: Contact[];
}

export interface Topic {
  id: string;
  user_id: string;
  title: string;
  angle: string | null;
  priority: Priority;
  source_links: string[];
  status: TopicStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Clip {
  id: string;
  user_id: string;
  title: string;
  source_stream_id: string | null;
  status: ClipStatus;
  platforms: string[];
  scheduled_at: string | null;
  link: string | null;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  done: boolean;
  due_date: string | null;
  priority: Priority;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  user_id: string;
  title: string;
  body: string;
  pinned: boolean;
  created_at: string;
  updated_at: string;
}

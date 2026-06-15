-- =============================================================================
-- Hoodini Stream Command Center — initial schema
-- Postgres + Supabase. Every row is owned by a user (auth.uid()) and protected
-- by Row Level Security so a signed-in user only ever sees their own data.
-- =============================================================================

-- Helper to keep updated_at fresh on every UPDATE.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- format_templates — reusable stream blueprints (checklist + briefing outline)
-- -----------------------------------------------------------------------------
create table if not exists public.format_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  default_checklist text[] not null default '{}',
  briefing_outline text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- contacts — the people Hoodini streams with
-- -----------------------------------------------------------------------------
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  handle text,
  platform text,
  contact_info text,
  role text not null default 'gast' check (role in ('co-host', 'gast', 'analist')),
  availability_notes text,
  history text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- streams — the heart of the app
-- -----------------------------------------------------------------------------
create table if not exists public.streams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null,
  angle text,
  date date not null,
  start_time time,
  duration_min integer check (duration_min is null or duration_min >= 0),
  status text not null default 'gepland'
    check (status in ('gepland', 'bevestigd', 'live', 'afgerond', 'geannuleerd')),
  platform text,
  format_id uuid references public.format_templates (id) on delete set null,
  briefing text,
  notes text,
  -- prep: { briefing_done, clipplan_done, thumbnail_done }
  prep jsonb not null default '{"briefing_done": false, "clipplan_done": false, "thumbnail_done": false}'::jsonb,
  -- recap: { peak_viewers, what_worked, clips_todo }
  recap jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- stream_contacts — "met wie" join table (stream <-> contact)
-- -----------------------------------------------------------------------------
create table if not exists public.stream_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  stream_id uuid not null references public.streams (id) on delete cascade,
  contact_id uuid not null references public.contacts (id) on delete cascade,
  role text,
  created_at timestamptz not null default now(),
  unique (stream_id, contact_id)
);

-- -----------------------------------------------------------------------------
-- topics — geopolitical backlog
-- -----------------------------------------------------------------------------
create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null,
  angle text,
  priority text not null default 'midden' check (priority in ('laag', 'midden', 'hoog')),
  source_links text[] not null default '{}',
  status text not null default 'idee' check (status in ('idee', 'uitgewerkt', 'gestreamd')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- clips — kanban board, linked to a source stream
-- -----------------------------------------------------------------------------
create table if not exists public.clips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null,
  source_stream_id uuid references public.streams (id) on delete set null,
  status text not null default 'te knippen'
    check (status in ('te knippen', 'bewerken', 'gepland', 'gepost')),
  platforms text[] not null default '{}',
  scheduled_at timestamptz,
  link text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- tasks — to-do with deadline and priority
-- -----------------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null,
  done boolean not null default false,
  due_date date,
  priority text not null default 'midden' check (priority in ('laag', 'midden', 'hoog')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- notes — free notes with pin + search
-- -----------------------------------------------------------------------------
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null default '',
  body text not null default '',
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Indexes for the common access paths
-- -----------------------------------------------------------------------------
create index if not exists idx_streams_user_date on public.streams (user_id, date);
create index if not exists idx_streams_format on public.streams (format_id);
create index if not exists idx_contacts_user on public.contacts (user_id);
create index if not exists idx_stream_contacts_stream on public.stream_contacts (stream_id);
create index if not exists idx_stream_contacts_contact on public.stream_contacts (contact_id);
create index if not exists idx_topics_user on public.topics (user_id);
create index if not exists idx_clips_user_status on public.clips (user_id, status);
create index if not exists idx_clips_source on public.clips (source_stream_id);
create index if not exists idx_tasks_user_done on public.tasks (user_id, done);
create index if not exists idx_notes_user_pinned on public.notes (user_id, pinned);

-- -----------------------------------------------------------------------------
-- updated_at triggers
-- -----------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'format_templates', 'contacts', 'streams', 'topics', 'clips', 'tasks', 'notes'
  ]
  loop
    execute format(
      'drop trigger if exists set_updated_at on public.%I;', t
    );
    execute format(
      'create trigger set_updated_at before update on public.%I
         for each row execute function public.set_updated_at();', t
    );
  end loop;
end;
$$;

-- =============================================================================
-- Row Level Security — every table scoped to auth.uid()
-- =============================================================================
alter table public.format_templates enable row level security;
alter table public.contacts enable row level security;
alter table public.streams enable row level security;
alter table public.stream_contacts enable row level security;
alter table public.topics enable row level security;
alter table public.clips enable row level security;
alter table public.tasks enable row level security;
alter table public.notes enable row level security;

-- Generic owner policy applied to every table. Reading, inserting, updating and
-- deleting are all limited to rows where user_id = auth.uid().
do $$
declare
  t text;
begin
  foreach t in array array[
    'format_templates', 'contacts', 'streams', 'stream_contacts',
    'topics', 'clips', 'tasks', 'notes'
  ]
  loop
    execute format('drop policy if exists "select_own" on public.%I;', t);
    execute format('drop policy if exists "insert_own" on public.%I;', t);
    execute format('drop policy if exists "update_own" on public.%I;', t);
    execute format('drop policy if exists "delete_own" on public.%I;', t);

    execute format(
      'create policy "select_own" on public.%I
         for select using (user_id = auth.uid());', t
    );
    execute format(
      'create policy "insert_own" on public.%I
         for insert with check (user_id = auth.uid());', t
    );
    execute format(
      'create policy "update_own" on public.%I
         for update using (user_id = auth.uid()) with check (user_id = auth.uid());', t
    );
    execute format(
      'create policy "delete_own" on public.%I
         for delete using (user_id = auth.uid());', t
    );
  end loop;
end;
$$;

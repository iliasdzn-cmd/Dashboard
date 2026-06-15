// In-memory stand-in for the Supabase client, used in demo mode (no backend).
// It implements just enough of the PostgREST query builder and the auth API
// that this app actually calls. Data lives for the browser session.

import { buildSeed, DEMO_USER_ID, type DemoData } from "./seed";

type Row = Record<string, any>;
type TableName = keyof DemoData;

const db: DemoData = buildSeed();

function uid(): string {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `id-${Date.now()}-${Math.random().toString(16).slice(2)}`
  );
}

// Column defaults that the real Postgres schema fills in on INSERT.
const DEFAULTS: Record<string, Row> = {
  streams: {
    angle: null,
    start_time: null,
    duration_min: null,
    status: "gepland",
    platform: null,
    format_id: null,
    briefing: null,
    notes: null,
    prep: { briefing_done: false, clipplan_done: false, thumbnail_done: false },
    recap: {},
  },
  contacts: { handle: null, platform: null, contact_info: null, role: "gast", availability_notes: null, history: null },
  topics: { angle: null, priority: "midden", source_links: [], status: "idee", notes: null },
  clips: { source_stream_id: null, status: "te knippen", platforms: [], scheduled_at: null, link: null },
  tasks: { done: false, due_date: null, priority: "midden" },
  notes: { title: "", body: "", pinned: false },
  format_templates: { default_checklist: [], briefing_outline: "" },
  stream_contacts: { role: null },
};

interface OrderSpec {
  col: string;
  ascending: boolean;
  nullsFirst: boolean;
}

function compare(a: Row, b: Row, o: OrderSpec): number {
  const av = a[o.col];
  const bv = b[o.col];
  const an = av === null || av === undefined;
  const bn = bv === null || bv === undefined;
  if (an && bn) return 0;
  if (an) return o.nullsFirst ? -1 : 1;
  if (bn) return o.nullsFirst ? 1 : -1;
  let r = 0;
  if (av < bv) r = -1;
  else if (av > bv) r = 1;
  return o.ascending ? r : -r;
}

// Attach the stream_contacts(contact:contacts(*)) embed the streams query asks for.
function withStreamEmbed(stream: Row): Row {
  const links = db.stream_contacts.filter((sc) => sc.stream_id === stream.id);
  const stream_contacts = links.map((sc) => ({
    contact: db.contacts.find((c) => c.id === sc.contact_id) ?? null,
  }));
  return { ...stream, stream_contacts };
}

class MockQuery implements PromiseLike<{ data: any; error: any }> {
  private table: TableName;
  private op: "select" | "insert" | "update" | "delete" = "select";
  private payload: Row | Row[] | null = null;
  private filters: { col: string; val: any }[] = [];
  private orders: OrderSpec[] = [];
  private selectStr = "";
  private wantSelect = false;
  private isSingle = false;

  constructor(table: TableName) {
    this.table = table;
  }

  select(str = "*") {
    if (this.op === "select") {
      this.selectStr = str;
    } else {
      // .insert(...).select() / .update(...).select()
      this.wantSelect = true;
    }
    return this;
  }

  insert(payload: Row | Row[]) {
    this.op = "insert";
    this.payload = payload;
    return this;
  }

  update(payload: Row) {
    this.op = "update";
    this.payload = payload;
    return this;
  }

  delete() {
    this.op = "delete";
    return this;
  }

  eq(col: string, val: any) {
    this.filters.push({ col, val });
    return this;
  }

  order(col: string, opts?: { ascending?: boolean; nullsFirst?: boolean }) {
    this.orders.push({
      col,
      ascending: opts?.ascending ?? true,
      nullsFirst: opts?.nullsFirst ?? false,
    });
    return this;
  }

  maybeSingle() {
    this.isSingle = true;
    return this;
  }

  single() {
    this.isSingle = true;
    return this;
  }

  private match(row: Row): boolean {
    return this.filters.every((f) => row[f.col] === f.val);
  }

  private store(): Row[] {
    return db[this.table] as unknown as Row[];
  }

  private run(): { data: any; error: any } {
    try {
      const store = this.store();

      if (this.op === "insert") {
        const items = Array.isArray(this.payload) ? this.payload : [this.payload];
        const created = items.map((item) => {
          const ts = new Date().toISOString();
          return {
            id: uid(),
            user_id: DEMO_USER_ID,
            ...(DEFAULTS[this.table] ?? {}),
            ...item,
            created_at: ts,
            updated_at: ts,
          } as Row;
        });
        store.push(...created);
        const data = this.wantSelect
          ? this.isSingle
            ? created[0]
            : created
          : null;
        return { data, error: null };
      }

      if (this.op === "update") {
        const ts = new Date().toISOString();
        const updated: Row[] = [];
        for (const row of store) {
          if (this.match(row)) {
            Object.assign(row, this.payload, { updated_at: ts });
            updated.push(row);
          }
        }
        const data = this.wantSelect
          ? this.isSingle
            ? (updated[0] ?? null)
            : updated
          : null;
        return { data, error: null };
      }

      if (this.op === "delete") {
        const remaining: Row[] = [];
        const removed: Row[] = [];
        for (const row of store) (this.match(row) ? removed : remaining).push(row);
        store.length = 0;
        store.push(...remaining);
        // Mimic ON DELETE side effects used by the schema.
        if (this.table === "streams") {
          for (const r of removed) {
            db.stream_contacts = db.stream_contacts.filter((sc) => sc.stream_id !== r.id);
            db.clips.forEach((c) => {
              if (c.source_stream_id === r.id) c.source_stream_id = null;
            });
          }
        }
        if (this.table === "contacts") {
          for (const r of removed) {
            db.stream_contacts = db.stream_contacts.filter((sc) => sc.contact_id !== r.id);
          }
        }
        return { data: null, error: null };
      }

      // select
      let rows = store.filter((row) => this.match(row));
      if (this.table === "streams" && this.selectStr.includes("stream_contacts")) {
        rows = rows.map(withStreamEmbed);
      }
      for (let i = this.orders.length - 1; i >= 0; i--) {
        const o = this.orders[i];
        rows = [...rows].sort((a, b) => compare(a, b, o));
      }
      const data = this.isSingle ? (rows[0] ?? null) : rows;
      if (this.isSingle && !rows.length) {
        return { data: null, error: { message: "No rows found", code: "PGRST116" } };
      }
      return { data: this.clone(data), error: null };
    } catch (err) {
      return { data: null, error: { message: String(err) } };
    }
  }

  // Hand back copies so consumers can't mutate the store by reference.
  private clone<T>(value: T): T {
    return value == null ? value : JSON.parse(JSON.stringify(value));
  }

  then<TResult1 = { data: any; error: any }, TResult2 = never>(
    onfulfilled?: ((value: { data: any; error: any }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null,
  ): PromiseLike<TResult1 | TResult2> {
    return Promise.resolve(this.run()).then(onfulfilled, onrejected);
  }
}

// --- Auth -------------------------------------------------------------------

const demoSession = {
  access_token: "demo",
  token_type: "bearer",
  user: { id: DEMO_USER_ID, email: "demo@command.center", role: "authenticated" },
};

type AuthCb = (event: string, session: typeof demoSession | null) => void;

let currentSession: typeof demoSession | null = demoSession;
const listeners = new Set<AuthCb>();

function emit(event: string) {
  listeners.forEach((cb) => cb(event, currentSession));
}

const mockAuth = {
  async getSession() {
    return { data: { session: currentSession }, error: null };
  },
  onAuthStateChange(cb: AuthCb) {
    listeners.add(cb);
    return {
      data: {
        subscription: {
          unsubscribe() {
            listeners.delete(cb);
          },
        },
      },
    };
  },
  async signInWithPassword() {
    currentSession = demoSession;
    emit("SIGNED_IN");
    return { data: { session: demoSession, user: demoSession.user }, error: null };
  },
  async signUp() {
    currentSession = demoSession;
    emit("SIGNED_IN");
    return { data: { session: demoSession, user: demoSession.user }, error: null };
  },
  async signOut() {
    currentSession = null;
    emit("SIGNED_OUT");
    return { error: null };
  },
};

export const mockSupabase = {
  auth: mockAuth,
  from(table: TableName) {
    return new MockQuery(table);
  },
};

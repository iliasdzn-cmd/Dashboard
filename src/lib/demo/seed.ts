// Seed data for demo mode — lets the whole app be explored without Supabase.
// Dates are generated relative to "today" so the agenda always looks current.

import type {
  Stream,
  Contact,
  StreamContact,
  Topic,
  Clip,
  Task,
  Note,
  FormatTemplate,
} from "@/types/db";

export const DEMO_USER_ID = "demo-user";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

// Offset in days from today → "yyyy-mm-dd".
function day(offset: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function iso(offsetDays: number, hour = 12): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

const now = new Date().toISOString();

export interface DemoData {
  streams: Stream[];
  contacts: Contact[];
  stream_contacts: StreamContact[];
  topics: Topic[];
  clips: Clip[];
  tasks: Task[];
  notes: Note[];
  format_templates: FormatTemplate[];
}

export function buildSeed(): DemoData {
  const contacts: Contact[] = [
    {
      id: "c1",
      user_id: DEMO_USER_ID,
      name: "Sven Bakker",
      handle: "@svenosint",
      platform: "X",
      contact_info: "sven@example.nl",
      role: "co-host",
      availability_notes: "Doordeweeks na 20:00, niet op vrijdag.",
      history: "Vaste co-host sinds januari. Sterk in Oost-Europa.",
      created_at: now,
      updated_at: now,
    },
    {
      id: "c2",
      user_id: DEMO_USER_ID,
      name: "Dr. Leila Haddad",
      handle: "@l_haddad",
      platform: "Telegram",
      contact_info: "DM op Telegram",
      role: "analist",
      availability_notes: "Alleen weekend, tijdzone CET+1.",
      history: "Midden-Oosten-specialiste. Twee keer eerder te gast.",
      created_at: now,
      updated_at: now,
    },
    {
      id: "c3",
      user_id: DEMO_USER_ID,
      name: "Marco de Vries",
      handle: "@marcodv",
      platform: "Signal",
      contact_info: "+31 6 ...",
      role: "gast",
      availability_notes: "Flexibel, graag een dag van tevoren afstemmen.",
      history: "Oud-defensie, goede bron voor NAVO-logistiek.",
      created_at: now,
      updated_at: now,
    },
    {
      id: "c4",
      user_id: DEMO_USER_ID,
      name: "Anna Kowalski",
      handle: "@anna_k",
      platform: "X",
      contact_info: "anna.k@example.com",
      role: "analist",
      availability_notes: "Ochtenden zijn lastig.",
      history: "Sanctie-expert. Eerste samenwerking gepland.",
      created_at: now,
      updated_at: now,
    },
  ];

  const streams: Stream[] = [
    {
      id: "s1",
      user_id: DEMO_USER_ID,
      title: "Rode Zee-escalatie: wat nu?",
      angle: "Wat betekent dit voor NAVO-bevoorrading en olieprijzen?",
      date: day(-6),
      start_time: "20:00",
      duration_min: 120,
      status: "afgerond",
      platform: "Kick",
      format_id: "f1",
      briefing: "Tijdlijn aanvallen, betrokken partijen, scheepvaartroutes.",
      notes: "Goede opkomst, chat erg actief rond minuut 40.",
      prep: { briefing_done: true, clipplan_done: true, thumbnail_done: true },
      recap: {
        peak_viewers: 1840,
        what_worked: "Kaartanalyse live opbouwen werkte sterk.",
        clips_todo: "12:30 reactie op droneaanval, 48:00 olieprijs-uitleg.",
      },
      created_at: now,
      updated_at: now,
    },
    {
      id: "s2",
      user_id: DEMO_USER_ID,
      title: "Sahel-coups en de Wagner-erfenis",
      angle: "Wie vult het machtsvacuüm na Prigozjin?",
      date: day(-2),
      start_time: "21:00",
      duration_min: 90,
      status: "afgerond",
      platform: "Kick",
      format_id: null,
      briefing: "Mali, Niger, Burkina Faso — tijdlijn en spelers.",
      notes: "",
      prep: { briefing_done: true, clipplan_done: true, thumbnail_done: false },
      recap: { peak_viewers: 1320, what_worked: "Gast Leila bracht diepgang.", clips_todo: "" },
      created_at: now,
      updated_at: now,
    },
    {
      id: "s3",
      user_id: DEMO_USER_ID,
      title: "Avondbriefing: actuele frontlinies",
      angle: "Wekelijkse stand van zaken aan de fronten.",
      date: day(0),
      start_time: "20:30",
      duration_min: 75,
      status: "bevestigd",
      platform: "Kick",
      format_id: "f1",
      briefing: "Vaste rubriek. Kaarten klaarzetten, drie hoofdpunten kiezen.",
      notes: "Sven sluit aan vanaf minuut 20.",
      prep: { briefing_done: true, clipplan_done: false, thumbnail_done: true },
      recap: {},
      created_at: now,
      updated_at: now,
    },
    {
      id: "s4",
      user_id: DEMO_USER_ID,
      title: "Taiwan: scenario's voor 2027",
      angle: "Hoe waarschijnlijk is een blokkade echt?",
      date: day(2),
      start_time: "20:00",
      duration_min: 120,
      status: "gepland",
      platform: "Kick",
      format_id: null,
      briefing: "Militaire balans, halfgeleiders, reactie VS/Japan.",
      notes: "",
      prep: { briefing_done: false, clipplan_done: false, thumbnail_done: false },
      recap: {},
      created_at: now,
      updated_at: now,
    },
    {
      id: "s5",
      user_id: DEMO_USER_ID,
      title: "Sancties ontleed: werken ze echt?",
      angle: "Casestudy Rusland — cijfers vs. retoriek.",
      date: day(5),
      start_time: "21:00",
      duration_min: 90,
      status: "gepland",
      platform: "Kick",
      format_id: "f2",
      briefing: "Anna neemt sanctiepakketten door. Grafieken voorbereiden.",
      notes: "",
      prep: { briefing_done: true, clipplan_done: false, thumbnail_done: false },
      recap: {},
      created_at: now,
      updated_at: now,
    },
    {
      id: "s6",
      user_id: DEMO_USER_ID,
      title: "Arctische route: het nieuwe schaakbord",
      angle: "Smeltend ijs, nieuwe vaarroutes, oude rivaliteit.",
      date: day(9),
      start_time: "20:00",
      duration_min: 90,
      status: "gepland",
      platform: "Kick",
      format_id: null,
      briefing: "",
      notes: "",
      prep: { briefing_done: false, clipplan_done: false, thumbnail_done: false },
      recap: {},
      created_at: now,
      updated_at: now,
    },
  ];

  const stream_contacts: StreamContact[] = [
    { id: "sc1", user_id: DEMO_USER_ID, stream_id: "s1", contact_id: "c1", role: null, created_at: now },
    { id: "sc2", user_id: DEMO_USER_ID, stream_id: "s2", contact_id: "c2", role: null, created_at: now },
    { id: "sc3", user_id: DEMO_USER_ID, stream_id: "s3", contact_id: "c1", role: null, created_at: now },
    { id: "sc4", user_id: DEMO_USER_ID, stream_id: "s5", contact_id: "c4", role: null, created_at: now },
    { id: "sc5", user_id: DEMO_USER_ID, stream_id: "s5", contact_id: "c1", role: null, created_at: now },
  ];

  const topics: Topic[] = [
    {
      id: "t1",
      user_id: DEMO_USER_ID,
      title: "Onderzeese kabels als doelwit",
      angle: "Sabotage in de Oostzee — wie, hoe, en wat kunnen we bewijzen?",
      priority: "hoog",
      source_links: ["https://example.com/baltic-cables", "https://example.com/osint-thread"],
      status: "uitgewerkt",
      notes: "Sterke OSINT-hoek met scheepstracking. Goed voor een diepe duik.",
      created_at: now,
      updated_at: now,
    },
    {
      id: "t2",
      user_id: DEMO_USER_ID,
      title: "Drone-oorlog boven de Zwarte Zee",
      angle: "Hoe goedkope drones de marinebalans verschuiven.",
      priority: "hoog",
      source_links: ["https://example.com/black-sea-drones"],
      status: "idee",
      notes: "",
      created_at: now,
      updated_at: now,
    },
    {
      id: "t3",
      user_id: DEMO_USER_ID,
      title: "Halfgeleiders en de stille wapenwedloop",
      angle: "Exportcontroles als geopolitiek wapen.",
      priority: "midden",
      source_links: [],
      status: "idee",
      notes: "Koppelen aan Taiwan-stream.",
      created_at: now,
      updated_at: now,
    },
    {
      id: "t4",
      user_id: DEMO_USER_ID,
      title: "De nieuwe Zijderoute in Afrika",
      angle: "Chinese infrastructuur en de schuldenval-mythe.",
      priority: "laag",
      source_links: ["https://example.com/bri-africa"],
      status: "idee",
      notes: "",
      created_at: now,
      updated_at: now,
    },
    {
      id: "t5",
      user_id: DEMO_USER_ID,
      title: "Wagner na Prigozjin",
      angle: "Versplintering en hernoeming van het netwerk.",
      priority: "midden",
      source_links: [],
      status: "gestreamd",
      notes: "Behandeld in de Sahel-stream.",
      created_at: now,
      updated_at: now,
    },
  ];

  const clips: Clip[] = [
    {
      id: "cl1",
      user_id: DEMO_USER_ID,
      title: "De kaart die alles verandert",
      source_stream_id: "s1",
      status: "gepost",
      platforms: ["TikTok", "YT Shorts"],
      scheduled_at: iso(-5, 18),
      link: "https://example.com/clip-kaart",
      created_at: now,
      updated_at: now,
    },
    {
      id: "cl2",
      user_id: DEMO_USER_ID,
      title: "Olieprijs in 60 seconden uitgelegd",
      source_stream_id: "s1",
      status: "gepland",
      platforms: ["Insta", "TikTok"],
      scheduled_at: iso(1, 19),
      link: null,
      created_at: now,
      updated_at: now,
    },
    {
      id: "cl3",
      user_id: DEMO_USER_ID,
      title: "Wie was Prigozjin echt?",
      source_stream_id: "s2",
      status: "bewerken",
      platforms: ["YT Shorts"],
      scheduled_at: null,
      link: null,
      created_at: now,
      updated_at: now,
    },
    {
      id: "cl4",
      user_id: DEMO_USER_ID,
      title: "Leila over de Sahel in 90 sec",
      source_stream_id: "s2",
      status: "te knippen",
      platforms: ["TikTok"],
      scheduled_at: null,
      link: null,
      created_at: now,
      updated_at: now,
    },
    {
      id: "cl5",
      user_id: DEMO_USER_ID,
      title: "Reactie op de droneaanval",
      source_stream_id: "s1",
      status: "te knippen",
      platforms: [],
      scheduled_at: null,
      link: null,
      created_at: now,
      updated_at: now,
    },
    {
      id: "cl6",
      user_id: DEMO_USER_ID,
      title: "Drie mythes over sancties",
      source_stream_id: null,
      status: "bewerken",
      platforms: ["YT Shorts", "Insta"],
      scheduled_at: null,
      link: null,
      created_at: now,
      updated_at: now,
    },
  ];

  const tasks: Task[] = [
    { id: "tk1", user_id: DEMO_USER_ID, title: "Thumbnail maken voor Taiwan-stream", done: false, due_date: day(1), priority: "hoog", created_at: now, updated_at: now },
    { id: "tk2", user_id: DEMO_USER_ID, title: "Anna bevestigen voor sanctie-stream", done: false, due_date: day(2), priority: "hoog", created_at: now, updated_at: now },
    { id: "tk3", user_id: DEMO_USER_ID, title: "Bronnen verzamelen Arctische route", done: false, due_date: day(6), priority: "midden", created_at: now, updated_at: now },
    { id: "tk4", user_id: DEMO_USER_ID, title: "Clip-plan Rode Zee afmaken", done: false, due_date: day(-1), priority: "midden", created_at: now, updated_at: now },
    { id: "tk5", user_id: DEMO_USER_ID, title: "Kaarten updaten voor avondbriefing", done: true, due_date: day(0), priority: "midden", created_at: now, updated_at: now },
    { id: "tk6", user_id: DEMO_USER_ID, title: "Nieuwe intro-bumper testen", done: false, due_date: null, priority: "laag", created_at: now, updated_at: now },
  ];

  const notes: Note[] = [
    {
      id: "n1",
      user_id: DEMO_USER_ID,
      title: "Vaste openingsroutine",
      body: "1. Welkom + context van de week\n2. Drie hoofdpunten aankondigen\n3. Chat-check\n4. Eerste kaart erbij",
      pinned: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: "n2",
      user_id: DEMO_USER_ID,
      title: "Betrouwbare OSINT-bronnen",
      body: "Scheepstracking, vluchtdata, satellietbeelden — altijd dubbel checken voor live.",
      pinned: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: "n3",
      user_id: DEMO_USER_ID,
      title: "Idee: kijkersvragen-segment",
      body: "Vaste rubriek aan het eind waarin we 3 vragen uit de chat behandelen.",
      pinned: false,
      created_at: now,
      updated_at: now,
    },
    {
      id: "n4",
      user_id: DEMO_USER_ID,
      title: "Sponsoraanpak",
      body: "Niet meer dan één read per stream, altijd relevant voor het publiek.",
      pinned: false,
      created_at: now,
      updated_at: now,
    },
  ];

  const format_templates: FormatTemplate[] = [
    {
      id: "f1",
      user_id: DEMO_USER_ID,
      name: "Avondbriefing",
      default_checklist: ["Kaarten klaarzetten", "Drie hoofdpunten kiezen", "Bronnen dubbelchecken", "Thumbnail maken"],
      briefing_outline: "1. Opening & context\n2. Hoofdpunt 1\n3. Hoofdpunt 2\n4. Hoofdpunt 3\n5. Kijkersvragen\n6. Vooruitblik",
      created_at: now,
      updated_at: now,
    },
    {
      id: "f2",
      user_id: DEMO_USER_ID,
      name: "Diepe duik met gast",
      default_checklist: ["Gast briefen", "Grafieken voorbereiden", "Tijdlijn opstellen", "Vragen afstemmen"],
      briefing_outline: "1. Introductie gast\n2. Achtergrond & tijdlijn\n3. Analyse\n4. Tegenwerpingen\n5. Conclusie\n6. Q&A",
      created_at: now,
      updated_at: now,
    },
  ];

  return { streams, contacts, stream_contacts, topics, clips, tasks, notes, format_templates };
}

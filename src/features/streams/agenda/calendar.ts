import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  addMonths,
  addWeeks,
  format,
} from "date-fns";
import { nl } from "date-fns/locale";
import type { StreamWithContacts } from "@/types/db";

export const WEEK_OPTS = { weekStartsOn: 1 as const, locale: nl }; // Monday-first

export function monthGrid(anchor: Date): Date[] {
  const start = startOfWeek(startOfMonth(anchor), WEEK_OPTS);
  const end = endOfWeek(endOfMonth(anchor), WEEK_OPTS);
  return eachDayOfInterval({ start, end });
}

export function weekDays(anchor: Date): Date[] {
  const start = startOfWeek(anchor, WEEK_OPTS);
  const end = endOfWeek(anchor, WEEK_OPTS);
  return eachDayOfInterval({ start, end });
}

export const WEEKDAY_LABELS = ["ma", "di", "wo", "do", "vr", "za", "zo"];

export function isoKey(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

export function shiftMonth(d: Date, by: number): Date {
  return addMonths(d, by);
}

export function shiftWeek(d: Date, by: number): Date {
  return addWeeks(d, by);
}

// Group streams by their date (yyyy-mm-dd) for quick day lookups.
export function groupByDate(
  streams: StreamWithContacts[],
): Map<string, StreamWithContacts[]> {
  const map = new Map<string, StreamWithContacts[]>();
  for (const s of streams) {
    const list = map.get(s.date) ?? [];
    list.push(s);
    map.set(s.date, list);
  }
  return map;
}

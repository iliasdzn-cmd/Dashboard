import {
  format,
  parseISO,
  isToday as dfIsToday,
  isTomorrow as dfIsTomorrow,
  isThisWeek,
  differenceInCalendarDays,
} from "date-fns";
import { nl } from "date-fns/locale";

// All UI dates are rendered in Dutch.
export function parseDate(d: string): Date {
  return parseISO(d.length <= 10 ? `${d}T00:00:00` : d);
}

export function fmtDate(d: string, pattern = "EEE d MMM"): string {
  try {
    return format(parseDate(d), pattern, { locale: nl });
  } catch {
    return d;
  }
}

export function fmtDateLong(d: string): string {
  return fmtDate(d, "EEEE d MMMM yyyy");
}

export function fmtTime(t: string | null): string {
  if (!t) return "";
  return t.slice(0, 5);
}

export function fmtDateTime(iso: string | null): string {
  if (!iso) return "";
  try {
    return format(parseISO(iso), "d MMM · HH:mm", { locale: nl });
  } catch {
    return iso;
  }
}

export function todayISO(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function isToday(d: string): boolean {
  try {
    return dfIsToday(parseDate(d));
  } catch {
    return false;
  }
}

export function isTomorrow(d: string): boolean {
  try {
    return dfIsTomorrow(parseDate(d));
  } catch {
    return false;
  }
}

// "Vandaag", "Morgen", "Over 3 dagen", "5 dagen geleden", or a date.
export function relativeDay(d: string): string {
  try {
    const date = parseDate(d);
    if (dfIsToday(date)) return "Vandaag";
    if (dfIsTomorrow(date)) return "Morgen";
    const diff = differenceInCalendarDays(date, new Date());
    if (diff > 1 && diff <= 7) return `Over ${diff} dagen`;
    if (diff < 0 && diff >= -7) {
      const n = Math.abs(diff);
      return n === 1 ? "Gisteren" : `${n} dagen geleden`;
    }
    return fmtDate(d, isThisWeek(date) ? "EEEE" : "d MMM");
  } catch {
    return d;
  }
}

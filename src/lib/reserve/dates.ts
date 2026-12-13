import { BOOKING_WINDOW_DAYS, OPEN_DAYS, RESTAURANT_TZ } from "./config";

const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function isISO(value: unknown): value is string {
  if (typeof value !== "string" || !ISO.test(value)) return false;
  const parsed = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

/** Today in Lisboa, whatever the server clock says in UTC. */
export function todayISO(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: RESTAURANT_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function lastBookableISO(today = todayISO()): string {
  return addDays(today, BOOKING_WINDOW_DAYS);
}

export function weekday(iso: string): number {
  return new Date(`${iso}T12:00:00Z`).getUTCDay();
}

export function isOpenDay(iso: string): boolean {
  return (OPEN_DAYS as readonly number[]).includes(weekday(iso));
}

/** Monday of the week containing `iso`. */
export function mondayOf(iso: string): string {
  const day = weekday(iso);
  return addDays(iso, day === 0 ? -6 : 1 - day);
}

export function formatLong(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${iso}T12:00:00Z`));
}

export function formatShort(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(`${iso}T12:00:00Z`));
}

export function dayNumber(iso: string): string {
  return iso.slice(8, 10);
}

export function monthShort(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", month: "short" })
    .format(new Date(`${iso}T12:00:00Z`))
    .toUpperCase();
}

/** Why a date cannot be booked, in plain words, or null when it can. */
export function dateProblem(iso: string, today = todayISO()): string | null {
  if (!isISO(iso)) return "Pick a night from the calendar.";
  if (iso < today) return "That night has passed. Pick a date from today onward.";
  if (iso > lastBookableISO(today)) return "We take tables up to four months ahead.";
  if (!isOpenDay(iso)) return "We only seat Thursday to Saturday.";
  return null;
}

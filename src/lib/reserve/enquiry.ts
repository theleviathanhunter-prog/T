import { privateDining, type PrivateRoom } from "@/lib/content";
import { addDays, isISO, isOpenDay, todayISO } from "./dates";
import type { EnquiryDraft, EnquiryKind } from "./store";

/** Private dining is planned further ahead than a table for two. */
export const EVENT_WINDOW_DAYS = 365;

export type EnquiryField = keyof EnquiryDraft | "form";
export type EnquiryErrors = Partial<Record<EnquiryField, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const PHONE = /^[+()\d][+()\d\s.-]{4,23}$/;

export function roomFor(kind: EnquiryKind): PrivateRoom | undefined {
  return privateDining.rooms.find((room) => room.id === kind);
}

export function parseEnquiry(
  payload: unknown,
  now = new Date(),
): { ok: true; draft: EnquiryDraft } | { ok: false; errors: EnquiryErrors } {
  const errors: EnquiryErrors = {};
  const body = (payload ?? {}) as Record<string, unknown>;

  const kind = typeof body.kind === "string" ? (body.kind as EnquiryKind) : null;
  const room = kind ? roomFor(kind) : undefined;
  if (!room) errors.kind = "Choose the chef's table or the whole room.";

  const date = typeof body.date === "string" ? body.date.trim() : "";
  const today = todayISO(now);
  if (!date) errors.date = "Choose a night.";
  else if (!isISO(date)) errors.date = "Pick a night from the calendar.";
  else if (date < today) errors.date = "That night has passed. Pick a date from today onward.";
  else if (date > addDays(today, EVENT_WINDOW_DAYS)) errors.date = "We take private dining up to a year ahead.";
  else if (!isOpenDay(date)) errors.date = "We only open Thursday to Saturday.";

  const guests = typeof body.guests === "number" ? body.guests : Number(body.guests);
  const min = room?.guests.min ?? 8;
  const max = room?.guests.max ?? 22;
  if (!Number.isInteger(guests)) errors.guests = "How many of you?";
  else if (guests < min || guests > max)
    errors.guests = room ? `${room.name} takes ${room.seats}.` : `Between ${min} and ${max} guests.`;

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) errors.name = "A name, for the room book.";
  else if (name.length < 2) errors.name = "That looks a little short.";
  else if (name.length > 80) errors.name = "That is longer than the book has room for.";

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!email) errors.email = "An email, so we can answer.";
  else if (!EMAIL.test(email)) errors.email = "Check the email — it is missing something.";

  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  if (phone && !PHONE.test(phone)) errors.phone = "A number we can dial, or leave it empty.";

  const notes = typeof body.notes === "string" ? body.notes.trim() : "";
  if (notes.length > 600) errors.notes = "Keep it under 600 characters, please.";

  if (Object.keys(errors).length) return { ok: false, errors };

  return {
    ok: true,
    draft: { kind: room!.id, date, guests, name, email, phone, notes },
  };
}

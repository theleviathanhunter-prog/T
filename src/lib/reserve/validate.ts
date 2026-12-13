import { booking } from "@/lib/content";
import { MAX_PARTY, NOTES_LIMIT, SEATINGS, type SeatingId } from "./config";
import { dateProblem, todayISO } from "./dates";
import type { ReservationDraft } from "./store";

export type Field = "date" | "seating" | "guests" | "seat" | "name" | "email" | "notes" | "form";
export type FieldErrors = Partial<Record<Field, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type Parsed =
  | { ok: true; draft: ReservationDraft }
  | { ok: false; errors: FieldErrors };

/**
 * The single source of truth for what a reservation may contain.
 * The form runs a lighter version for instant feedback; this one decides.
 */
export function parseDraft(raw: unknown, today = todayISO()): Parsed {
  const errors: FieldErrors = {};
  const body = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;

  const date = typeof body.date === "string" ? body.date.trim() : "";
  const dateIssue = date ? dateProblem(date, today) : "Choose a night.";
  if (dateIssue) errors.date = dateIssue;

  const seatingRaw = typeof body.seating === "string" ? body.seating.trim() : "";
  const seating = SEATINGS.find((option) => option.id === seatingRaw);
  if (!seating) errors.seating = "Choose a seating time.";

  const guestsRaw = body.guests;
  const guests =
    typeof guestsRaw === "number" ? guestsRaw : Number(String(guestsRaw ?? "").trim());
  if (!Number.isInteger(guests) || guests < 1) {
    errors.guests = "At least one guest.";
  } else if (guests > MAX_PARTY) {
    errors.guests = `We take up to ${MAX_PARTY} online. For more, write to us and we will open the long table.`;
  }

  const seatRaw = typeof body.seat === "string" ? body.seat.trim() : "";
  const seat = booking.seats.find((option) => option === seatRaw);
  if (!seat) errors.seat = "Choose counter, room or either.";

  const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ") : "";
  if (name.length < 2) errors.name = "Tell us who the table is for.";
  else if (name.length > 80) errors.name = "Keep the name under 80 characters.";

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!EMAIL.test(email)) errors.email = "We need an email that works to confirm.";
  else if (email.length > 200) errors.email = "That email is too long.";

  const notesRaw = typeof body.notes === "string" ? body.notes.trim() : "";
  if (notesRaw.length > NOTES_LIMIT) {
    errors.notes = `Keep notes under ${NOTES_LIMIT} characters — or call us.`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    draft: {
      date,
      seating: seating!.id as SeatingId,
      guests,
      seat: seat!,
      name,
      email,
      notes: notesRaw,
    },
  };
}

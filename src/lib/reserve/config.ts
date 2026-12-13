/**
 * The house rules. One place to change the shape of an evening.
 * All dates are plain ISO strings (YYYY-MM-DD) for the restaurant's own night.
 */

export const NIGHT_CAPACITY = 24;
export const MAX_PARTY = 6;
export const BOOKING_WINDOW_DAYS = 120;
export const NOTES_LIMIT = 600;

/** 0 = Sunday. The room is dark Sunday to Wednesday. */
export const OPEN_DAYS = [4, 5, 6] as const;

export const SEATINGS = [
  { id: "early", time: "18:30" },
  { id: "late", time: "21:00" },
] as const;

export type SeatingId = (typeof SEATINGS)[number]["id"];

export const SEATING_CAPACITY = Math.floor(NIGHT_CAPACITY / SEATINGS.length);

export function seatingById(id: string) {
  return SEATINGS.find((seating) => seating.id === id) ?? null;
}

export const RESTAURANT_TZ = "Europe/Lisbon";

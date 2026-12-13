import { MAX_PARTY, NIGHT_CAPACITY, SEATING_CAPACITY, SEATINGS, type SeatingId } from "./config";
import { dateProblem, todayISO } from "./dates";
import { bookedFor } from "./store";

export type SeatingAvailability = {
  id: SeatingId;
  time: string;
  capacity: number;
  booked: number;
  remaining: number;
  full: boolean;
};

export type Availability = {
  date: string;
  open: boolean;
  reason: string | null;
  night: { capacity: number; booked: number; remaining: number };
  seatings: SeatingAvailability[];
  maxParty: number;
};

export function getAvailability(date: string, today = todayISO()): Availability {
  const reason = dateProblem(date, today);
  const booked = reason ? { early: 0, late: 0, total: 0 } : bookedFor(date);
  const nightLeft = Math.max(0, NIGHT_CAPACITY - booked.total);

  const seatings = SEATINGS.map((seating) => {
    const used = booked[seating.id] ?? 0;
    const remaining = Math.max(0, Math.min(SEATING_CAPACITY - used, nightLeft));
    return {
      id: seating.id,
      time: seating.time,
      capacity: SEATING_CAPACITY,
      booked: used,
      remaining,
      full: remaining === 0,
    };
  });

  return {
    date,
    open: reason === null && seatings.some((seating) => !seating.full),
    reason: reason ?? (seatings.every((seating) => seating.full) ? "Every table is taken on this night." : null),
    night: { capacity: NIGHT_CAPACITY, booked: booked.total, remaining: nightLeft },
    seatings,
    maxParty: MAX_PARTY,
  };
}

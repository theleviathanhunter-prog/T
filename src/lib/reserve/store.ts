import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { NIGHT_CAPACITY, SEATING_CAPACITY, SEATINGS, type SeatingId, seatingById } from "./config";

export type ReservationRecord = {
  id: number;
  reference: string;
  date: string;
  seating: SeatingId;
  guests: number;
  seat: string;
  name: string;
  email: string;
  notes: string;
  status: string;
  createdAt: string;
};

export type ReservationDraft = {
  date: string;
  seating: SeatingId;
  guests: number;
  seat: string;
  name: string;
  email: string;
  notes: string;
};

export type EnquiryKind = "chefs-table" | "buyout";

export type EnquiryDraft = {
  kind: EnquiryKind;
  date: string;
  guests: number;
  name: string;
  email: string;
  phone: string;
  notes: string;
};

export type EnquiryRecord = EnquiryDraft & {
  id: number;
  reference: string;
  status: string;
  createdAt: string;
};

export type MailKind = "confirmation" | "pass" | "enquiry" | "enquiry-guest";
export type MailStatus = "sent" | "queued" | "failed";

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS reservations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reference TEXT NOT NULL UNIQUE,
    date TEXT NOT NULL,
    seating TEXT NOT NULL,
    guests INTEGER NOT NULL,
    seat TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'confirmed',
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS reservations_night ON reservations (date, seating, status);
  CREATE TABLE IF NOT EXISTS outbox (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kind TEXT NOT NULL,
    recipient TEXT NOT NULL,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    status TEXT NOT NULL,
    error TEXT,
    created_at TEXT NOT NULL,
    sent_at TEXT
  );
  CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reference TEXT NOT NULL UNIQUE,
    kind TEXT NOT NULL,
    date TEXT NOT NULL,
    guests INTEGER NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL
  );
`;

// Keep one connection per process, even across dev hot reloads.
const cache = globalThis as typeof globalThis & { __nocturneDb?: DatabaseSync };

function db(): DatabaseSync {
  if (cache.__nocturneDb) return cache.__nocturneDb;
  const dir =
    process.env.NOCTURNE_DATA_DIR ||
    (process.env.VERCEL ? path.join(tmpdir(), "nocturne") : path.join(process.cwd(), ".data"));
  mkdirSync(dir, { recursive: true });
  const handle = new DatabaseSync(path.join(dir, "nocturne.sqlite"));
  handle.exec("PRAGMA journal_mode = WAL;");
  handle.exec(SCHEMA);
  cache.__nocturneDb = handle;
  return handle;
}

function toRecord(row: Record<string, unknown>): ReservationRecord {
  return {
    id: Number(row.id),
    reference: String(row.reference),
    date: String(row.date),
    seating: String(row.seating) as SeatingId,
    guests: Number(row.guests),
    seat: String(row.seat),
    name: String(row.name),
    email: String(row.email),
    notes: String(row.notes),
    status: String(row.status),
    createdAt: String(row.created_at),
  };
}

export type Booked = Record<SeatingId, number> & { total: number };

export function bookedFor(date: string): Booked {
  const rows = db()
    .prepare(
      `SELECT seating, COALESCE(SUM(guests), 0) AS covers
         FROM reservations
        WHERE date = ? AND status = 'confirmed'
        GROUP BY seating`,
    )
    .all(date);

  const booked = { early: 0, late: 0, total: 0 } as Booked;
  for (const row of rows) {
    const id = String(row.seating) as SeatingId;
    const covers = Number(row.covers);
    if (id in booked) booked[id] = covers;
    booked.total += covers;
  }
  return booked;
}

export function bookedBetween(from: string, to: string): Record<string, Booked> {
  const rows = db()
    .prepare(
      `SELECT date, seating, COALESCE(SUM(guests), 0) AS covers
         FROM reservations
        WHERE date >= ? AND date <= ? AND status = 'confirmed'
        GROUP BY date, seating`,
    )
    .all(from, to);

  const nights: Record<string, Booked> = {};
  for (const row of rows) {
    const date = String(row.date);
    nights[date] ??= { early: 0, late: 0, total: 0 };
    const id = String(row.seating) as SeatingId;
    const covers = Number(row.covers);
    if (id in nights[date]) nights[date][id] = covers;
    nights[date].total += covers;
  }
  return nights;
}

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function makeReference(): string {
  const bytes = randomBytes(5);
  let out = "";
  for (const byte of bytes) out += ALPHABET[byte % ALPHABET.length];
  return `NCT-${out}`;
}

export type CreateResult =
  | { ok: true; reservation: ReservationRecord }
  | { ok: false; code: "full"; message: string };

export function createReservation(draft: ReservationDraft, now = new Date()): CreateResult {
  const handle = db();
  const created = now.toISOString();

  handle.exec("BEGIN IMMEDIATE");
  try {
    const booked = bookedFor(draft.date);
    const seating = seatingById(draft.seating);
    const seatingLeft = SEATING_CAPACITY - (booked[draft.seating] ?? 0);
    const nightLeft = NIGHT_CAPACITY - booked.total;

    if (!seating || draft.guests > seatingLeft || draft.guests > nightLeft) {
      handle.exec("ROLLBACK");
      const label = seating ? `${seating.time}` : "that seating";
      return {
        ok: false,
        code: "full",
        message: `${label} cannot take ${draft.guests} more ${draft.guests === 1 ? "guest" : "guests"} on this night. Try the other seating or another date.`,
      };
    }

    const insert = handle.prepare(
      `INSERT INTO reservations (reference, date, seating, guests, seat, name, email, notes, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)`,
    );

    let reference = "";
    for (let attempt = 0; attempt < 6; attempt += 1) {
      reference = makeReference();
      try {
        insert.run(
          reference,
          draft.date,
          draft.seating,
          draft.guests,
          draft.seat,
          draft.name,
          draft.email,
          draft.notes,
          created,
        );
        break;
      } catch (error) {
        const text = String(error);
        if (!text.includes("UNIQUE") || attempt === 5) throw error;
        reference = "";
      }
    }

    const row = handle.prepare("SELECT * FROM reservations WHERE reference = ?").get(reference);
    handle.exec("COMMIT");

    if (!row) {
      return { ok: false, code: "full", message: "The table could not be stored. Please try again." };
    }

    return { ok: true, reservation: toRecord(row) };
  } catch (error) {
    try {
      handle.exec("ROLLBACK");
    } catch {
      /* already rolled back */
    }
    throw error;
  }
}

export function listBetween(from: string, to: string): ReservationRecord[] {
  return db()
    .prepare(
      `SELECT * FROM reservations
        WHERE date >= ? AND date <= ? AND status = 'confirmed'
        ORDER BY date ASC, seating DESC, created_at ASC`,
    )
    .all(from, to)
    .map(toRecord);
}

export function findReservation(reference: string): ReservationRecord | null {
  const row = db()
    .prepare("SELECT * FROM reservations WHERE reference = ?")
    .get(reference);
  return row ? toRecord(row) : null;
}

function makeEnquiryReference(): string {
  const bytes = randomBytes(4);
  let out = "";
  for (const byte of bytes) out += ALPHABET[byte % ALPHABET.length];
  return `NCE-${out}`;
}

function toEnquiry(row: Record<string, unknown>): EnquiryRecord {
  return {
    id: Number(row.id),
    reference: String(row.reference),
    kind: String(row.kind) as EnquiryKind,
    date: String(row.date),
    guests: Number(row.guests),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone),
    notes: String(row.notes),
    status: String(row.status),
    createdAt: String(row.created_at),
  };
}

/** An enquiry is a request, not a held table — it never touches the night's covers. */
export function createEnquiry(draft: EnquiryDraft, now = new Date()): EnquiryRecord {
  const handle = db();
  const insert = handle.prepare(
    `INSERT INTO enquiries (reference, kind, date, guests, name, email, phone, notes, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`,
  );

  let reference = "";
  for (let attempt = 0; attempt < 6; attempt += 1) {
    reference = makeEnquiryReference();
    try {
      insert.run(
        reference,
        draft.kind,
        draft.date,
        draft.guests,
        draft.name,
        draft.email,
        draft.phone,
        draft.notes,
        now.toISOString(),
      );
      break;
    } catch (error) {
      const text = String(error);
      if (!text.includes("UNIQUE") || attempt === 5) throw error;
      reference = "";
    }
  }

  const row = handle.prepare("SELECT * FROM enquiries WHERE reference = ?").get(reference);
  if (!row) throw new Error("The enquiry could not be stored.");
  return toEnquiry(row);
}

export function findEnquiry(reference: string): EnquiryRecord | null {
  const row = db().prepare("SELECT * FROM enquiries WHERE reference = ?").get(reference);
  return row ? toEnquiry(row) : null;
}

export function recordMail(mail: {
  kind: MailKind;
  recipient: string;
  subject: string;
  body: string;
  status: MailStatus;
  error?: string;
  sentAt?: string;
}): void {
  db()
    .prepare(
      `INSERT INTO outbox (kind, recipient, subject, body, status, error, created_at, sent_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      mail.kind,
      mail.recipient,
      mail.subject,
      mail.body,
      mail.status,
      mail.error ?? null,
      new Date().toISOString(),
      mail.sentAt ?? null,
    );
}

export function outboxSummary(): { queued: number; failed: number } {
  const rows = db()
    .prepare("SELECT status, COUNT(*) AS n FROM outbox WHERE status != 'sent' GROUP BY status")
    .all();
  const summary = { queued: 0, failed: 0 };
  for (const row of rows) {
    const status = String(row.status);
    if (status === "queued" || status === "failed") summary[status] = Number(row.n);
  }
  return summary;
}

export function capacityWindows() {
  return SEATINGS.map((seating) => ({ ...seating, capacity: SEATING_CAPACITY }));
}

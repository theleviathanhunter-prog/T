import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { readSession } from "@/lib/reserve/auth";
import { NIGHT_CAPACITY, SEATINGS } from "@/lib/reserve/config";
import { addDays, formatLong, isOpenDay, mondayOf, todayISO } from "@/lib/reserve/dates";
import { bookedBetween, listBetween, outboxSummary, type ReservationRecord } from "@/lib/reserve/store";

export const metadata: Metadata = {
  title: "Reservations · the book",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function weekOffset(raw: string | undefined): number {
  const parsed = Number.parseInt(raw ?? "0", 10);
  if (!Number.isFinite(parsed)) return 0;
  return Math.max(-52, Math.min(52, parsed));
}

function seatingTime(id: string): string {
  return SEATINGS.find((seating) => seating.id === id)?.time ?? id;
}

function shortRange(from: string, to: string): string {
  const fmt = (iso: string) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short" }).format(
      new Date(`${iso}T12:00:00Z`),
    );
  return `${fmt(from)} — ${fmt(to)}`;
}

export default async function AdminBook({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  if (!(await readSession())) redirect("/admin/login");

  const { week } = await searchParams;
  const offset = weekOffset(week);
  const today = todayISO();
  const from = addDays(mondayOf(today), offset * 7);
  const to = addDays(from, 6);

  const reservations = listBetween(from, to);
  const booked = bookedBetween(from, to);
  const mail = outboxSummary();

  const days = Array.from({ length: 7 }, (_, index) => addDays(from, index));
  const covers = reservations.reduce((sum, reservation) => sum + reservation.guests, 0);
  const openNights = days.filter(isOpenDay).length;

  const byNight = new Map<string, ReservationRecord[]>();
  for (const reservation of reservations) {
    const list = byNight.get(reservation.date) ?? [];
    list.push(reservation);
    byNight.set(reservation.date, list);
  }

  return (
    <main className="admin">
      <div className="shell">
        <header className="admin-bar">
          <div>
            <p className="eyebrow">Reservations</p>
            <h1 className="admin-title">
              The book
              <span>{shortRange(from, to)}</span>
            </h1>
          </div>

          <nav className="admin-week" aria-label="Week">
            <Link href={`/admin?week=${offset - 1}`} aria-label="Previous week">
              ←
            </Link>
            <span>{offset === 0 ? "This week" : offset > 0 ? `In ${offset} week${offset === 1 ? "" : "s"}` : `${Math.abs(offset)} week${offset === -1 ? "" : "s"} ago`}</span>
            <Link href={`/admin?week=${offset + 1}`} aria-label="Next week">
              →
            </Link>
          </nav>

          <form method="post" action="/api/admin/session/logout">
            <button className="btn btn-ghost" type="submit">
              Sign out
            </button>
          </form>
        </header>

        <dl className="admin-summary">
          <div>
            <dt>Covers</dt>
            <dd>
              {covers}
              <span>of {openNights * NIGHT_CAPACITY}</span>
            </dd>
          </div>
          <div>
            <dt>Tables</dt>
            <dd>{reservations.length}</dd>
          </div>
          <div>
            <dt>Nights open</dt>
            <dd>
              {openNights}
              <span>of 7</span>
            </dd>
          </div>
          <div>
            <dt>Emails waiting</dt>
            <dd className={mail.queued + mail.failed > 0 ? "admin-warn" : undefined}>
              {mail.queued + mail.failed}
              <span>{mail.failed > 0 ? `${mail.failed} failed` : "queued"}</span>
            </dd>
          </div>
        </dl>

        {mail.queued + mail.failed > 0 ? (
          <p className="admin-notice">
            Confirmation emails are stored but not delivered — no mail provider is connected. Add{" "}
            <code>RESEND_API_KEY</code> to send them.
          </p>
        ) : null}

        <div className="admin-nights">
          {days.map((day) => {
            const open = isOpenDay(day);
            const nightReservations = byNight.get(day) ?? [];
            const nightCovers = booked[day]?.total ?? 0;

            return (
              <section
                key={day}
                className="admin-night"
                data-open={open ? "true" : "false"}
                aria-label={formatLong(day)}
              >
                <header className="admin-night-head">
                  <h2>
                    {formatLong(day)}
                    {day === today ? <em>today</em> : null}
                  </h2>
                  <p>
                    {open ? (
                      <>
                        <strong>{nightCovers}</strong> / {NIGHT_CAPACITY} covers
                      </>
                    ) : (
                      "Dark"
                    )}
                  </p>
                </header>

                {open && nightReservations.length === 0 ? (
                  <p className="admin-empty">Nothing booked.</p>
                ) : null}

                {open && nightReservations.length > 0 ? (
                  SEATINGS.map((seating) => {
                    const rows = nightReservations.filter(
                      (reservation) => reservation.seating === seating.id,
                    );
                    const seatingCovers = rows.reduce((sum, row) => sum + row.guests, 0);

                    return (
                      <div className="admin-seating" key={seating.id}>
                        <h3>
                          {seating.time}
                          <span>
                            {seatingCovers} {seatingCovers === 1 ? "cover" : "covers"}
                          </span>
                        </h3>

                        {rows.length === 0 ? (
                          <p className="admin-empty">Open.</p>
                        ) : (
                          <table className="admin-table">
                            <thead>
                              <tr>
                                <th scope="col">Ref</th>
                                <th scope="col">Guest</th>
                                <th scope="col">Party</th>
                                <th scope="col">Where</th>
                                <th scope="col">Notes</th>
                              </tr>
                            </thead>
                            <tbody>
                              {rows.map((reservation) => (
                                <tr key={reservation.reference}>
                                  <td className="admin-ref">{reservation.reference}</td>
                                  <td>
                                    <span className="admin-name">{reservation.name}</span>
                                    <a href={`mailto:${reservation.email}`}>{reservation.email}</a>
                                  </td>
                                  <td>{reservation.guests}</td>
                                  <td>{reservation.seat}</td>
                                  <td className="admin-notes">{reservation.notes || "—"}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                    );
                  })
                ) : null}
              </section>
            );
          })}
        </div>

        <p className="admin-back">
          <Link href="/admin/content">Content editor</Link> · <Link href="/">← Back to the site</Link>
        </p>
      </div>
    </main>
  );
}

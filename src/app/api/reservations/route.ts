import { NextResponse } from "next/server";
import { getAvailability } from "@/lib/reserve/availability";
import { confirmationEmail, passEmail } from "@/lib/reserve/emails";
import { deliver, passAddress } from "@/lib/reserve/mail";
import { createReservation } from "@/lib/reserve/store";
import { parseDraft } from "@/lib/reserve/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ errors: { form: "Send the booking as JSON." } }, { status: 400 });
  }

  const parsed = parseDraft(raw);
  if (!parsed.ok) {
    return NextResponse.json({ errors: parsed.errors }, { status: 400 });
  }

  const result = createReservation(parsed.draft);
  if (!result.ok) {
    return NextResponse.json(
      {
        errors: { seating: result.message },
        availability: getAvailability(parsed.draft.date),
      },
      { status: 409 },
    );
  }

  const reservation = result.reservation;
  const [confirmation, pass] = await Promise.all([
    deliver({ kind: "confirmation", to: reservation.email, ...confirmationEmail(reservation) }),
    deliver({ kind: "pass", to: passAddress, ...passEmail(reservation) }),
  ]);

  return NextResponse.json(
    {
      reservation: {
        reference: reservation.reference,
        date: reservation.date,
        seating: reservation.seating,
        guests: reservation.guests,
        seat: reservation.seat,
        name: reservation.name,
        email: reservation.email,
        notes: reservation.notes,
        status: reservation.status,
      },
      mail: { confirmation, pass },
      availability: getAvailability(reservation.date),
    },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}

import { NextResponse } from "next/server";
import { enquiryConfirmationEmail, enquiryHouseEmail } from "@/lib/reserve/emails";
import { deliver, eventsAddress } from "@/lib/reserve/mail";
import { parseEnquiry } from "@/lib/reserve/enquiry";
import { createEnquiry, type EnquiryRecord } from "@/lib/reserve/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ errors: { form: "Send the enquiry as JSON." } }, { status: 400 });
  }

  const parsed = parseEnquiry(raw);
  if (!parsed.ok) {
    return NextResponse.json({ errors: parsed.errors }, { status: 400 });
  }

  let enquiry: EnquiryRecord;
  try {
    enquiry = createEnquiry(parsed.draft);
  } catch {
    return NextResponse.json(
      { errors: { form: "The enquiry could not be stored. Call us and we will take it by hand." } },
      { status: 500 },
    );
  }

  const [guest, house] = await Promise.all([
    deliver({ kind: "enquiry-guest", to: enquiry.email, ...enquiryConfirmationEmail(enquiry) }),
    deliver({ kind: "enquiry", to: eventsAddress, ...enquiryHouseEmail(enquiry) }),
  ]);

  return NextResponse.json(
    {
      enquiry: {
        reference: enquiry.reference,
        kind: enquiry.kind,
        date: enquiry.date,
        guests: enquiry.guests,
        name: enquiry.name,
        email: enquiry.email,
        phone: enquiry.phone,
        notes: enquiry.notes,
        status: enquiry.status,
      },
      mail: { guest, house },
    },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}

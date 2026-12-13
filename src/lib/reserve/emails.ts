import { brand, privateDining } from "@/lib/content";
import { formatLong } from "./dates";
import { seatingById } from "./config";
import { roomFor } from "./enquiry";
import type { EnquiryRecord, ReservationRecord } from "./store";

const esc = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

type Mail = { subject: string; text: string; html: string };

function shell(title: string, body: string, footer: string): string {
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#121010;color:#efe6da;font-family:Georgia,'Times New Roman',serif">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#121010;padding:32px 16px">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#191514;border:1px solid #332a24">
          <tr><td style="padding:28px 32px 8px">
            <p style="margin:0 0 18px;font-size:12px;letter-spacing:.28em;color:#d7a25f;text-transform:uppercase">${esc(brand.wordmark)}</p>
            <h1 style="margin:0 0 16px;font-size:26px;line-height:1.2;font-weight:400;color:#f6efe4">${esc(title)}</h1>
          </td></tr>
          <tr><td style="padding:0 32px 28px;font-size:15px;line-height:1.65;color:#d8cfc3">${body}</td></tr>
          <tr><td style="padding:18px 32px 24px;border-top:1px solid #332a24;font-size:12px;line-height:1.6;color:#a3968a">${footer}</td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

const detailRows = (reservation: ReservationRecord) => {
  const seating = seatingById(reservation.seating);
  return [
    ["Night", formatLong(reservation.date)],
    ["Seating", seating ? seating.time : reservation.seating],
    ["Party", `${reservation.guests} ${reservation.guests === 1 ? "guest" : "guests"}`],
    ["Where", reservation.seat === "Either" ? "Counter or room, our call" : reservation.seat],
    ["Reference", reservation.reference],
  ] as const;
};

export function confirmationEmail(reservation: ReservationRecord): Mail {
  const rows = detailRows(reservation);
  const text = [
    `Your table is held at ${brand.name}.`,
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    reservation.notes ? `Your notes: ${reservation.notes}` : "",
    reservation.notes ? "" : null,
    `We are at ${brand.address[0]}, ${brand.address[1]}.`,
    `We hold the room for fifteen minutes. Anything changes, call ${brand.phone} or reply here.`,
    "",
    `${brand.name} · seven courses, written at dawn`,
  ]
    .filter((line) => line !== null)
    .join("\n");

  const html = shell(
    `Your table is held, ${esc(reservation.name.split(" ")[0])}.`,
    `<p style="margin:0 0 18px">${esc(`${reservation.guests} ${reservation.guests === 1 ? "guest" : "guests"} on ${formatLong(reservation.date)} at ${seatingById(reservation.seating)?.time ?? ""}.`)}</p>
     <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 18px">
       ${rows
         .map(
           ([label, value]) =>
             `<tr><td style="padding:6px 0;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#a3968a;width:38%">${esc(label)}</td><td style="padding:6px 0;font-size:15px;color:#f6efe4">${esc(value)}</td></tr>`,
         )
         .join("")}
     </table>
     ${
       reservation.notes
         ? `<p style="margin:0 0 18px;padding:12px 14px;border-left:2px solid #d7a25f;background:#1f1a17;font-size:14px">${esc(reservation.notes)}</p>`
         : ""
     }
     <p style="margin:0">We hold the room for fifteen minutes. Anything changes, reply to this email or call <a href="tel:${esc(brand.phoneHref)}" style="color:#d7a25f">${esc(brand.phone)}</a>.</p>`,
    `${esc(brand.address[0])} · ${esc(brand.address[1])}<br />${esc(brand.phone)} · ${esc(brand.email)}`,
  );

  return {
    subject: `Your table at ${brand.name} — ${formatLong(reservation.date)}, ${seatingById(reservation.seating)?.time ?? ""}`,
    text,
    html,
  };
}

export function passEmail(reservation: ReservationRecord): Mail {
  const seating = seatingById(reservation.seating);
  const text = [
    `NEW COVER · ${reservation.reference}`,
    "",
    `${reservation.guests} ${reservation.guests === 1 ? "guest" : "guests"} · ${formatLong(reservation.date)} · ${seating ? seating.time : reservation.seating} · ${reservation.seat}`,
    `${reservation.name} <${reservation.email}>`,
    "",
    reservation.notes ? `Notes: ${reservation.notes}` : "No notes.",
    "",
    `Booked ${new Date(reservation.createdAt).toUTCString()}`,
  ].join("\n");

  const html = shell(
    `New cover for the pass`,
    `<p style="margin:0 0 14px;font-family:ui-monospace,Menlo,monospace;font-size:13px;letter-spacing:.18em;color:#d7a25f">${esc(reservation.reference)}</p>
     <p style="margin:0 0 6px;font-size:18px;color:#f6efe4">${esc(`${reservation.guests} ${reservation.guests === 1 ? "guest" : "guests"} · ${formatLong(reservation.date)}`)}</p>
     <p style="margin:0 0 18px">${esc(`${seating ? seating.time : reservation.seating} · ${reservation.seat}`)}</p>
     <p style="margin:0 0 6px">${esc(reservation.name)} · <a href="mailto:${esc(reservation.email)}" style="color:#d7a25f">${esc(reservation.email)}</a></p>
     ${
       reservation.notes
         ? `<p style="margin:16px 0 0;padding:12px 14px;border-left:2px solid #d7a25f;background:#1f1a17;font-size:14px">${esc(reservation.notes)}</p>`
         : `<p style="margin:16px 0 0;color:#a3968a">No notes.</p>`
     }`,
    `Sent by the reservations system · ${esc(new Date(reservation.createdAt).toUTCString())}`,
  );

  return {
    subject: `[Pass] ${reservation.reference} · ${reservation.date} ${seating ? seating.time : ""} · ${reservation.guests}p`,
    text,
    html,
  };
}

const enquiryRows = (enquiry: EnquiryRecord) => {
  const room = roomFor(enquiry.kind);
  return [
    ["Room", room ? room.name : enquiry.kind],
    ["Night", formatLong(enquiry.date)],
    ["Party", `${enquiry.guests} guests`],
    ["Reference", enquiry.reference],
  ] as const;
};

export function enquiryConfirmationEmail(enquiry: EnquiryRecord): Mail {
  const room = roomFor(enquiry.kind);
  const rows = enquiryRows(enquiry);
  const roomName = room ? room.name : "the private room";

  const text = [
    `We have your enquiry for ${roomName}.`,
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    enquiry.phone ? `Phone: ${enquiry.phone}` : null,
    enquiry.notes ? `Your notes: ${enquiry.notes}` : null,
    enquiry.phone || enquiry.notes ? "" : null,
    "This is an enquiry, not a held table.",
    `${privateDining.answer} We will write back with a proposal and a deposit link.`,
    `Anything changes, call ${brand.phone} or reply here.`,
    "",
    `${brand.name} · seven courses, written at dawn`,
  ]
    .filter((line) => line !== null)
    .join("\n");

  const html = shell(
    `We have your enquiry, ${esc(enquiry.name.split(" ")[0])}.`,
    `<p style="margin:0 0 18px">${esc(`${roomName}, ${enquiry.guests} guests on ${formatLong(enquiry.date)}.`)}</p>
     <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 18px">
       ${rows
         .map(
           ([label, value]) =>
             `<tr><td style="padding:6px 0;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#a3968a;width:38%">${esc(label)}</td><td style="padding:6px 0;font-size:15px;color:#f6efe4">${esc(value)}</td></tr>`,
         )
         .join("")}
     </table>
     ${enquiry.phone ? `<p style="margin:0 0 8px;color:#a3968a">Phone: ${esc(enquiry.phone)}</p>` : ""}
     ${
       enquiry.notes
         ? `<p style="margin:0 0 18px;padding:12px 14px;border-left:2px solid #d7a25f;background:#1f1a17;font-size:14px">${esc(enquiry.notes)}</p>`
         : ""
     }
     <p style="margin:0 0 10px;color:#f6efe4">This is an enquiry, not a held table.</p>
     <p style="margin:0">${esc(privateDining.answer)} We will write back with a proposal and a deposit link. Anything changes, call <a href="tel:${esc(brand.phoneHref)}" style="color:#d7a25f">${esc(brand.phone)}</a>.</p>`,
    `${esc(brand.address[0])} · ${esc(brand.address[1])}<br />${esc(brand.phone)} · ${esc(privateDining.eventsEmail)}`,
  );

  return {
    subject: `Your enquiry at ${brand.name} — ${formatLong(enquiry.date)}`,
    text,
    html,
  };
}

export function enquiryHouseEmail(enquiry: EnquiryRecord): Mail {
  const room = roomFor(enquiry.kind);
  const roomName = room ? room.name : enquiry.kind;

  const text = [
    `NEW ENQUIRY · ${enquiry.reference}`,
    "",
    `${roomName} · ${enquiry.guests} guests · ${formatLong(enquiry.date)}`,
    `${enquiry.name} <${enquiry.email}>${enquiry.phone ? ` · ${enquiry.phone}` : ""}`,
    "",
    enquiry.notes ? `Notes: ${enquiry.notes}` : "No notes.",
    "",
    "Not a held table. Reply with the proposal and the deposit link.",
    `Asked ${new Date(enquiry.createdAt).toUTCString()}`,
  ].join("\n");

  const html = shell(
    `Private dining enquiry`,
    `<p style="margin:0 0 14px;font-family:ui-monospace,Menlo,monospace;font-size:13px;letter-spacing:.18em;color:#d7a25f">${esc(enquiry.reference)}</p>
     <p style="margin:0 0 6px;font-size:18px;color:#f6efe4">${esc(`${roomName} · ${enquiry.guests} guests`)}</p>
     <p style="margin:0 0 18px">${esc(formatLong(enquiry.date))}</p>
     <p style="margin:0 0 6px">${esc(enquiry.name)} · <a href="mailto:${esc(enquiry.email)}" style="color:#d7a25f">${esc(enquiry.email)}</a></p>
     ${enquiry.phone ? `<p style="margin:0 0 6px;color:#a3968a">${esc(enquiry.phone)}</p>` : ""}
     ${
       enquiry.notes
         ? `<p style="margin:16px 0 0;padding:12px 14px;border-left:2px solid #d7a25f;background:#1f1a17;font-size:14px">${esc(enquiry.notes)}</p>`
         : `<p style="margin:16px 0 0;color:#a3968a">No notes.</p>`
     }
     <p style="margin:18px 0 0;color:#a3968a">Not a held table. Reply with the proposal and the deposit link.</p>`,
    `Sent by the reservations system · ${esc(new Date(enquiry.createdAt).toUTCString())}`,
  );

  return {
    subject: `[Events] ${enquiry.reference} · ${roomName} · ${enquiry.date} · ${enquiry.guests}p`,
    text,
    html,
  };
}

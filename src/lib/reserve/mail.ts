import { brand, privateDining } from "@/lib/content";
import { recordMail, type MailKind, type MailStatus } from "./store";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

export const mailFrom = process.env.MAIL_FROM || `${brand.name} <${brand.email}>`;
export const passAddress = process.env.PASS_EMAIL || brand.passEmail;
export const eventsAddress = process.env.EVENTS_EMAIL || privateDining.eventsEmail;

export type Outgoing = {
  kind: MailKind;
  to: string;
  subject: string;
  text: string;
  html: string;
};

/**
 * Delivers through Resend when a key is configured. Without one the message
 * is stored in the outbox and reported as queued — never pretended to be sent.
 */
export async function deliver(mail: Outgoing): Promise<MailStatus> {
  const key = process.env.RESEND_API_KEY;

  if (!key) {
    recordMail({
      kind: mail.kind,
      recipient: mail.to,
      subject: mail.subject,
      body: mail.text,
      status: "queued",
    });
    return "queued";
  }

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: mailFrom,
        to: [mail.to],
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Resend ${response.status}: ${(await response.text()).slice(0, 240)}`);
    }

    recordMail({
      kind: mail.kind,
      recipient: mail.to,
      subject: mail.subject,
      body: mail.text,
      status: "sent",
      sentAt: new Date().toISOString(),
    });
    return "sent";
  } catch (error) {
    recordMail({
      kind: mail.kind,
      recipient: mail.to,
      subject: mail.subject,
      body: mail.text,
      status: "failed",
      error: error instanceof Error ? error.message : String(error),
    });
    return "failed";
  }
}

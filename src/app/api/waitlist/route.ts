import { after } from "next/server";

import { waitlistSchema } from "@/lib/waitlist-schema";
import { isRateLimited, clientIp } from "@/lib/rate-limit";
import { recordLead } from "@/lib/leads";
import {
  resend,
  MAIL_FROM,
  MAIL_TO,
  MAIL_REQUIRED,
  mailMisconfigured,
} from "@/lib/mail";
import { buildConfirmation } from "@/lib/waitlist-confirmation";

/**
 * The Viridian waitlist.
 *
 * Signups are emailed through for now; HubSpot is planned, at which point
 * this handler gains a second write rather than changing shape.
 */

// Sending email is a side effect — never prerender or cache this.
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (isRateLimited(clientIp(request))) {
    return Response.json(
      { error: "Too many requests. Please try again in a minute." },
      { status: 429 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = waitlistSchema.safeParse(payload);
  if (!parsed.success) {
    return Response.json(
      { error: "Validation failed.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const { email, name, phone, zip, website } = parsed.data;

  // Honeypot tripped. Answer exactly as success would so a bot learns
  // nothing from the response, but send nothing.
  if (website) {
    console.info("[waitlist] honeypot tripped", { email });
    return Response.json({ ok: true, delivered: false });
  }

  const body = `
New Viridian waitlist signup

Email: ${email}
Name:  ${name || "(not provided)"}
Phone: ${phone || "(not provided)"}
Zip:   ${zip || "(not provided)"}
  `.trim();

  /**
   * Scheduled, not awaited. `after` runs once the response is finished, so
   * recordLead can retry for the best part of a minute without a visitor
   * watching a spinner — and the docs are explicit that it still runs when
   * the response did not complete successfully, which is what preserves
   * the old rule that a mail failure must not cost the record.
   *
   * After the honeypot check above, so a bot's details never reach the
   * table — the lead desk should hold people, not traps that worked.
   *
   * The zip goes in `location`: it is the only place this form says where
   * someone is, and a rep sorting the waitlist by area needs it in the
   * column they sort by rather than buried in a note.
   */
  after(() =>
    recordLead({
      source: "viridian",
      email,
      full_name: name || undefined,
      /* `|| undefined`, not the raw value: an empty string would land in
         `leads.phone` as "" rather than null, and the portal computes
         `may_text` from Boolean(phone) — "" is falsy today, but a column
         that is sometimes null and sometimes empty is a bug waiting for
         the first check that uses `!= null`. */
      phone: phone || undefined,
      location: zip || undefined,
    }),
  );

  if (!resend) {
    if (MAIL_REQUIRED) return mailMisconfigured("waitlist");
    console.info("[waitlist] signup (no RESEND_API_KEY — local)", {
      email,
      name,
      zip,
    });
    return Response.json({ ok: true, delivered: false });
  }

  try {
    const { error } = await resend.emails.send({
      from: MAIL_FROM,
      to: MAIL_TO,
      replyTo: email,
      subject: `Viridian waitlist — ${email}`,
      text: body,
    });

    if (error) {
      console.error("[waitlist] Resend rejected the send", error);
      return Response.json({ error: "Failed to record signup." }, { status: 502 });
    }
  } catch (err) {
    console.error("[waitlist] unexpected error sending email", err);
    return Response.json({ error: "Failed to record signup." }, { status: 502 });
  }

  // Confirmation to the subscriber. HTML with a text alternative, so a
  // client that strips HTML still gets the message; the postal address
  // rides in the footer of both.
  const confirmation = buildConfirmation(email);
  try {
    await resend.emails.send({
      from: MAIL_FROM,
      to: email,
      subject: confirmation.subject,
      html: confirmation.html,
      text: confirmation.text,
    });
  } catch (err) {
    // The signup itself already succeeded; a failed confirmation must not
    // turn that into an error for the person who just signed up.
    console.error("[waitlist] confirmation send failed", err);
  }

  console.info("[waitlist] signup recorded", { email, zip });
  return Response.json({ ok: true, delivered: true });
}

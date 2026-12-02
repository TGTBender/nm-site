import { after } from "next/server";

import { inquirySchema, describeInquiry } from "@/lib/inquiry-schema";
import { isRateLimited, clientIp } from "@/lib/rate-limit";
import { recordLead } from "@/lib/leads";
import {
  resend,
  MAIL_FROM,
  MAIL_TO,
  MAIL_REQUIRED,
  mailMisconfigured,
} from "@/lib/mail";

/**
 * One endpoint for the oil field briefing, The BGE early list and the
 * Longevity Project interest form.
 *
 * Replaces /api/contact, which was shaped around a quote request that no
 * longer exists — the BGE form dropped its format and zip fields when the
 * lane moved to supersacks only and to an early list.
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

  const parsed = inquirySchema.safeParse(payload);
  if (!parsed.success) {
    return Response.json(
      { error: "Validation failed.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const data = parsed.data;

  // Honeypot. Answer exactly as a success would, so a bot learns nothing
  // from the response — no mail is sent and nothing is logged as real.
  if (data.website) {
    console.info("[inquiry] honeypot tripped", { kind: data.kind });
    return Response.json({ ok: true, delivered: false });
  }

  /**
   * Scheduled, not awaited. `after` runs the callback once the response is
   * finished, so recordLead can retry without the visitor waiting on it —
   * and it still runs when the response did not complete successfully,
   * which is what preserves the old rule that a mail failure must not cost
   * the record. recordLead never throws and never changes what the visitor
   * is told; the email below remains what decides the response.
   *
   * The oil field form collects a volume and `leads` has no column for one.
   * Rather than drop it or add a column only one lane uses, it goes into the
   * message, which is where a rep reads the rest of the context anyway.
   */
  after(() =>
    recordLead(
      data.kind === "oil-field"
        ? {
            source: "oil_field",
            email: data.email,
            full_name: data.name,
            company: data.company,
            phone: data.phone || undefined,
            location: data.site,
            message: [data.volume && `Estimated volume: ${data.volume}`, data.message]
              .filter(Boolean)
              .join("\n\n") || undefined,
          }
        : data.kind === "bge"
          ? {
              source: "bge",
              email: data.email,
              full_name: data.name,
              /* Optional on this form, so it is only sent when given. An
                 empty string would land in `leads.company` as "" rather than
                 null, and every "do we know the business" check downstream
                 would then have to test for both. */
              company: data.company || undefined,
              /* Required by the schema, so no fallback: if it is missing the
                 submission never got here. This is the field SOP-02 needs. */
              phone: data.phone,
              location: data.location,
              message: data.message || undefined,
            }
          : {
              source: "longevity",
              email: data.email,
              full_name: data.name,
              phone: data.phone || undefined,
              involvement: data.involvement,
              message: data.message || undefined,
            },
    ),
  );

  const { subject, body } = describeInquiry(data);

  if (!resend) {
    // Deployed with no credentials is an outage, not a dev convenience:
    // say so rather than reporting a success nobody received.
    if (MAIL_REQUIRED) return mailMisconfigured("inquiry");

    // Local development: log instead of sending so the forms stay
    // exercisable end to end without credentials.
    console.info("[inquiry] submission (no RESEND_API_KEY — local)", {
      kind: data.kind,
      subject,
    });
    return Response.json({ ok: true, delivered: false });
  }

  try {
    const { error } = await resend.emails.send({
      from: MAIL_FROM,
      to: MAIL_TO,
      replyTo: data.email,
      subject,
      text: body,
    });

    if (error) {
      console.error("[inquiry] Resend rejected the send", error);
      return Response.json({ error: "Failed to send." }, { status: 502 });
    }
  } catch (err) {
    console.error("[inquiry] unexpected error sending email", err);
    return Response.json({ error: "Failed to send." }, { status: 502 });
  }

  console.info("[inquiry] email sent", { kind: data.kind });
  return Response.json({ ok: true, delivered: true });
}

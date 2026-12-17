import { after } from "next/server";
import { z } from "zod";

import {
  describeApplication,
  submitApplication,
  type ApplicationInput,
} from "@/lib/applications";
import { getJob } from "@/lib/jobs";
import {
  resend,
  MAIL_FROM,
  MAIL_REQUIRED,
  CAREERS_TO,
  CAREERS_PUBLIC,
} from "@/lib/mail";
import { isRateLimited, clientIp } from "@/lib/rate-limit";

/**
 * Applying for a posted role.
 *
 * THE ORDER IS DELIBERATE and it is the opposite of /api/inquiry.
 *
 *   1. Record it in nm-api, AWAITED. The row is what carries the
 *      one-per-role check and the date the seven-day promise is counted
 *      from. Telling somebody "thank you" when no row exists means they
 *      find out by waiting, which is the one failure this page cannot
 *      afford.
 *   2. If that worked, say thank you and send the notification after the
 *      response — nobody is waiting on the email.
 *   3. If it did NOT work, send the whole application by mail and wait for
 *      it. A human with it in an inbox is a late application; a lost one
 *      is a person we silently ignored for seven days. Only when that also
 *      fails does the applicant get an error, and it carries the address.
 *
 * THE QUESTIONS ARE READ FROM THE ROLE, not taken from the form. A client
 * can send any array it likes; what the answers are labelled as in the
 * inbox comes from the posted role. Otherwise the email is written by
 * whoever submitted it.
 */
export const dynamic = "force-dynamic";

const schema = z.object({
  slug: z.string().trim().min(1).max(120),
  full_name: z.string().trim().min(1, "Tell us your name.").max(200),
  email: z.string().trim().email("That email address does not look right.").max(320),
  phone: z.string().trim().max(60).optional().or(z.literal("")),
  knockout_answers: z.array(z.string().max(40)).max(8).optional(),
  answers: z.array(z.string().max(4_000)).max(8).optional(),
  /* Honeypot, as on the other forms. */
  website: z.string().max(200).optional(),
});

export async function POST(request: Request) {
  if (isRateLimited(clientIp(request), 3)) {
    return Response.json(
      { error: "Too many submissions. Please try again in a minute." },
      { status: 429 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    return Response.json(
      { error: "Validation failed.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }
  const data = parsed.data;

  /* Answers exactly as a success would, so a bot learns nothing. */
  if (data.website) {
    console.info("[apply] honeypot tripped", { slug: data.slug });
    return Response.json({ ok: true });
  }

  const job = await getJob(data.slug);
  if (!job) {
    return Response.json(
      { error: "That role is no longer posted." },
      { status: 404 },
    );
  }

  const input: ApplicationInput = {
    slug: data.slug,
    full_name: data.full_name,
    email: data.email,
    phone: data.phone || undefined,
    knockout_answers: data.knockout_answers ?? [],
    answers: data.answers ?? [],
  };

  const result = await submitApplication(input);

  if (result.ok) {
    const { subject, body } = describeApplication(
      input,
      job.title,
      job.knockouts,
      job.questions,
      true,
    );
    /* After the response: the applicant should not watch a spinner while
       we send ourselves a copy of something we have already stored. */
    after(async () => {
      if (!resend) {
        console.info("[apply] recorded, no RESEND_API_KEY so no notification", {
          slug: data.slug,
        });
        return;
      }
      const { error } = await resend.emails.send({
        from: MAIL_FROM,
        to: CAREERS_TO,
        replyTo: input.email,
        subject,
        text: body,
      });
      if (error) {
        /* The row exists, so nothing is lost — but the inbox is how
           anybody finds out an application arrived today. */
        console.error("[apply] recorded but the notification failed", error);
      }
    });
    return Response.json({ ok: true, role: job.title });
  }

  if (result.kind === "duplicate" || result.kind === "unavailable") {
    return Response.json(
      { error: result.message, duplicate: result.kind === "duplicate" },
      { status: 409 },
    );
  }

  /* The write failed. Mail the whole thing and WAIT for it, because this
     email is now the only copy. */
  const { subject, body } = describeApplication(
    input,
    job.title,
    job.knockouts,
    job.questions,
    false,
  );

  if (!resend) {
    if (MAIL_REQUIRED) {
      console.error(
        "[apply] the application reached neither the portal nor an inbox — " +
          "nm-api refused it and there is no RESEND_API_KEY.",
      );
      return Response.json(
        {
          error: `We could not receive that just now. Please email ${CAREERS_PUBLIC} and we will pick it up.`,
        },
        { status: 503 },
      );
    }
    console.info("[apply] not recorded, no mail locally — would have sent", { subject });
    return Response.json({ ok: true, role: job.title, delivered: false });
  }

  try {
    const { error } = await resend.emails.send({
      from: MAIL_FROM,
      to: CAREERS_TO,
      replyTo: input.email,
      subject,
      text: body,
    });
    if (error) throw error;
  } catch (err) {
    console.error("[apply] application lost — portal refused it and mail failed", err);
    return Response.json(
      {
        error: `We could not receive that just now. Please email ${CAREERS_PUBLIC} and we will pick it up.`,
      },
      { status: 503 },
    );
  }

  console.warn("[apply] not recorded in the portal; delivered by email only", {
    slug: data.slug,
  });
  return Response.json({ ok: true, role: job.title });
}

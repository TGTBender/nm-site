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

/**
 * What the applicant gets back, in their own inbox.
 *
 * No marketing, no next steps they did not ask for, and no promise this
 * page has not already made. It repeats the seven days because that is
 * the thing they will be counting, and it names the address to chase on
 * so the promise has somewhere to be held to.
 */
function applicantCopy(name: string, role: string): string {
  const first = name.trim().split(/\s+/)[0] ?? name.trim();
  return [
    `${first},`,
    "",
    `We have your application for ${role}. A person reads every one.`,
    "",
    "You will hear from us within seven days — yes or no, either way.",
    `If you do not, write to ${CAREERS_PUBLIC} and chase us on it.`,
    "",
    "There is nothing else to send, and nothing to pay. We will never ask",
    "you for your date of birth, an ID number or a fee.",
    "",
    "Nature's Mastermind",
  ].join("\n");
}

const schema = z.object({
  slug: z.string().trim().min(1).max(120),
  full_name: z.string().trim().min(1, "Tell us your name.").max(200),
  email: z.string().trim().email("That email address does not look right.").max(320),
  phone: z.string().trim().max(60).optional().or(z.literal("")),
  city: z.string().trim().max(120).optional().or(z.literal("")),
  linkedin: z.string().trim().max(300).optional().or(z.literal("")),
  source: z.string().trim().max(120).optional().or(z.literal("")),
  referred_by: z.string().trim().max(200).optional().or(z.literal("")),
  /* Ticked, with a message that names what they agreed to. Required,
     because the design puts the privacy notice behind this box and an
     application stored without it has no record of permission. */
  consent: z.boolean().refine((v) => v === true, {
    message: "Please tick the box so we can keep your application on file.",
  }),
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
    const issues = parsed.error.flatten().fieldErrors;
    /* The first field's own sentence, not "Validation failed." Every
       message in the schema is written to be read by the applicant, and
       a form that says only that something is wrong makes somebody hunt
       for which thing — on the one page where giving up costs us the
       candidate. */
    const first = Object.values(issues).flat().find(Boolean);
    return Response.json(
      { error: first ?? "Something in that form did not go through.", issues },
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
    city: data.city || undefined,
    linkedin: data.linkedin || undefined,
    source: data.source || undefined,
    referred_by: data.referred_by || undefined,
    consent: true,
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

      /* AND A COPY TO THE APPLICANT. The build notes ask for it, and it
         is the cheapest thing on this page that builds trust: it proves
         the address they typed works, which is the address the seven-day
         answer goes to. Sent second and separately — if ours fails we
         want theirs to go anyway, and the other way round. */
      const confirmation = await resend.emails.send({
        from: MAIL_FROM,
        to: input.email,
        /* REPLY GOES TO THE REAL INBOX, not to the address printed in
           the body. CAREERS_PUBLIC is an alias on a forwarder and may
           not exist yet; a confirmation whose Reply-To bounces is worse
           than no confirmation, because the candidate believes they have
           answered us. The body still names the public address — that is
           what we want on a page and in a signature — but hitting reply
           always reaches somebody. */
        replyTo: CAREERS_TO,
        subject: `We have your application — ${job.title}`,
        text: applicantCopy(input.full_name, job.title),
      });
      if (confirmation.error) {
        console.error("[apply] no confirmation to the applicant", confirmation.error);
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

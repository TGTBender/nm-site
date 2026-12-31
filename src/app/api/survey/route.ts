import { after } from "next/server";

import { resend, MAIL_FROM, MAIL_REQUIRED, MAIL_TO } from "@/lib/mail";
import { isRateLimited, clientIp } from "@/lib/rate-limit";
import { describeSurvey, submitSurvey, surveyEmailHtml, type SurveyInput } from "@/lib/survey";
import { CONTACT_FIELDS, SECTIONS, STATES, visibleSections } from "@/lib/surveyQuestions";

/**
 * Receiving a founding buyer survey.
 *
 * THE ORDER IS THE SAME AS /api/apply AND FOR THE SAME REASON.
 *
 *   1. Record it in nm-api, AWAITED. Somebody who ticks the founding buyer
 *      box is told they are on the list; if no row exists they are not,
 *      and they find out when we open and nobody calls.
 *   2. If that worked, say thank you and mail the copy after the response.
 *      Nobody is waiting on the email.
 *   3. If it did NOT work, mail the whole thing and wait for it. A human
 *      with five minutes of a nursery's answers in an inbox is a response
 *      somebody re-keys; a lost one is five minutes of their day we threw
 *      away. Only when that also fails does the sender see an error.
 *
 * WHAT IS VALIDATED HERE RATHER THAN IN nm-api. The question set lives in
 * lib/surveyQuestions.ts, which only this side imports — which questions
 * exist, which are required, which answer keys are allowed through. nm-api
 * checks what the TABLE guarantees (contact details, state, consent, the
 * five business types) and takes the answers blob as given. One copy of
 * the question list, checked where it lives.
 *
 * ALLOWED KEYS ARE COMPUTED FROM THE VISIBLE SECTIONS, not from what
 * arrived. A client may send any object it likes; anything that is not a
 * question we asked — plus its _other and _unit companions — is dropped
 * before it reaches the database rather than stored as a surprise column
 * in the jsonb.
 */
export const dynamic = "force-dynamic";

const MAX_TEXT = 2_000;
const clean = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** A stored value back into the words it was chosen from, for the email. */
function labelFor(questionId: string, value: string): string {
  for (const section of SECTIONS) {
    for (const q of section.questions) {
      if (q.id === questionId && "options" in q) {
        return q.options.find((o) => o.value === value)?.label ?? value;
      }
      if (`${q.id}_unit` === questionId && "unitOptions" in q && q.unitOptions) {
        return q.unitOptions.find((o) => o.value === value)?.label ?? value;
      }
    }
  }
  if (value === "yes") return "Yes";
  if (value === "no") return "No";
  return value;
}

export async function POST(request: Request) {
  /* Eight an hour would be the nm-api ceiling; this one is per minute and
     is only about a flood against one warm instance. The real limit is
     nm-api's — see the caveat in lib/rate-limit.ts. */
  if (isRateLimited(clientIp(request), 4)) {
    return Response.json(
      { error: "Too many submissions. Please try again in a minute." },
      { status: 429 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  /* Answers exactly as a success would, so a bot learns nothing. */
  if (clean(body.website)) {
    console.info("[survey] honeypot tripped");
    return Response.json({ ok: true });
  }

  const rawAnswers: Record<string, unknown> =
    body.answers && typeof body.answers === "object" && !Array.isArray(body.answers)
      ? (body.answers as Record<string, unknown>)
      : {};

  const contactIn: Record<string, unknown> =
    body.contact && typeof body.contact === "object" && !Array.isArray(body.contact)
      ? (body.contact as Record<string, unknown>)
      : {};

  /* Which keys this submission is allowed to carry, from which sections
     were actually on screen for the answers given. */
  const allowed = new Set<string>();
  for (const s of visibleSections(rawAnswers)) {
    for (const q of s.questions) {
      allowed.add(q.id);
      allowed.add(`${q.id}_other`);
      allowed.add(`${q.id}_unit`);
    }
  }

  const answers: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(rawAnswers)) {
    if (!allowed.has(k)) continue;
    if (Array.isArray(v)) {
      answers[k] = v
        .filter((x): x is string => typeof x === "string")
        .map((x) => x.slice(0, 80))
        .slice(0, 20);
    } else if (typeof v === "string") {
      answers[k] = v.trim().slice(0, MAX_TEXT);
    }
  }

  /* Required checked against the sections visible for the CLEANED answers,
     not the raw ones: if the only thing that made the nursery section
     appear was a key we just dropped, its questions were not really asked. */
  for (const s of visibleSections(answers)) {
    for (const q of s.questions) {
      if (!q.required) continue;
      const v = answers[q.id];
      if (v === undefined || v === "" || (Array.isArray(v) && v.length === 0)) {
        return Response.json({ error: `Please answer: ${q.label}` }, { status: 422 });
      }
    }
  }

  const contact: Record<string, string> = {};
  for (const f of CONTACT_FIELDS) {
    contact[f.id] = clean(contactIn[f.id], f.id === "email" ? 254 : 160);
    if (f.required && !contact[f.id]) {
      return Response.json({ error: `Please fill in: ${f.label}` }, { status: 422 });
    }
  }

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact.email ?? "")) {
    return Response.json({ error: "Please check your email address." }, { status: 422 });
  }

  const state = clean(contactIn.state, 8);
  if (!STATES.some((s) => s.value === state)) {
    return Response.json({ error: "Please choose a state." }, { status: 422 });
  }

  if (body.consent !== true) {
    return Response.json({ error: "Please allow us to contact you." }, { status: 422 });
  }

  const input: SurveyInput = {
    ref_code: clean(body.refCode, 32) || undefined,
    business_name: contact.business_name ?? "",
    contact_name: contact.contact_name ?? "",
    contact_role: contact.contact_role || undefined,
    email: (contact.email ?? "").toLowerCase(),
    phone: contact.phone || undefined,
    city: contact.city ?? "",
    state,
    business_type: typeof answers.business_type === "string" ? answers.business_type : undefined,
    answers,
    first_in_line: body.firstInLine === true,
    consent: true,
  };

  const result = await submitSurvey(input);

  /* The sections as they were asked, for the email's headings. */
  const asked = visibleSections(answers).map((s) => ({
    title: s.title,
    questions: s.questions.map((q) => ({ id: q.id, label: q.label })),
  }));

  if (result.ok) {
    const { subject, body: text } = describeSurvey(input, asked, labelFor, result.credit, true);
    const html = surveyEmailHtml(input, asked, labelFor, result.credit, true);
    /* After the response: nobody should watch a spinner while we send
       ourselves a copy of something already stored. */
    after(async () => {
      if (!resend) {
        console.info("[survey] recorded, no RESEND_API_KEY so no notification", {
          business: input.business_name,
        });
        return;
      }
      const { error } = await resend.emails.send({
        from: MAIL_FROM,
        to: MAIL_TO,
        replyTo: input.email,
        subject,
        text,
        html,
      });
      if (error) {
        /* The row exists, so nothing is lost — but the inbox is how
           anybody finds out one arrived today. */
        console.error("[survey] recorded but the notification failed", error);
      }
    });
    return Response.json({ ok: true, firstInLine: input.first_in_line });
  }

  if (result.kind === "rejected" || result.kind === "rate_limited") {
    return Response.json(
      { error: result.message },
      { status: result.kind === "rate_limited" ? 429 : 422 },
    );
  }

  /* The write failed. Mail the whole thing and WAIT, because this email is
     now the only copy of it. */
  /* UNKNOWN, NOT NOBODY. nm-api never accepted this response, so it
     never resolved the code either — whether it credits anyone is a
     thing we were not told, and the email says nothing about it. */
  const credit = { kind: "unknown" } as const;
  const { subject, body: text } = describeSurvey(input, asked, labelFor, credit, false);
  const html = surveyEmailHtml(input, asked, labelFor, credit, false);

  if (!resend) {
    if (MAIL_REQUIRED) {
      console.error(
        "[survey] the response reached neither the database nor an inbox — " +
          "nm-api refused it and there is no RESEND_API_KEY.",
      );
      return Response.json(
        {
          error: `We could not receive that just now. Please email ${MAIL_TO} and we will pick it up.`,
        },
        { status: 503 },
      );
    }
    console.info("[survey] not recorded, no mail locally — would have sent", { subject });
    return Response.json({ ok: true, firstInLine: input.first_in_line, delivered: false });
  }

  try {
    const { error } = await resend.emails.send({
      from: MAIL_FROM,
      to: MAIL_TO,
      replyTo: input.email,
      subject,
      text,
      html,
    });
    if (error) throw error;
  } catch (err) {
    console.error("[survey] response lost — nm-api refused it and mail failed", err);
    return Response.json(
      {
        error: `We could not receive that just now. Please email ${MAIL_TO} and we will pick it up.`,
      },
      { status: 503 },
    );
  }

  console.warn("[survey] not recorded in the database; delivered by email only", {
    business: input.business_name,
  });
  return Response.json({ ok: true, firstInLine: input.first_in_line });
}

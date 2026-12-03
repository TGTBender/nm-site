import { randomUUID } from "node:crypto";

import { MAIL_FROM, MAIL_TO, resend } from "./mail";

/**
 * Recording a lead in the database, alongside the email.
 *
 * Until now a form submission became an email and nothing else. That is
 * fine for a person watching an inbox and useless to the agent portal,
 * whose lead desk reads the `leads` table.
 *
 * So submissions go to BOTH places. Not instead: a lead is the most
 * expensive thing on this site to lose, and two independent records mean
 * either system can fail without losing it.
 *
 * BEST EFFORT, ALWAYS. Nothing here may change what the visitor is told.
 * The one thing that would be worse than losing a lead to a database is
 * showing a buyer an error after we already have their details.
 *
 * ──────────────────────────────────────────────────────────────────────
 * WHAT CHANGED, AND WHY IT HAD TO.
 *
 * "Best effort" was one attempt and a console.error. Testing the phone
 * fields on 2026-12-01, two of three submissions answered the visitor with
 * {ok:true} and never reached the table — not a timeout, a connection that
 * failed outright. Every one of them is a buyer who filled in a form, was
 * thanked, and does not exist on the lead desk. The only trace was a line
 * in a log nobody reads.
 *
 * Three things close that, and the first one is what makes the other two
 * possible.
 *
 * 1. IT NO LONGER RUNS IN THE REQUEST. The old version awaited the POST
 *    inside the handler, with a comment explaining that a promise left
 *    running on a serverless platform may never finish — true, and the
 *    reason retries were impossible: every extra attempt was time a
 *    visitor spent watching a spinner. next/server's `after` is the
 *    supported way out. The callback runs once the response is finished,
 *    within the route's max duration, and the docs are explicit that it
 *    runs even when the response did not complete successfully — so the
 *    old ordering guarantee, that a mail failure must not cost the record,
 *    still holds by a different mechanism.
 *
 * 2. IT RETRIES. The observed failure was transient; every attempt after
 *    those two succeeded. Nothing but a 4xx is treated as final, because a
 *    4xx means the payload is wrong and sending it again changes nothing.
 *
 * 3. IT TELLS SOMEBODY WHEN IT GIVES UP. A lead that cannot be recorded
 *    now produces an email carrying the whole enquiry, so it can be typed
 *    in by hand. That is the difference between a lost lead and a late
 *    one, and it is the actual fix — the retries only make it rarer.
 * ──────────────────────────────────────────────────────────────────────
 */

/**
 * Defaulted rather than required, following lib/og.ts. A stable public
 * hostname on a domain the business owns should not need an environment
 * variable set correctly in three places before a lead can be recorded.
 */
const API = (
  process.env.NM_API_URL ?? "https://api.naturesmastermind.org"
).replace(/\/+$/, "");

/**
 * Ten seconds per attempt, where it used to be four.
 *
 * Four was chosen to avoid holding a visitor on a spinner, which no longer
 * applies — nobody is waiting. A cold function on the other end can take
 * longer than four seconds to answer, and cutting it off at four turns a
 * slow start into a lost lead.
 */
const TIMEOUT_MS = 10_000;

/** Attempts in total, not retries after the first. */
const ATTEMPTS = 4;

/** Waits between attempts. One short, in case it was a blip; then longer,
 *  in case something is restarting. Worst case is about 55 seconds, which
 *  is nothing now that it is not in front of anyone. */
const BACKOFF_MS = [1_000, 5_000, 15_000];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Mirrors the columns on `leads`; everything but source and email is optional. */
export type LeadInput = {
  /** Which form. Matches the values named in migration 001. */
  source: "bge" | "viridian" | "longevity" | "oil_field";
  email: string;
  full_name?: string | undefined;
  phone?: string | undefined;
  company?: string | undefined;
  location?: string | undefined;
  involvement?: string | undefined;
  message?: string | undefined;
  /**
   * What else they asked to hear about, as lowercase slugs — today just
   * ["canopy"], from the box on the Viridian waitlist.
   *
   * Its own field rather than a line in `message`, because the portal
   * renders `message` under the heading "What they wrote on the form"
   * and this is not something they wrote. nm-api migration 048 carries
   * the column; the API lower-cases and de-duplicates, so this only has
   * to send what the form was told.
   */
  interests?: string[] | undefined;
};

/**
 * A 4xx is the payload's fault and will be the payload's fault next time.
 * Everything else — a dropped connection, a timeout, a 5xx, a 429 — is
 * worth another go.
 */
const worthRetrying = (status: number) => status >= 500 || status === 429;

/**
 * Post the lead, retrying, and raise the alarm if it never lands.
 *
 * CALL IT INSIDE `after()`. Called directly from a handler it will hold the
 * response for as long as it keeps trying.
 *
 * Returns whether the lead reached the table, which nothing currently acts
 * on — the visitor must never be told — but which makes the outcome
 * testable and readable in a log.
 */
export async function recordLead(lead: LeadInput): Promise<boolean> {
  /**
   * ONE KEY FOR THE WHOLE SUBMISSION, minted here and reused by every
   * attempt, so a retry after a response we never saw is recognised by the
   * API as the same enquiry rather than filed as a second buyer. Migration
   * 041 carries it. Minted per CALL, not per lead content: the same person
   * enquiring twice in a week is two real leads and must stay two rows.
   */
  const body = JSON.stringify({ ...lead, intake_key: randomUUID() });

  let reason = "never attempted";

  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const res = await fetch(`${API}/leads`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body,
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
      });

      if (res.ok) {
        if (attempt > 1) {
          console.info(`[leads] recorded on attempt ${attempt}`, { source: lead.source });
        }
        return true;
      }

      reason = `HTTP ${res.status}`;
      if (!worthRetrying(res.status)) {
        console.error("[leads] refused, not retrying", { source: lead.source, reason });
        break;
      }
    } catch (err) {
      const timedOut = err instanceof Error && err.name === "TimeoutError";
      reason = timedOut ? `timed out after ${TIMEOUT_MS}ms` : "connection failed";
    }

    const wait = BACKOFF_MS[attempt - 1];
    if (attempt < ATTEMPTS && wait !== undefined) {
      console.info(`[leads] attempt ${attempt} failed (${reason}); retrying in ${wait}ms`, {
        source: lead.source,
      });
      await sleep(wait);
    }
  }

  console.error(`[leads] NOT RECORDED after ${ATTEMPTS} attempts (${reason})`, {
    source: lead.source,
  });
  await alertNotRecorded(lead, reason);
  return false;
}

/**
 * The thing that makes the loss stop being silent.
 *
 * The enquiry itself already went to the inbox when the form was
 * submitted; this says that copy is now the ONLY copy, and names what to
 * do about it. Deliberately a separate message rather than a line in the
 * first one — the first one is sent before we know whether recording
 * worked, and a warning buried in a successful-looking notification is a
 * warning nobody reads.
 *
 * Its own failure is swallowed, like everything else here. There is
 * nowhere left to escalate to, and throwing inside an `after` callback
 * would only turn a recorded problem into an unrecorded one.
 */
async function alertNotRecorded(lead: LeadInput, reason: string): Promise<void> {
  if (!resend) {
    console.error("[leads] cannot raise the alarm: no RESEND_API_KEY", { reason });
    return;
  }

  const lines = [
    "A LEAD DID NOT REACH THE LEAD DESK.",
    "",
    `Reason:   ${reason}`,
    `Attempts: ${ATTEMPTS}`,
    "",
    "The enquiry email you received is now the only copy. Add this to the",
    "portal by hand — Lead desk > New lead — or it will not be worked.",
    "",
    `Form:        ${lead.source}`,
    `Email:       ${lead.email}`,
    `Name:        ${lead.full_name || "(not provided)"}`,
    `Phone:       ${lead.phone || "(not provided)"}`,
    `Company:     ${lead.company || "(not provided)"}`,
    `Location:    ${lead.location || "(not provided)"}`,
    `Involvement: ${lead.involvement || "(not provided)"}`,
    "",
    "Message:",
    lead.message || "(none)",
  ].join("\n");

  try {
    await resend.emails.send({
      from: MAIL_FROM,
      to: MAIL_TO,
      /* Says what is wrong and whose it is, in the part of the subject a
         phone shows. An alert that reads like the other notifications is
         an alert that sits unread beside them. */
      subject: `ACTION NEEDED — lead not recorded (${lead.source}, ${lead.email})`,
      text: lines,
    });
  } catch (err) {
    console.error("[leads] the alarm itself could not be sent", err);
  }
}

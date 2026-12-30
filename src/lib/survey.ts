/**
 * Sending a founding buyer survey response to nm-api.
 *
 * SHAPED LIKE lib/applications.ts, NOT lib/leads.ts, and for the same
 * reason: the row is the record. Somebody who ticks the founding buyer box
 * and is told "thank you, you're on the list" when no row exists is not on
 * the list, and will find that out when we open and they are not called.
 * So the write is awaited and what they are told depends on it.
 *
 * NO SUPABASE, NO SERVICE-ROLE KEY. The written brief had this file's job
 * done by a fetch straight to the Supabase Data API with
 * SUPABASE_SERVICE_ROLE_KEY. nm-api migration 004 revoked that API on
 * purpose, and a key that bypasses every row level security policy in the
 * database does not belong in a marketing site's environment. Everything
 * goes through nm-api as nm_app, like the careers form already does.
 */

const API = (process.env.NM_API_URL ?? "https://api.naturesmastermind.org").replace(/\/+$/, "");

/* The person is watching a spinner, and the form took them five minutes.
   Longer than a lead's, same as an application's. */
const TIMEOUT_MS = 10_000;

export type SurveyInput = {
  ref_code?: string;
  business_name: string;
  contact_name: string;
  contact_role?: string;
  email: string;
  phone?: string;
  city: string;
  state: string;
  business_type?: string;
  answers: Record<string, unknown>;
  first_in_line: boolean;
  /** Always true when set — the route refuses the submission otherwise.
   *  nm-api stores when they agreed, not that they did. */
  consent: true;
};

export type SurveyResult =
  | { ok: true; id: string }
  /** nm-api found something wrong with the details. Its sentence is worth
   *  passing through rather than inventing a second opinion. */
  | { ok: false; kind: "rejected"; message: string }
  /** Too many from this connection. Its own case because the answer is
   *  "wait a minute", not "something broke". */
  | { ok: false; kind: "rate_limited"; message: string }
  /** Anything else. The caller falls back to mail. */
  | { ok: false; kind: "failed"; message: string };

export async function submitSurvey(input: SurveyInput): Promise<SurveyResult> {
  let res: Response;
  try {
    res = await fetch(`${API}/survey`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (err) {
    console.error("[survey] nm-api unreachable", err);
    return { ok: false, kind: "failed", message: "The answers were not recorded." };
  }

  const body = (await res.json().catch(() => ({}))) as { id?: string; error?: string };

  if (res.ok && body.id) return { ok: true, id: body.id };

  if (res.status === 422) {
    return { ok: false, kind: "rejected", message: body.error ?? "Please check your answers." };
  }
  if (res.status === 429) {
    return {
      ok: false,
      kind: "rate_limited",
      message: body.error ?? "Too many submissions. Please try again in a minute.",
    };
  }

  console.error("[survey] nm-api refused the response", { status: res.status, error: body.error });
  return { ok: false, kind: "failed", message: "The answers were not recorded." };
}

/**
 * The whole response as plain text, for the inbox and for the fallback.
 *
 * LABELS COME FROM THE QUESTION LIST, not from the keys. Reading
 * `top_problem: plant_loss_or_transplant_shock` out of an email is work
 * somebody should not have to do, and the labels are right there.
 */
export function describeSurvey(
  input: SurveyInput,
  sections: { title: string; questions: { id: string; label: string }[] }[],
  labelFor: (questionId: string, value: string) => string,
  recorded: boolean,
): { subject: string; body: string } {
  const lines: string[] = [];

  if (!recorded) {
    /* First line, in capitals, because this one has to be keyed in by hand
       and the rest of the email looks exactly like one that filed fine. */
    lines.push(
      "NOT RECORDED — this survey did not reach the database and exists only in this email.",
      "",
    );
  }

  lines.push(
    `Business: ${input.business_name}`,
    `Contact: ${input.contact_name}${input.contact_role ? ` — ${input.contact_role}` : ""}`,
    `Email: ${input.email}`,
  );
  if (input.phone) lines.push(`Phone: ${input.phone}`);
  lines.push(`Where: ${input.city}, ${input.state}`);
  if (input.ref_code) lines.push(`Ref code: ${input.ref_code}`);
  lines.push(
    input.first_in_line
      ? "FOUNDING BUYER LIST: yes — they ticked the box."
      : "Founding buyer list: not ticked.",
    "",
  );

  for (const section of sections) {
    const answered = section.questions.filter((q) => {
      const v = input.answers[q.id];
      return v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0);
    });
    if (answered.length === 0) continue;

    lines.push(`── ${section.title} ──`);
    for (const q of answered) {
      const v = input.answers[q.id];
      const unit = input.answers[`${q.id}_unit`];
      const other = input.answers[`${q.id}_other`];

      let shown: string;
      if (Array.isArray(v)) {
        shown = v.map((x) => labelFor(q.id, String(x))).join(", ");
      } else {
        shown = labelFor(q.id, String(v));
        if (typeof unit === "string" && unit) shown = `${shown} ${labelFor(`${q.id}_unit`, unit)}`;
      }
      if (typeof other === "string" && other) shown = `${shown} — ${other}`;

      lines.push(`${q.label}`, `  ${shown}`);
    }
    lines.push("");
  }

  return {
    subject: `${recorded ? "Survey" : "SURVEY NOT RECORDED"}: ${input.business_name}${
      input.first_in_line ? " (founding buyer)" : ""
    }`,
    body: lines.join("\n").trim(),
  };
}

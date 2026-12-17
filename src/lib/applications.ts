import type { JobQuestion } from "./jobs";

/**
 * Sending an application to nm-api.
 *
 * NOT SHAPED LIKE lib/leads.ts, and the difference matters.
 *
 * A lead is recorded best-effort after the response, because the email is
 * an equally good record and the visitor must never be shown an error once
 * we already have their details. An application is the other way round.
 * The ROW is the record: it carries the one-per-role check, and it carries
 * the date the seven-day promise is counted from. A candidate told "thank
 * you" who is not in the table has not applied, and will find that out by
 * waiting.
 *
 * So this is awaited, and what the applicant is told depends on it. The
 * route falls back to mailing the whole application when the write fails —
 * a human still has it — and only then says thank you. If neither works,
 * it says so plainly and gives the address.
 */

const API = (
  process.env.NM_API_URL ?? "https://api.naturesmastermind.org"
).replace(/\/+$/, "");

/* Longer than a page read, shorter than a person's patience. The applicant
   is watching a spinner for this one, unlike a lead. */
const TIMEOUT_MS = 10_000;

export type ApplicationInput = {
  slug: string;
  full_name: string;
  email: string;
  phone?: string;
  city?: string;
  linkedin?: string;
  source?: string;
  referred_by?: string;
  /** Always true when set — the route refuses the submission otherwise.
   *  nm-api turns it into a timestamp, because what matters later is
   *  when they agreed, not that they did. */
  consent?: true;
  knockout_answers: string[];
  answers: string[];
};

export type ApplicationResult =
  | { ok: true; id: string; role: string }
  /** They have already applied for this role. Not an error to them. */
  | { ok: false; kind: "duplicate"; message: string }
  /** The role is closed or gone. Worth saying precisely. */
  | { ok: false; kind: "unavailable"; message: string }
  /** Anything else: we could not record it. The caller falls back to mail. */
  | { ok: false; kind: "failed"; message: string };

export async function submitApplication(
  input: ApplicationInput,
): Promise<ApplicationResult> {
  let res: Response;
  try {
    res = await fetch(`${API}/jobs/${encodeURIComponent(input.slug)}/apply`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        full_name: input.full_name,
        email: input.email,
        phone: input.phone,
        city: input.city,
        linkedin: input.linkedin,
        source: input.source,
        referred_by: input.referred_by,
        consent: input.consent,
        knockout_answers: input.knockout_answers,
        answers: input.answers,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (err) {
    console.error("[apply] nm-api unreachable", err);
    return { ok: false, kind: "failed", message: "The application was not recorded." };
  }

  const body = (await res.json().catch(() => ({}))) as {
    id?: string;
    role?: string;
    error?: string;
    duplicate?: boolean;
  };

  if (res.ok && body.id) {
    return { ok: true, id: body.id, role: body.role ?? "" };
  }
  if (res.status === 409 && body.duplicate) {
    return {
      ok: false,
      kind: "duplicate",
      message: body.error ?? "We already have your application for this role.",
    };
  }
  if (res.status === 404 || res.status === 409) {
    return {
      ok: false,
      kind: "unavailable",
      message: body.error ?? "That role is no longer taking applications.",
    };
  }
  if (res.status === 422) {
    /* The API found something wrong with the details themselves. Passing
       its sentence through rather than inventing one keeps the two from
       disagreeing about what is wrong. */
    return { ok: false, kind: "unavailable", message: body.error ?? "Check the details." };
  }

  console.error("[apply] nm-api refused the application", {
    status: res.status,
    error: body.error,
  });
  return { ok: false, kind: "failed", message: "The application was not recorded." };
}

/** The whole application as plain text, for the inbox and for the fallback. */
export function describeApplication(
  input: ApplicationInput,
  role: string,
  knockouts: JobQuestion[],
  questions: JobQuestion[],
  recorded: boolean,
): { subject: string; body: string } {
  const lines: string[] = [];

  if (!recorded) {
    /* First line, in capitals, because this one has to be typed in by
       hand and the rest of the email looks exactly like one that was
       filed properly. */
    lines.push(
      "NOT RECORDED — this application did not reach the portal and exists only in this email.",
      "",
    );
  }

  lines.push(`Role: ${role}`, `Name: ${input.full_name}`, `Email: ${input.email}`);
  if (input.phone) lines.push(`Phone: ${input.phone}`);
  if (input.city) lines.push(`City: ${input.city}`);
  if (input.linkedin) lines.push(`LinkedIn: ${input.linkedin}`);
  if (input.source) {
    lines.push(
      `Heard about us: ${input.source}${input.referred_by ? ` — ${input.referred_by}` : ""}`,
    );
  }
  lines.push("");

  /* A "no" is flagged in the email as well as in the portal, because
     whoever reads this inbox is often the person deciding whether it
     waits for the weekly pass or gets a reply today. It is a sorting
     note, never a verdict — see 057. */
  const noes = knockouts.filter(
    (_, i) => (input.knockout_answers[i] ?? "").trim().toLowerCase() === "no",
  ).length;
  if (noes) {
    lines.push(
      `${noes === 1 ? "One check" : `${noes} checks`} answered No — worth a read before anything is decided.`,
      "",
    );
  }

  knockouts.forEach((k, i) => {
    lines.push(`${k.prompt}`, `  ${input.knockout_answers[i] || "(no answer)"}`, "");
  });

  questions.forEach((q, i) => {
    lines.push(`${q.prompt}`, `${input.answers[i] || "(no answer)"}`, "");
  });

  return {
    subject: `${recorded ? "Application" : "APPLICATION NOT RECORDED"}: ${role} — ${input.full_name}`,
    body: lines.join("\n").trim(),
  };
}

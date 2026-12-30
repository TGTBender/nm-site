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

      lines.push(emailLabel(q.label), `  ${shown}`);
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

/* ───────────────────────── the email itself ─────────────────────────
 *
 * Plain text was fine for proving the pipe works and miserable to read
 * once real answers arrived: forty lines of unstyled text where the
 * business name, the agent who earned it and the one question that
 * matters all look identical.
 *
 * EMAIL HTML IS NOT WEB HTML. Tables for layout, inline styles only, no
 * flexbox, no grid, no stylesheet — Outlook and Gmail strip or ignore
 * all three. The light ground is deliberate too: a dark card inverts
 * badly in several clients and prints as a black rectangle.
 *
 * The text version is kept and sent alongside, because it is what a
 * screen reader, a plain-text client and the spam filters read.
 */

const MAIL_INK = "#0f1410";
const MAIL_MUTED = "#6b6f69";
const MAIL_GOLD = "#9a6f16";
const MAIL_FOREST = "#2d4a2d";
const MAIL_RULE = "#e3ddd1";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** "Who picks the products? (name)" is an instruction to whoever is
 *  filling the form in. In the inbox it is just noise. */
function emailLabel(label: string): string {
  return label.replace(/\s*\([^)]*\)\s*$/, "");
}

function row(label: string, value: string): string {
  return `<tr>
    <td style="padding:7px 16px 7px 0;font:600 11px/1.4 Helvetica,Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:${MAIL_MUTED};white-space:nowrap;vertical-align:top">${esc(label)}</td>
    <td style="padding:7px 0;font:400 15px/1.5 Helvetica,Arial,sans-serif;color:${MAIL_INK}">${value}</td>
  </tr>`;
}

export function surveyEmailHtml(
  input: SurveyInput,
  sections: { title: string; questions: { id: string; label: string }[] }[],
  labelFor: (questionId: string, value: string) => string,
  recorded: boolean,
): string {
  const parts: string[] = [];

  if (!recorded) {
    parts.push(
      `<tr><td style="background:#8c1d18;padding:14px 28px;font:700 14px/1.5 Helvetica,Arial,sans-serif;color:#fff">
        NOT RECORDED — this survey never reached the database. It exists only in this email, so it has to be keyed in by hand.
      </td></tr>`,
    );
  }

  /* Masthead. */
  parts.push(`<tr><td style="background:${MAIL_FOREST};padding:26px 28px 22px">
    <div style="font:400 22px/1.2 Georgia,'Times New Roman',serif;color:#e2bd72">Nature&rsquo;s Mastermind</div>
    <div style="margin-top:5px;font:600 11px/1.4 Helvetica,Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:rgba(245,239,230,.72)">Founding buyer survey</div>
  </td></tr>`);

  /* Who it is. The business name is the one thing worth reading at a glance. */
  const summary: string[] = [];
  summary.push(row("Business", `<strong style="font-size:17px">${esc(input.business_name)}</strong>`));
  summary.push(
    row(
      "Contact",
      esc(input.contact_name) +
        (input.contact_role && input.contact_role !== input.contact_name
          ? ` <span style="color:${MAIL_MUTED}">&middot; ${esc(input.contact_role)}</span>`
          : ""),
    ),
  );
  summary.push(
    row("Email", `<a href="mailto:${esc(input.email)}" style="color:${MAIL_GOLD}">${esc(input.email)}</a>`),
  );
  if (input.phone) {
    summary.push(row("Phone", `<a href="tel:${esc(input.phone)}" style="color:${MAIL_GOLD}">${esc(input.phone)}</a>`));
  }
  summary.push(row("Where", `${esc(input.city)}, ${esc(input.state)}`));
  if (input.ref_code) {
    summary.push(
      row(
        "Ref code",
        `<code style="font:600 14px/1.4 Consolas,Menlo,monospace;color:${MAIL_INK}">${esc(input.ref_code)}</code>`,
      ),
    );
  }

  parts.push(`<tr><td style="padding:24px 28px 4px">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">${summary.join("")}</table>
  </td></tr>`);

  if (input.first_in_line) {
    /* A pill, because this is the line that decides whether anybody
       rings them this week. */
    parts.push(`<tr><td style="padding:14px 28px 4px">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td
        style="background:#fbf3e0;border:1px solid #e2bd72;border-radius:999px;padding:8px 16px;font:700 12px/1 Helvetica,Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:${MAIL_GOLD}">
        Founding buyer &mdash; they ticked the box
      </td></tr></table>
    </td></tr>`);
  }

  for (const section of sections) {
    const answered = section.questions.filter((q) => {
      const v = input.answers[q.id];
      return v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0);
    });
    if (answered.length === 0) continue;

    const qa = answered.map((q) => {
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

      return `<tr><td style="padding:0 0 14px">
        <div style="font:400 12.5px/1.45 Helvetica,Arial,sans-serif;color:${MAIL_MUTED}">${esc(emailLabel(q.label))}</div>
        <div style="margin-top:3px;font:400 15px/1.55 Helvetica,Arial,sans-serif;color:${MAIL_INK}">${esc(shown)}</div>
      </td></tr>`;
    });

    parts.push(`<tr><td style="padding:22px 28px 0">
      <div style="border-top:1px solid ${MAIL_RULE};padding-top:16px;margin-bottom:14px;font:700 11px/1 Helvetica,Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:${MAIL_GOLD}">${esc(section.title)}</div>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">${qa.join("")}</table>
    </td></tr>`);
  }

  parts.push(`<tr><td style="padding:18px 28px 26px;border-top:1px solid ${MAIL_RULE}">
    <div style="font:400 12px/1.6 Helvetica,Arial,sans-serif;color:${MAIL_MUTED}">
      Sent by naturesmastermind.org. Reply to this email to answer ${esc(input.contact_name)} directly.
    </div>
  </td></tr>`);

  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>${esc(input.business_name)}</title></head>
<body style="margin:0;padding:0;background:#f0ece4">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#f0ece4">
  <tr><td align="center" style="padding:24px 12px">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="640"
           style="max-width:640px;width:100%;background:#ffffff;border:1px solid ${MAIL_RULE};border-radius:12px;overflow:hidden">
      ${parts.join("")}
    </table>
  </td></tr>
</table>
</body></html>`;
}

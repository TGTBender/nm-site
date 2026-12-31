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

/**
 * Who a ref code credits — THREE STATES, NOT TWO.
 *
 * "nobody" and "we were not told" are different facts and the email says
 * different things about them, so they cannot share a null. They also
 * come apart in production for a boring reason: nm-site and nm-api
 * deploy separately. A version of this file that treated a missing
 * `agent` field as "nobody" would, in the minutes between the two
 * deploys, print "not a live code, credits nobody" under every perfectly
 * good code — a false statement about who earned the lead, in the one
 * email anybody reads. Unknown is the honest default and says nothing.
 */
export type SurveyCredit =
  | { kind: "agent"; name: string }
  | { kind: "nobody" }
  | { kind: "unknown" };

export type SurveyResult =
  /** `credit` is who the ref code credits, as nm-api resolved it.
   *  nm-site cannot work this out for itself: it has no database. */
  | { ok: true; id: string; credit: SurveyCredit }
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

  const body = (await res.json().catch(() => ({}))) as {
    id?: string;
    error?: string;
    agent?: { name?: unknown } | null;
  };

  if (res.ok && body.id) {
    /* THE KEY'S ABSENCE IS THE SIGNAL. An nm-api that does not resolve
       credits sends no `agent` field at all, and that is "unknown". An
       nm-api that does send one, as null, is saying "nobody" — and only
       then is the email allowed to say so.

       A name is about to be printed as fact, so it is carried only when
       it really is a non-empty string. A malformed one reads as unknown
       rather than as nobody: the wrong shape is our bug, not evidence
       about who earned the lead. */
    const a = body.agent;
    const name = a && typeof a.name === "string" ? a.name.trim() : "";
    const credit: SurveyCredit = !("agent" in body)
      ? { kind: "unknown" }
      : name
        ? { kind: "agent", name }
        : a === null
          ? { kind: "nobody" }
          : { kind: "unknown" };
    return { ok: true, id: body.id, credit };
  }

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
  credit: SurveyCredit,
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
  /* THE CODE IS NOT THE POINT, THE PERSON IS. "nm0001" means nothing to
     somebody reading this at 7am; "Matthew Bender" is the whole reason
     the code exists. The code stays beside it because it is what was
     actually typed and what the row stores.

     A CODE THAT CREDITS NOBODY SAYS SO. Until now an unrecognised code
     and a good one looked identical in the inbox, which is exactly how
     the case-sensitivity bug would have gone unnoticed: every response
     saved, nobody paid, nothing to see.

     WHEN THE WRITE FAILED WE DO NOT KNOW. nm-api resolves the code, so
     a response it never accepted has an unresolved code, not an unowned
     one. Saying "credits nobody" there would be a made-up fact in the
     one email that is the only copy of the answers, so the not-recorded
     case prints the code and claims nothing about it. */
  if (credit.kind === "agent") {
    lines.push(`Credited: ${credit.name} (${(input.ref_code ?? "").toUpperCase()})`);
  } else if (input.ref_code) {
    lines.push(
      credit.kind === "nobody"
        ? `Ref code: ${input.ref_code} — NOT A LIVE CODE, so this credits nobody`
        : `Ref code: ${input.ref_code}`,
    );
  }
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

  /* SUBJECT IS "Survey: <business> <REF>", as asked for.
     The ref is upper-cased because the employee ID spec stores it that
     way and a link may be typed in any case: a column of subjects that
     reads NM0001, nm0001, Nm0001 does not sort or scan.
     It is left off entirely when nobody owns the response, rather than
     trailing a dash, so a subject with no code is visibly uncredited.
     The founding-buyer marker has left the subject with this change;
     the gold pill in the body still carries it. */
  const ref = input.ref_code ? ` ${input.ref_code.toUpperCase()}` : "";

  return {
    subject: `${recorded ? "Survey" : "SURVEY NOT RECORDED"}: ${input.business_name}${ref}`,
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

/* THE BRAND KIT, NOT AN APPROXIMATION OF IT. Every colour below is a
   token from the live site's globals.css. The first pass invented three
   that are not in the kit — a darkened gold (#9a6f16) for text, a cool
   grey (#6b6f69) for labels and a rule colour (#e3ddd1) — because gold
   on a light ground is too pale to read. The kit already answers that:
   on cream it sets type in BROWN and keeps gold for fills. So gold is
   now only ever a fill here, and type on the light ground is brown. */
const C = {
  ink: "#0f1410", // the hero and nav band
  black: "#1a1a18", // headline and body text
  brown: "#3b2510",
  brownLight: "#6b4c2a", // links
  muted: "#7a6a5a", // --muted-text
  gold: "#c9912a",
  goldMuted: "#e2bd72",
  creme: "#f5efe6", // outer ground
  offWhite: "#faf8f4", // the card
  cremeDark: "#ddd0bc", // --creme-dark is the kit's border token
  destructive: "#c97c3a",
} as const;

/* PLAYFAIR AND INTER ARE NAMED FIRST AND WILL ALMOST NEVER LOAD. Mail
   clients ignore webfont links, so these stacks resolve to Georgia and
   Helvetica nearly everywhere — which is why the fallbacks are the faces
   the kit's own degrade to most gracefully. Where a client does have
   them installed, the email matches the site exactly.

   NO MONOSPACE ANYWHERE, because the kit has no monospace face. The
   first pass set the ref code in Consolas, and it was the one thing in
   the email that looked like it came from a different system. */
const DISPLAY = "'Playfair Display',Georgia,'Times New Roman',serif";
const SANS = "Inter,Helvetica,Arial,sans-serif";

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
    <td style="padding:7px 18px 7px 0;font:700 10.5px/1.4 ${SANS};letter-spacing:.1em;text-transform:uppercase;color:${C.muted};white-space:nowrap;vertical-align:top">${esc(label)}</td>
    <td style="padding:7px 0;font:400 15px/1.5 ${SANS};color:${C.black}">${value}</td>
  </tr>`;
}

export function surveyEmailHtml(
  input: SurveyInput,
  sections: { title: string; questions: { id: string; label: string }[] }[],
  labelFor: (questionId: string, value: string) => string,
  credit: SurveyCredit,
  recorded: boolean,
): string {
  const parts: string[] = [];

  if (!recorded) {
    /* THE KIT'S OWN DESTRUCTIVE TOKEN, with ink type on it. Red would
       be louder, but it is not a brand colour, and #1a1a18 on #c97c3a
       clears 7:1 where white on it would not reach 3:1. An orange band
       at the top of an otherwise cream email does not get missed. */
    parts.push(
      `<tr><td style="background:${C.destructive};padding:15px 30px;font:700 14px/1.5 ${SANS};color:${C.black}">
        NOT RECORDED &mdash; this survey never reached the database. It exists only in this email, so it has to be keyed in by hand.
      </td></tr>`,
    );
  }

  /* Masthead, on the deep ground the site's own nav and hero use.
     NO EMBLEM. nm-emblem.png is a gold mark at about 29% alpha, drawn to
     sit on cream; on #0f1410 it resolves to roughly #3a2d14 and simply
     is not there. Most clients block images until the reader allows
     them anyway, so a mark that only half-appears when they do is worth
     less than the wordmark, which is type and always renders. */
  parts.push(`<tr><td style="background:${C.ink};padding:26px 30px 22px">
    <div style="font:400 22px/1.2 ${DISPLAY};color:${C.goldMuted}">Nature&rsquo;s Mastermind</div>
    <div style="margin-top:5px;font:700 10px/1.4 ${SANS};letter-spacing:.18em;text-transform:uppercase;color:rgba(245,239,230,.66)">Founding buyer survey</div>
  </td></tr>`);

  /* Who it is. The business name is the one thing worth reading at a glance. */
  const summary: string[] = [];
  summary.push(
    row(
      "Business",
      `<strong style="font:600 19px/1.3 ${DISPLAY};color:${C.black}">${esc(input.business_name)}</strong>`,
    ),
  );
  summary.push(
    row(
      "Contact",
      esc(input.contact_name) +
        (input.contact_role && input.contact_role !== input.contact_name
          ? ` <span style="color:${C.muted}">&middot; ${esc(input.contact_role)}</span>`
          : ""),
    ),
  );
  summary.push(
    row("Email", `<a href="mailto:${esc(input.email)}" style="color:${C.brownLight}">${esc(input.email)}</a>`),
  );
  if (input.phone) {
    summary.push(
      row("Phone", `<a href="tel:${esc(input.phone)}" style="color:${C.brownLight}">${esc(input.phone)}</a>`),
    );
  }
  summary.push(row("Where", `${esc(input.city)}, ${esc(input.state)}`));
  /* See the note on the same two lines in describeSurvey: the person is
     the point, and a code that credits nobody has to look different from
     one that does. */
  if (credit.kind === "agent") {
    summary.push(
      row(
        "Credited",
        `${esc(credit.name)} <span style="color:${C.muted};letter-spacing:.06em">&middot; ${esc(
          (input.ref_code ?? "").toUpperCase(),
        )}</span>`,
      ),
    );
  } else if (input.ref_code) {
    summary.push(
      row(
        "Ref code",
        `<span style="font:600 15px/1.4 ${SANS};letter-spacing:.08em;color:${C.brown}">${esc(input.ref_code)}</span>` +
          (credit.kind === "nobody"
            ? ` <span style="color:${C.destructive};font-weight:700">&middot; not a live code, credits nobody</span>`
            : ""),
      ),
    );
  }

  parts.push(`<tr><td style="padding:26px 30px 4px">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">${summary.join("")}</table>
  </td></tr>`);

  if (input.first_in_line) {
    /* Solid gold with ink type, which is the site's own call-to-action
       treatment. This is the line that decides whether anybody rings
       them this week, so it gets the loudest thing the kit has. */
    parts.push(`<tr><td style="padding:16px 30px 4px">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td
        style="background:${C.gold};border-radius:999px;padding:9px 18px;font:700 11.5px/1 ${SANS};letter-spacing:.1em;text-transform:uppercase;color:${C.black}">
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

      return `<tr><td style="padding:0 0 15px">
        <div style="font:400 12.5px/1.45 ${SANS};color:${C.muted}">${esc(emailLabel(q.label))}</div>
        <div style="margin-top:3px;font:400 15px/1.55 ${SANS};color:${C.black}">${esc(shown)}</div>
      </td></tr>`;
    });

    /* A short gold bar over a brown heading. Gold earns its place as a
       fill, which is where the kit puts it, instead of as pale gold type. */
    parts.push(`<tr><td style="padding:24px 30px 0">
      <div style="border-top:1px solid ${C.cremeDark};padding-top:18px">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
          <td style="background:${C.gold};width:26px;height:2px;line-height:2px;font-size:0">&nbsp;</td>
        </tr></table>
        <div style="margin:10px 0 14px;font:700 11px/1 ${SANS};letter-spacing:.15em;text-transform:uppercase;color:${C.brown}">${esc(section.title)}</div>
      </div>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">${qa.join("")}</table>
    </td></tr>`);
  }

  parts.push(`<tr><td style="padding:20px 30px 28px;border-top:1px solid ${C.cremeDark}">
    <div style="font:400 12px/1.6 ${SANS};color:${C.muted}">
      Sent by naturesmastermind.org. Reply to this email to answer ${esc(input.contact_name)} directly.
    </div>
  </td></tr>`);

  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>${esc(input.business_name)}</title></head>
<body style="margin:0;padding:0;background:${C.creme}">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:${C.creme}">
  <tr><td align="center" style="padding:26px 12px">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="640"
           style="max-width:640px;width:100%;background:${C.offWhite};border:1px solid ${C.cremeDark};border-radius:14px;overflow:hidden">
      ${parts.join("")}
    </table>
  </td></tr>
</table>
</body></html>`;
}

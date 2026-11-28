/**
 * Recording a lead in the database, alongside the email.
 *
 * Until now a form submission became an email and nothing else. That is
 * fine for a person watching an inbox and useless to the agent portal,
 * whose lead desk reads the `leads` table — a table with zero rows in it,
 * because nothing had ever written one.
 *
 * So submissions now go to BOTH places. Not instead: a lead is the most
 * expensive thing on this site to lose, and two independent records mean
 * either system can fail without losing it.
 *
 * BEST EFFORT, ALWAYS. Nothing here may change what the visitor is told.
 * If the API is down, slow, or misconfigured, the email still went and the
 * form still succeeded; the failure belongs in our logs, not in their way.
 * The one thing that would be worse than losing a lead to a database is
 * showing a buyer an error after we already have their details.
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
 * Four seconds. Long enough for a cold function to answer, short enough
 * that a hanging API does not hold a visitor on a spinner. If it times out
 * the email has already gone.
 */
const TIMEOUT_MS = 4000;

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
};

/**
 * Post the lead and swallow every failure.
 *
 * AWAITED, not fired and forgotten. On a serverless platform the function
 * can be frozen or torn down the moment the response is returned, so a
 * promise left running is a promise that may never finish — the lead would
 * be lost exactly as silently as before. Awaiting costs the visitor at most
 * TIMEOUT_MS and is the difference between best effort and no effort.
 */
export async function recordLead(lead: LeadInput): Promise<boolean> {
  const signal = AbortSignal.timeout(TIMEOUT_MS);

  try {
    const res = await fetch(`${API}/leads`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(lead),
      signal,
      cache: "no-store",
    });

    if (!res.ok) {
      // 429 is the API's rate limiter, not a bug: log it quietly so a burst
      // of legitimate traffic does not read as breakage.
      const level = res.status === 429 ? "info" : "error";
      console[level](`[leads] not recorded (${res.status})`, {
        source: lead.source,
      });
      return false;
    }
    return true;
  } catch (err) {
    const timedOut = err instanceof Error && err.name === "TimeoutError";
    console.error(`[leads] not recorded (${timedOut ? "timeout" : "unreachable"})`, {
      source: lead.source,
    });
    return false;
  }
}

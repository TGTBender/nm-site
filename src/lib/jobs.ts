/**
 * ─────────────────────────── the job board ───────────────────────────
 *
 * Reads published roles from nm-api. The careers pages render these and
 * nothing else.
 *
 * WHY nm-api AND NOT SUPABASE. The careers brief assumed supabase-js in
 * this repo with RLS doing the work. nm-api's migration 004 closed that
 * door deliberately — it revoked schema usage from anon and
 * authenticated and recorded the reason, ending with "nm-site has no
 * Supabase code at all". Routing through the API keeps that true. It
 * also means this file holds no key: /jobs is unauthenticated, the way
 * a job advert should be.
 *
 * FAILURE IS NOT AN EMPTY BOARD. lib/leads.ts treats a dead API as a
 * lost lead and retries hard, because nobody is waiting. The opposite
 * applies here: somebody IS waiting, and a careers page that quietly
 * renders "no open roles" when the API is down tells every visitor the
 * company is not hiring. So a failed list throws and lets the error
 * boundary say the truth — that the page could not be loaded — and a
 * failed single role 404s only when the API actually said 404.
 */

const API = (
  process.env.NM_API_URL ?? "https://api.naturesmastermind.org"
).replace(/\/+$/, "");

/** Longer than leads.ts's ten seconds would gain nothing: a person is
 *  looking at a spinner, and a cold start that slow is a bug to fix
 *  rather than a wait to absorb. */
const TIMEOUT_MS = 8_000;

/**
 * Five minutes.
 *
 * The brief wants on-demand revalidation when a job row changes, which
 * belongs with the admin screen that does the changing (build step 6).
 * Until that exists, five minutes is the honest compromise: a role the
 * founder publishes is live within five minutes without anybody
 * deploying, and the API is not asked on every visit.
 */
export const JOBS_REVALIDATE_SECONDS = 300;

export type JobStatus = "open" | "opening" | "interest" | "closed";

/** A knockout check or a written question, as posted for this role.
 *  An object rather than a bare string so the shape can grow an input
 *  type or a disqualifying answer later without rewriting stored rows. */
export type JobQuestion = { prompt: string };

export type Job = {
  id: string;
  title: string;
  slug: string;
  team: string;
  location: string;
  work_type: string;
  status: JobStatus;
  opens_on: string | null;
  closes_on: string | null;
  /** One line under the title. NULL omits it. */
  tagline: string | null;
  reports_to: string | null;
  summary: string;
  responsibilities: string[];
  day_in_field: string[];
  hard_parts: string[];
  must_haves: string[];
  /** A description of a person, not a requirement. Kept apart from
   *  must_haves so a self-portrait never reads as a gate. */
  who_thrives: string[];
  success: string[];
  /** NULL until decided. The page omits the section rather than
   *  printing a placeholder — see the migration's note. */
  pay_summary: string | null;
  benefits_summary: string | null;
  /* Its own field rather than a benefits line: for a field role, mileage
     is what somebody works out before they work out anything else. */
  vehicle_summary: string | null;
  ladder: string[];
  /** What the apply form asks. Empty for a role that asks nothing
   *  beyond name and address. */
  knockouts: JobQuestion[];
  questions: JobQuestion[];
  updated_at: string;
};

async function get<T>(path: string): Promise<T | null> {
  const res = await fetch(`${API}${path}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: JOBS_REVALIDATE_SECONDS },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`nm-api ${path} answered ${res.status}`);
  return (await res.json()) as T;
}

/**
 * Every list is a list, whatever came back.
 *
 * THE TYPE IS NOT A GUARANTEE HERE. A Job is built from JSON over HTTP
 * from a service that deploys separately, and responses are cached for
 * five minutes — so when who_thrives was added, this repo had a field
 * the API had not sent yet and the role page went 500 on `.length` of
 * undefined. Normalising once, where the data enters, is better than a
 * guard at every use: it means a page that is newer than the API loses
 * a section rather than the page.
 */
function normalise(job: Job): Job {
  const list = (v: unknown) => (Array.isArray(v) ? v : []);
  return {
    ...job,
    responsibilities: list(job.responsibilities),
    day_in_field: list(job.day_in_field),
    hard_parts: list(job.hard_parts),
    must_haves: list(job.must_haves),
    who_thrives: list(job.who_thrives),
    success: list(job.success),
    ladder: list(job.ladder),
    knockouts: list(job.knockouts),
    questions: list(job.questions),
    tagline: job.tagline ?? null,
    reports_to: job.reports_to ?? null,
  };
}

export async function listJobs(): Promise<Job[]> {
  const data = await get<{ jobs: Job[] }>("/jobs");
  return (data?.jobs ?? []).map(normalise);
}

export async function getJob(slug: string): Promise<Job | null> {
  const data = await get<{ job: Job }>(`/jobs/${encodeURIComponent(slug)}`);
  return data?.job ? normalise(data.job) : null;
}

/**
 * The words on the pill.
 *
 * `opening` carries a month because "opens soon" is the kind of promise
 * that ages badly and this one has a date behind it. With no date set it
 * degrades to the vaguer line rather than inventing one.
 */
export function statusLabel(job: Pick<Job, "status" | "opens_on">): string {
  switch (job.status) {
    case "open":
      return "Hiring now";
    case "opening":
      return job.opens_on
        ? `Opens ${new Date(job.opens_on).toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          })}`
        : "Opening soon";
    case "interest":
      return "Accepting interest";
    case "closed":
      return "Closed";
  }
}

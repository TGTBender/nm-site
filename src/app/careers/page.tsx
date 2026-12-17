import type { Metadata } from "next";

import { JobList } from "@/components/JobList";
import { listJobs } from "@/lib/jobs";
import { CAREERS_PUBLIC } from "@/lib/mail";

/* A LITERAL, and it has to be. Next reads this export statically
   while collecting page data, so it cannot be an imported constant —
   `export const revalidate = JOBS_REVALIDATE_SECONDS` builds clean,
   passes tsc, and then fails the production build with "Invalid segment
   configuration export detected". That is what took the careers page off
   the live site on 2026-12-16.

   Keep this in step with JOBS_REVALIDATE_SECONDS in lib/jobs.ts, which
   is the fetch option and MAY be a variable. */
export const revalidate = 300;

/**
 * Its own share card copy, because the root's openGraph would otherwise
 * be inherited whole and put a hiring page out under a sales headline —
 * the same trap /publisher/privacy fell into.
 */
export const metadata: Metadata = {
  /* Bare name only: the root layout applies the "· Nature's Mastermind"
     template. The openGraph title below is NOT templated, so it spells
     the company out itself. */
  title: "Careers",
  description:
    "Open roles at Nature's Mastermind. Roles open in waves as supply contracts are signed, so every seat posted is a seat we can fund.",
  alternates: { canonical: "/careers" },
  openGraph: {
    title: "Careers · Nature's Mastermind",
    description:
      "Build the standard with us. Open roles across Texas and Louisiana.",
    url: "/careers",
  },
};

/**
 * The founder's own copy, supplied verbatim (2026-12-16) after two drafts
 * of mine were rejected — the first for describing what we have not
 * finished yet, the second for still arguing the case rather than
 * stating it. DO NOT reword these five. The order is theirs too: the
 * mission first, the work second, the standard third, and only then
 * what the candidate gets out of it.
 *
 * One promise here is wider than the rest of the site: "every applicant"
 * hears back in seven days, where the role pages say every finalist.
 * That is deliberate and it is an operations commitment, not a copy
 * detail — if the inbox cannot keep it, this line changes, not the
 * practice.
 */
const WHY = [
  {
    t: "Our mission",
    d: "We’re bringing biochar from niche to normal. That means building the infrastructure to supply it at scale, across agriculture and industry, starting in Texas and growing nationwide.",
  },
  {
    t: "Work that matters",
    d: "Healthier soil, cleaner water, restored land. Whether you sell, deliver, test, build or design, your work puts a better material into the world and proves it works.",
  },
  {
    t: "Built on proof",
    d: "Every claim we make has a source. We hold ourselves to a standard, and we look for people who hold themselves to one too.",
  },
  {
    t: "Room to rise",
    d: "We’re expanding into new markets and new regions, and we promote from within. Top performers lead what comes next.",
  },
  {
    t: "We move fast",
    d: "Every applicant hears from us within seven days.",
  },
];

/**
 * ONE LINE, ON PURPOSE. The mock set out all four stages in detail — the
 * group session, the script sent two days ahead, the ride-along task,
 * the reference calls. The founder's call (2026-12-14) is that the site
 * should not hand the process over in advance: a candidate who has
 * studied the format is not showing us the thing we are trying to see.
 *
 * The shape still gets told, because that is what a candidate needs to
 * plan around — four stages, the same for everyone, an answer in a week.
 * What each stage CONTAINS is said when they reach it.
 */
const HOW_SUMMARY =
  "Apply, meet the team, show us the work, and hear back within seven days.";

export default async function CareersPage() {
  const jobs = await listJobs();

  return (
    <>
      <section className="sec px-6 pt-28 pb-20 sm:px-10" data-bg="black">
        <div className="mx-auto max-w-5xl">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[var(--gold)] uppercase">
            Careers
          </p>
          <h1 className="font-display mt-5 max-w-[12ch] text-5xl leading-[1.02] sm:text-7xl">
            Build the standard with us.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-[var(--creme)]/75">
            We are taking biochar from niche to normal across Texas and
            Louisiana. The work is physical as often as it is technical, the
            team is small, and the people who join now help write how it runs.
          </p>
          <p className="mt-8 max-w-2xl text-sm text-[var(--creme)]/55">
            Roles open in waves as new supply contracts are signed, so every
            seat we post is a seat we can fund.
          </p>
        </div>
      </section>

      <section className="sec px-6 py-20 sm:px-10" data-bg="black">
        <div className="mx-auto max-w-5xl">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[var(--creme)]/45 uppercase">
            01 / Why here
          </p>
          <dl className="mt-8 grid gap-8 sm:grid-cols-2">
            {WHY.map((w) => (
              <div key={w.t}>
                <dt className="font-display text-xl text-[var(--creme)]">{w.t}</dt>
                <dd className="mt-2 text-[var(--creme)]/70">{w.d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="roles" className="sec px-6 py-20 sm:px-10" data-bg="black">
        <div className="mx-auto max-w-5xl">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[var(--creme)]/45 uppercase">
            02 / Open roles
          </p>
          {jobs.length === 0 ? (
            /* Said plainly rather than dressed up. A board with nothing on
               it is a real state — between funded waves — and pretending
               otherwise would be the one thing the status rule forbids. */
            <p className="font-display mt-6 max-w-xl text-2xl text-[var(--creme)]/75">
              No roles are posted right now. New seats open as supply
              contracts are signed.
            </p>
          ) : (
            <div className="mt-8">
              <JobList jobs={jobs} />
            </div>
          )}
        </div>
      </section>

      <section className="sec px-6 py-20 sm:px-10" data-bg="black">
        <div className="mx-auto max-w-5xl">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[var(--creme)]/45 uppercase">
            03 / How we hire
          </p>
          <h2 className="font-display mt-5 max-w-[18ch] text-4xl leading-[1.05]">
            Four steps, the same for everyone.
          </h2>
          <p className="mt-6 max-w-2xl text-lg text-[var(--creme)]/75">
            {HOW_SUMMARY}
          </p>
          {/* The address, once, on the board rather than on every role.
              A candidate who wants to ask something before applying needs
              it; one who is ready to apply should meet the form on the
              role page, not a mailto. */}
          <p className="mt-8 max-w-2xl text-[var(--creme)]/70">
            Questions before you apply? Write to{" "}
            <a
              href={`mailto:${CAREERS_PUBLIC}`}
              className="nm-link underline underline-offset-4"
            >
              {CAREERS_PUBLIC}
            </a>
            .
          </p>
          <p className="mt-12 max-w-3xl text-sm text-[var(--creme)]/55">
            Nature&rsquo;s Mastermind is an equal opportunity employer.
          </p>
        </div>
      </section>
    </>
  );
}

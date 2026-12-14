import type { Metadata } from "next";

import { JobList } from "@/components/JobList";
import { JOBS_REVALIDATE_SECONDS, listJobs } from "@/lib/jobs";

export const revalidate = JOBS_REVALIDATE_SECONDS;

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

const WHY = [
  {
    t: "Ground floor",
    d: "Work directly with the founder while the systems are still being built.",
  },
  {
    t: "A written path up",
    d: "Promotion runs on posted criteria, from agent to team leadership and on into The Greenest Thumb.",
  },
  {
    t: "Warm leads, real tools",
    d: "Prospects are contacted before you arrive, and every account lives in our own portal.",
  },
  {
    t: "An answer in 7 days",
    d: "Every finalist hears yes or no within a week of their last interview.",
  },
];

const HOW = [
  {
    n: "01",
    t: "Apply",
    d: "About ten minutes: your details, a few yes or no checks and two short written answers.",
  },
  {
    n: "02",
    t: "Group session",
    d: "An hour with a small group. Sales candidates get a short script two days ahead.",
  },
  {
    n: "03",
    t: "Real task and interview",
    d: "A piece of the actual job, a structured interview and reference calls.",
  },
  {
    n: "04",
    t: "Decision",
    d: "Yes or no within 7 days. Leadership roles add a final conversation with the founder.",
  },
];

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
          <ol className="mt-10 grid gap-8 sm:grid-cols-2">
            {HOW.map((s) => (
              <li key={s.n}>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[var(--gold)]">
                  {s.n}
                </p>
                <p className="font-display mt-2 text-xl text-[var(--creme)]">{s.t}</p>
                <p className="mt-2 text-[var(--creme)]/70">{s.d}</p>
              </li>
            ))}
          </ol>
          <p className="mt-12 max-w-3xl text-sm text-[var(--creme)]/55">
            Nature&rsquo;s Mastermind is an equal opportunity employer.
          </p>
        </div>
      </section>
    </>
  );
}

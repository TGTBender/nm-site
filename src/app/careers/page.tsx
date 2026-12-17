import type { Metadata } from "next";
import Link from "next/link";

import { JobList } from "@/components/JobList";
import { listJobs, statusLabel } from "@/lib/jobs";
import { CAREERS_PUBLIC } from "@/lib/mail";

/**
 * The job board, built to the founder's design (2026-12-17).
 *
 * Green hero, a hiring-status panel beside it, "Why here" as a ruled
 * grid rather than a list, and the roles as wide rows. See the role
 * page's header for why the careers screens do not match the rest of the
 * site, and why the colours here are literal hex rather than tokens.
 */

/* A LITERAL, and it has to be. Next reads this export statically
   while collecting page data, so it cannot be an imported constant —
   `export const revalidate = JOBS_REVALIDATE_SECONDS` builds clean,
   passes tsc, and then fails the production build with "Invalid segment
   configuration export detected". That is what took the careers page off
   the live site on 2026-12-16.

   Keep this in step with JOBS_REVALIDATE_SECONDS in lib/jobs.ts, which
   is the fetch option and MAY be a variable. */
export const revalidate = 300;

const GOLD = "#c9912a";
const GOLD_LIGHT = "#e2bd72";
const CREME = "#f5efe6";
const INK = "#0f1410";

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
 * THE DESIGN'S OWN FOUR CARDS WERE NOT USED. The mock carries an earlier
 * draft of this section — "A written path up", "An answer in 7 days" —
 * written before these five arrived. The layout here is the design's;
 * the words are the founder's later ones, and those win.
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

  /* The design's hiring-status panel, DERIVED rather than written. The
     mock lists four teams with hand-set states, which would go stale the
     first time a role opened. Reading it off the posted roles means the
     panel cannot contradict the board underneath it — and when nothing
     is posted there is no panel, rather than a panel claiming a state
     that no seat backs. */
  const status = Array.from(new Set(jobs.map((j) => j.team)))
    .map((team) => {
      const inTeam = jobs.filter((j) => j.team === team);
      const first = inTeam.find((j) => j.status === "open") ?? inTeam[0];
      return first ? { team, label: statusLabel(first), open: first.status === "open" } : null;
    })
    .filter((x) => x !== null);

  return (
    <div style={{ background: INK, color: CREME }}>
      <section
        style={{
          background:
            "radial-gradient(120% 140% at 85% 0%, #0d4a37 0%, #06382b 38%, #0f1410 100%)",
        }}
      >
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-end gap-10 px-6 pt-28 pb-14 sm:px-10 lg:gap-14 lg:pt-32 lg:pb-20">
          <div className="min-w-0 flex-[7_1_520px]">
            <div
              className="text-[11px] font-semibold uppercase"
              style={{ letterSpacing: "0.24em", color: GOLD_LIGHT }}
            >
              Careers
            </div>
            <h1 className="font-display mt-5 max-w-[12ch] text-[44px] leading-[1.02] sm:text-6xl lg:text-[76px]">
              Build the standard with us.
            </h1>
            <p
              className="mt-7 max-w-[40rem] text-[17px] leading-relaxed sm:text-[18px]"
              style={{ color: "rgba(245,239,230,0.82)" }}
            >
              We are taking biochar from niche to normal across Texas and
              Louisiana. The work is physical as often as it is technical, the
              team is small, and the people who join now help write how it runs.
            </p>
            <div className="mt-9 flex flex-wrap gap-3.5">
              <a
                href="#roles"
                className="rounded-[2px] px-6 py-4 text-[11px] font-semibold uppercase"
                style={{
                  letterSpacing: "0.22em",
                  background: GOLD,
                  color: "#0b0d0c",
                }}
              >
                See open roles
              </a>
              <a
                href="#hire"
                className="rounded-[2px] px-6 py-4 text-[11px] font-semibold uppercase"
                style={{
                  letterSpacing: "0.22em",
                  border: "1px solid rgba(245,239,230,0.25)",
                }}
              >
                How we hire
              </a>
            </div>
          </div>

          {status.length > 0 && (
            <div
              className="flex min-w-0 flex-[5_1_320px] flex-col gap-4 p-7"
              style={{ border: "1px solid rgba(255,255,255,0.12)" }}
            >
              <div
                className="text-[11px] font-semibold uppercase"
                style={{
                  letterSpacing: "0.22em",
                  color: "rgba(245,239,230,0.7)",
                }}
              >
                Hiring status
              </div>
              {status.map((s) => (
                <div key={s.team} className="flex justify-between gap-3 text-[15px]">
                  <span>{s.team}</span>
                  <span
                    className="text-right"
                    style={{ color: s.open ? GOLD_LIGHT : CREME }}
                  >
                    {s.label}
                  </span>
                </div>
              ))}
              <p
                className="mt-1.5 pt-4 text-[13px] leading-snug"
                style={{
                  borderTop: "1px solid rgba(255,255,255,0.12)",
                  color: "rgba(245,239,230,0.7)",
                }}
              >
                Roles open in waves as new supply contracts are signed, so every
                seat we post is a seat we can fund.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-6 pt-14 pb-20 sm:px-10 lg:pt-20 lg:pb-24">
        <div
          className="text-[11px] font-semibold uppercase"
          style={{ letterSpacing: "0.24em", color: GOLD }}
        >
          01 / Why here
        </div>
        <div
          className="mt-9 grid"
          style={{
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            borderLeft: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          {WHY.map((w) => (
            <div
              key={w.t}
              className="p-7"
              style={{
                borderRight: "1px solid rgba(255,255,255,0.12)",
                borderBottom: "1px solid rgba(255,255,255,0.12)",
              }}
            >
              <h3 className="font-display text-[22px] leading-tight sm:text-2xl">
                {w.t}
              </h3>
              <p
                className="mt-3 text-[15px] leading-relaxed"
                style={{ color: "rgba(245,239,230,0.78)" }}
              >
                {w.d}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="roles"
        className="mx-auto max-w-[1240px] px-6 pb-20 sm:px-10 lg:pb-24"
      >
        {jobs.length === 0 ? (
          /* Said plainly rather than dressed up. A board with nothing on
             it is a real state — between funded waves — and pretending
             otherwise would be the one thing the status rule forbids. */
          <>
            <div
              className="text-[11px] font-semibold uppercase"
              style={{ letterSpacing: "0.24em", color: GOLD }}
            >
              02 / Open roles
            </div>
            <p
              className="font-display mt-6 max-w-xl text-[28px] leading-tight"
              style={{ color: "rgba(245,239,230,0.8)" }}
            >
              No roles are posted right now. New seats open as supply contracts
              are signed.
            </p>
          </>
        ) : (
          <JobList jobs={jobs} />
        )}
      </section>

      <section id="hire" className="mx-auto max-w-[1240px] px-6 pb-24 sm:px-10">
        <div
          className="rounded-[3px] p-8 text-center sm:p-12"
          style={{
            background: "#06382b",
            border: "1px solid rgba(201,145,42,0.45)",
          }}
        >
          <div
            className="text-[11px] font-semibold uppercase"
            style={{ letterSpacing: "0.24em", color: GOLD_LIGHT }}
          >
            03 / How we hire
          </div>
          <h2 className="font-display mx-auto mt-5 max-w-[18ch] text-[30px] leading-[1.15] sm:text-[40px]">
            Four steps, the same for everyone.
          </h2>
          <p
            className="mx-auto mt-5 max-w-2xl text-[16px] leading-relaxed sm:text-[18px]"
            style={{ color: "rgba(245,239,230,0.85)" }}
          >
            {HOW_SUMMARY}
          </p>
          {/* The address, once, on the board rather than on every role.
              A candidate who wants to ask something before applying needs
              it; one who is ready to apply should meet the form on the
              role page, not a mailto. */}
          <p
            className="mx-auto mt-7 max-w-2xl text-[15px]"
            style={{ color: "rgba(245,239,230,0.75)" }}
          >
            Questions before you apply? Write to{" "}
            <a
              href={`mailto:${CAREERS_PUBLIC}`}
              className="underline underline-offset-4"
              style={{ color: GOLD_LIGHT }}
            >
              {CAREERS_PUBLIC}
            </a>
            .
          </p>
        </div>

        <p
          className="mt-12 text-[13px] leading-relaxed"
          style={{ color: "rgba(245,239,230,0.6)" }}
        >
          Nature&rsquo;s Mastermind is an equal opportunity employer.{" "}
          <Link
            href="/privacy"
            className="underline underline-offset-4"
            style={{ color: "rgba(245,239,230,0.75)" }}
          >
            Applicant privacy notice
          </Link>
        </p>
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import ApplyForm from "@/components/ApplyForm";
import { StatusPill } from "@/components/JobList";
import { getJob, statusLabel } from "@/lib/jobs";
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

/** `params` is a Promise in this version of Next. */
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJob(slug);
  /* Bare names: the root layout templates the company on. */
  if (!job) return { title: "Role not found" };

  const where = `${job.location} · ${job.work_type}`;
  return {
    title: job.title,
    description: job.summary,
    alternates: { canonical: `/careers/${job.slug}` },
    openGraph: {
      title: `${job.title} — ${where}`,
      description: job.summary,
      url: `/careers/${job.slug}`,
    },
  };
}

/**
 * Renders a list section, or nothing at all when the list is empty.
 *
 * TOLERATES A MISSING LIST, not only an empty one, and the type saying
 * string[] is not enough. This page's data comes over HTTP from nm-api,
 * so the two deploy separately and a cached response can predate a
 * column — which is exactly what happened when who_thrives was added:
 * the five-minute fetch cache still held the older shape and the whole
 * role page went 500 over an optional section. A role page is where
 * somebody decides whether we are serious; it should lose a heading
 * rather than the page. */
function Block({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl text-[var(--creme)]">{title}</h2>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-[var(--creme)]/75">
            <span aria-hidden="true" className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-[var(--gold)]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function JobPage({ params }: Props) {
  const { slug } = await params;
  const job = await getJob(slug);
  if (!job) notFound();

  return (
    <section className="sec px-6 pt-28 pb-24 sm:px-10" data-bg="black">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/careers"
          className="nm-tap inline-flex h-11 items-center text-sm text-[var(--creme)]/55 hover:text-[var(--creme)]"
        >
          ← All open roles
        </Link>

        <p className="mt-6 text-[11px] font-semibold tracking-[0.2em] text-[var(--gold)] uppercase">
          {job.team} · {statusLabel(job)}
        </p>
        <h1 className="font-display mt-4 text-4xl leading-[1.04] sm:text-6xl">
          {job.title}
        </h1>
        {job.tagline && (
          <p className="mt-4 text-xl text-[var(--creme)]/75">{job.tagline}</p>
        )}
        <p className="mt-5 text-sm text-[var(--creme)]/55">
          {[job.location, job.work_type, job.reports_to && `Reports to ${job.reports_to}`]
            .filter(Boolean)
            .join(" · ")}
        </p>

        <p className="mt-8 text-lg text-[var(--creme)]/80">{job.summary}</p>

        <Block title="What you'll do" items={job.responsibilities} />
        <Block title="A day in the field" items={job.day_in_field} />
        <Block title="The hard parts" items={job.hard_parts} />
        {/* Before the requirements, and that order is the point: this
            one invites, the next one decides. Somebody reading their own
            description should meet it before the gate. */}
        <Block title="Who thrives here" items={job.who_thrives} />
        <Block title="You must have" items={job.must_haves} />
        <Block title="What success looks like" items={job.success} />

        {/* Pay and benefits appear only once decided. The brief says to
            leave them blank until then, and a heading over a bracket
            would read as a published answer rather than an open one. */}
        {(job.pay_summary || job.benefits_summary) && (
          <section className="mt-12">
            <h2 className="font-display text-2xl text-[var(--creme)]">
              Pay and benefits
            </h2>
            {job.pay_summary && (
              <p className="mt-4 text-[var(--creme)]/75">{job.pay_summary}</p>
            )}
            {job.benefits_summary && (
              <p className="mt-3 text-[var(--creme)]/75">{job.benefits_summary}</p>
            )}
          </section>
        )}

        {job.ladder.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-2xl text-[var(--creme)]">
              Where it leads
            </h2>
            <p className="mt-4 text-[var(--creme)]/75">{job.ladder.join(" → ")}</p>
            <p className="mt-3 text-sm text-[var(--creme)]/55">
              Each step has written criteria, so you always know what the next
              one takes.
            </p>
          </section>
        )}

        <div className="mt-14 rounded-sm border border-[var(--hairline)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-2xl text-[var(--creme)]">
              Apply for this role
            </h2>
            <StatusPill job={job} />
          </div>
          {job.status === "closed" ? (
            /* Still a sentence, still no control. A closed role keeps its
               page so a link in somebody's inbox does not rot, but a form
               on it would collect applications nobody is reading. */
            <p className="mt-4 text-[var(--creme)]/75">
              This role is closed. New seats open as supply contracts are
              signed — the{" "}
              <Link href="/careers" className="nm-link underline underline-offset-4">
                careers page
              </Link>{" "}
              carries whatever is current.
            </p>
          ) : (
            <>
              <p className="mt-4 text-[var(--creme)]/75">
                About ten minutes — no cover letter
                {job.questions.length > 0
                  ? `, ${job.questions.length === 1 ? "one short written answer" : `${job.questions.length} short written answers`}`
                  : ""}
                . You will hear back within seven days either way.
              </p>
              <ApplyForm job={job} publicAddress={CAREERS_PUBLIC} />
            </>
          )}
        </div>

        <p className="mt-10 text-sm text-[var(--creme)]/55">
          Nature&rsquo;s Mastermind is an equal opportunity employer. We
          consider every qualified applicant without regard to race, color,
          religion, sex, national origin, age, disability, veteran status or
          any other protected status.
        </p>
      </div>
    </section>
  );
}

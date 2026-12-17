import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getJob, statusLabel, type Job } from "@/lib/jobs";

/**
 * One posted role, built to the founder's design (2026-12-17).
 *
 * THIS PAGE DOES NOT LOOK LIKE THE REST OF THE SITE, AND THAT IS THE
 * DESIGN. The marketing pages are near-black with gold topography; the
 * careers screens open on a green gradient, use cream panels and a
 * sticky apply card. Somebody arriving from a job board has not read the
 * rest of the site and does not need it to match — what they need is a
 * page that looks like a company worth working for.
 *
 * THE FORM IS NOT HERE. The design gives applying its own screen, and
 * the sidebar's only job is to get somebody there. The first build put
 * the whole form inline at the foot of this page, which turned the role
 * description into something to scroll past rather than something to
 * read, and buried the thing the page is for.
 *
 * COLOURS ARE LITERAL HEX FROM THE DESIGN, not site tokens, because they
 * are not the site's palette. --creme happens to equal #f5efe6; the
 * greens and the two golds exist nowhere else, and making tokens of them
 * would imply they are reusable when they are one section's language.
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
const GREEN = "#06382b";
const PARCHMENT = "#efe6d2";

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

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="text-[11px] font-semibold uppercase"
      style={{ letterSpacing: "0.24em", color: GOLD }}
    >
      {children}
    </div>
  );
}

/** A plain list section, in the design's language. */
function Bullets({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <section>
      <Eyebrow>{title}</Eyebrow>
      <ul
        className="mt-5 list-disc pl-5 text-[15px]"
        style={{ lineHeight: 1.75, color: "rgba(245,239,230,0.82)" }}
      >
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </section>
  );
}

/**
 * "Own a territory. Build lasting supply partnerships…" → a card with a
 * bold line and a sentence under it.
 *
 * The founder writes responsibilities that way and the design renders
 * them that way. The bold is stripped before storage, so the split is on
 * the first sentence — and when there is no second sentence the whole
 * thing is the heading, which is what a one-line responsibility should
 * look like anyway. No text is dropped either way.
 */
function split(item: string): { head: string; rest: string } {
  const m = /^(.+?[.!?])\s+(.*\S)$/.exec(item.trim());
  if (!m) return { head: item.trim(), rest: "" };
  return { head: (m[1] ?? "").replace(/\.$/, ""), rest: m[2] ?? "" };
}

function NumberedCards({ items }: { items: string[] }) {
  return (
    <div
      className="mt-7 grid gap-4"
      style={{ gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}
    >
      {items.map((item, i) => {
        const { head, rest } = split(item);
        return (
          <div
            key={item}
            className="rounded-[3px] p-6"
            style={{
              background: "rgba(245,239,230,0.04)",
              border: "1px solid rgba(245,239,230,0.12)",
              borderTop: `2px solid ${GOLD}`,
            }}
          >
            <div className="font-display text-[15px]" style={{ color: GOLD_LIGHT }}>
              {String(i + 1).padStart(2, "0")}
            </div>
            <h3 className="mt-2.5 text-[18px] font-semibold">{head}</h3>
            {rest && (
              <p
                className="mt-2 text-[15px] leading-relaxed"
                style={{ color: "rgba(245,239,230,0.78)" }}
              >
                {rest}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** A bulleted panel. `cream` picks the parchment one from the design. */
function Panel({
  title,
  items,
  cream = false,
}: {
  title: string;
  items: string[];
  cream?: boolean;
}) {
  if (!items.length) return null;
  return (
    <div
      className="rounded-[3px] p-8"
      style={
        cream
          ? { background: PARCHMENT, color: INK }
          : { border: "1px solid rgba(245,239,230,0.18)" }
      }
    >
      <h2 className="font-display text-[28px] leading-tight">{title}</h2>
      <ul
        className="mt-4 list-disc pl-5 text-[15px]"
        style={{
          lineHeight: 1.75,
          color: cream ? "rgba(15,20,16,0.82)" : "rgba(245,239,230,0.82)",
        }}
      >
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The ladder as a rising bar — the design's one real flourish.
 *
 * Heights are derived rather than hardcoded, so a three-step ladder and
 * a six-step one both rise evenly. The first bar is solid gold because
 * it is the step being advertised; the rest fade, because they are where
 * it leads rather than what is on offer today.
 */
function Ladder({ steps }: { steps: string[] }) {
  if (steps.length < 2) return null;
  const base = 40;
  const top = 136;
  return (
    <div
      className="mt-8 grid items-end gap-2"
      style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
    >
      {steps.map((step, i) => {
        const t = i / (steps.length - 1);
        const first = i === 0;
        const last = i === steps.length - 1;
        return (
          <div key={step}>
            <div
              className="rounded-[2px]"
              style={{
                height: Math.round(base + (top - base) * t),
                background: first
                  ? GOLD
                  : `rgba(201,145,42,${(0.55 - t * 0.42).toFixed(2)})`,
                border: last ? "1px solid rgba(201,145,42,0.4)" : undefined,
              }}
            />
            <div
              className={`mt-3 text-[12px] leading-snug sm:text-[13px] ${first ? "font-semibold" : ""}`}
              style={first ? undefined : { color: "rgba(245,239,230,0.85)" }}
            >
              {step}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * The sticky card.
 *
 * NO ROW IS INVENTED. The design shows Opens / Location / Pay with pay
 * as a bracketed placeholder — fine in a mock, not on a page a candidate
 * reads. An undecided row is left out instead. A card with two rows is
 * honest; one that says "[Pay summary]" is a draft that escaped.
 */
function ApplyCard({ job }: { job: Job }) {
  const closed = job.status === "closed";
  const rows: Array<[string, string]> = [];
  if (job.opens_on && job.status === "opening") {
    rows.push(["Opens", statusLabel(job).replace(/^Opens\s+/, "")]);
  }
  rows.push(["Location", job.location]);
  if (job.pay_summary) rows.push(["Pay", job.pay_summary]);

  return (
    <div
      className="rounded-[3px] p-px"
      style={{
        background:
          "linear-gradient(118deg,#7d5f14 0%,#e8cb78 18%,#c9a227 38%,#6f5411 58%,#dcb95c 78%,#8a6a18 100%)",
      }}
    >
      <div className="rounded-[2px] p-7 sm:p-8" style={{ background: GREEN }}>
        <h2 className="font-display text-[26px] leading-tight sm:text-[28px]">
          {closed ? "This role is closed" : "Apply for this role"}
        </h2>

        {closed ? (
          <>
            <p
              className="mt-3 text-[15px] leading-relaxed"
              style={{ color: "rgba(245,239,230,0.86)" }}
            >
              New seats open as supply contracts are signed.
            </p>
            <Link
              href="/careers"
              className="mt-6 block rounded-[2px] px-6 py-4 text-center text-[11px] font-semibold uppercase"
              style={{
                letterSpacing: "0.22em",
                border: "1px solid rgba(245,239,230,0.35)",
              }}
            >
              See open roles
            </Link>
          </>
        ) : (
          <>
            <p
              className="mt-3 text-[15px] leading-relaxed"
              style={{ color: "rgba(245,239,230,0.86)" }}
            >
              About ten minutes. No cover letter.
            </p>

            <div
              className="mt-6 flex flex-col gap-3 text-[14px]"
              style={{ color: "rgba(245,239,230,0.86)" }}
            >
              {rows.map(([k, v], i) => (
                <div
                  key={k}
                  className="flex justify-between gap-4"
                  style={
                    i < rows.length - 1
                      ? {
                          paddingBottom: "12px",
                          borderBottom: "1px solid rgba(245,239,230,0.12)",
                        }
                      : undefined
                  }
                >
                  <span>{k}</span>
                  <span className="text-right">{v}</span>
                </div>
              ))}
            </div>

            <Link
              href={`/careers/${job.slug}/apply`}
              className="mt-7 block rounded-[2px] px-6 py-4 text-center text-[11px] font-semibold uppercase"
              style={{
                letterSpacing: "0.22em",
                background: "#e8c87a",
                color: "#0b0d0c",
              }}
            >
              Start application
            </Link>

            {job.status === "opening" && job.opens_on && (
              <p
                className="mt-3.5 text-[12px] leading-snug"
                style={{ color: "rgba(245,239,230,0.72)" }}
              >
                Apply now to be first in line when this role opens.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default async function JobPage({ params }: Props) {
  const { slug } = await params;
  const job = await getJob(slug);
  if (!job) notFound();

  /* The work type arrives as one string — "Field, in person · Full-time"
     — because that is how the founder writes the byline. Splitting it
     back out gives the design its separate chips without needing a
     column per descriptor. */
  const chips = [
    job.location,
    ...job.work_type.split("·").map((x) => x.trim()),
    job.reports_to ? `Reports to ${job.reports_to}` : "",
  ].filter(Boolean);

  const pay: Array<[string, string]> = [];
  if (job.pay_summary) pay.push(["Pay", job.pay_summary]);
  if (job.benefits_summary) pay.push(["Benefits", job.benefits_summary]);
  if (job.vehicle_summary) pay.push(["Vehicle", job.vehicle_summary]);

  return (
    <div style={{ background: INK, color: CREME }}>
      <section
        style={{
          background:
            "radial-gradient(120% 140% at 85% 0%, #0d4a37 0%, #06382b 38%, #0f1410 100%)",
          borderBottom: "1px solid rgba(201,145,42,0.35)",
        }}
      >
        <div className="mx-auto max-w-[1240px] px-6 pt-24 pb-16 sm:px-10 sm:pt-28 sm:pb-24">
          <Link
            href="/careers"
            className="text-[13px]"
            style={{ color: "rgba(245,239,230,0.72)" }}
          >
            ← All open roles
          </Link>

          <div className="mt-10 flex items-center gap-3.5 sm:mt-14">
            <span className="h-px w-9 shrink-0" style={{ background: GOLD }} />
            <span
              className="text-[11px] font-semibold uppercase"
              style={{ letterSpacing: "0.26em", color: GOLD_LIGHT }}
            >
              {job.team} · {statusLabel(job)}
            </span>
          </div>

          <h1 className="font-display mt-5 text-[40px] leading-[1.02] tracking-[-0.01em] sm:text-6xl lg:text-[76px]">
            {job.title}
          </h1>

          {job.tagline && (
            <p
              className="font-display mt-6 max-w-[720px] text-[20px] italic sm:text-2xl"
              style={{ lineHeight: 1.45, color: "rgba(245,239,230,0.9)" }}
            >
              {job.tagline}
            </p>
          )}

          <div className="mt-9 flex flex-wrap gap-2.5">
            {chips.map((c) => (
              <span
                key={c}
                className="rounded-full px-4 py-2.5 text-[13px]"
                style={{ border: "1px solid rgba(245,239,230,0.28)" }}
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto flex max-w-[1240px] flex-wrap items-start gap-12 px-6 pt-14 pb-20 sm:px-10 lg:gap-16 lg:pt-[72px] lg:pb-24">
        <main className="flex min-w-0 flex-[7_1_560px] flex-col gap-14 lg:gap-[72px]">
          <section>
            <Eyebrow>The role</Eyebrow>
            <p
              className="mt-4 text-[18px] sm:text-[20px]"
              style={{ lineHeight: 1.7, color: "rgba(245,239,230,0.9)" }}
            >
              {job.summary}
            </p>
          </section>

          {job.responsibilities.length > 0 && (
            <section>
              <Eyebrow>What you&rsquo;ll do</Eyebrow>
              <NumberedCards items={job.responsibilities} />
            </section>
          )}

          <Bullets title="A day in the field" items={job.day_in_field} />

          {(job.who_thrives.length > 0 || job.must_haves.length > 0) && (
            <section
              className="grid gap-6"
              style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}
            >
              <Panel title="Who thrives here" items={job.who_thrives} cream />
              <Panel title="You must have" items={job.must_haves} />
            </section>
          )}

          <Bullets title="The hard parts" items={job.hard_parts} />
          <Bullets title="What success looks like" items={job.success} />

          {pay.length > 0 && (
            <section>
              <Eyebrow>Pay and benefits</Eyebrow>
              <div
                className="mt-5 grid gap-px overflow-hidden rounded-[3px]"
                style={{
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  background: "rgba(245,239,230,0.14)",
                  border: "1px solid rgba(245,239,230,0.14)",
                }}
              >
                {pay.map(([k, v]) => (
                  <div key={k} className="p-6" style={{ background: INK }}>
                    <div
                      className="text-[12px] uppercase"
                      style={{
                        letterSpacing: "0.16em",
                        color: "rgba(245,239,230,0.6)",
                      }}
                    >
                      {k}
                    </div>
                    <div className="mt-2.5 text-[15px] leading-snug">{v}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {job.ladder.length > 1 && (
            <section>
              <Eyebrow>Where it leads</Eyebrow>
              <h2 className="font-display mt-3 text-[28px] leading-tight sm:text-4xl">
                Top performers lead what comes next
              </h2>
              <Ladder steps={job.ladder} />
              <p
                className="mt-5 text-[15px] leading-relaxed"
                style={{ color: "rgba(245,239,230,0.75)" }}
              >
                Every step has clear criteria, so you always know what the next
                one takes.
              </p>
            </section>
          )}

          <section
            className="rounded-[3px] p-8 text-center sm:p-10"
            style={{ background: GREEN, border: "1px solid rgba(201,145,42,0.45)" }}
          >
            <div
              className="text-[11px] font-semibold uppercase"
              style={{ letterSpacing: "0.24em", color: GOLD_LIGHT }}
            >
              How we hire
            </div>
            <p className="font-display mt-4 text-[26px] leading-[1.25] sm:text-[34px]">
              Every applicant hears from us within seven days.
            </p>
            <p
              className="mt-3.5 text-[15px]"
              style={{ color: "rgba(245,239,230,0.8)" }}
            >
              Apply in about ten minutes. No cover letter.
            </p>
          </section>

          <p
            className="m-0 pt-7 text-[13px] leading-relaxed"
            style={{
              borderTop: "1px solid rgba(255,255,255,0.12)",
              color: "rgba(245,239,230,0.6)",
            }}
          >
            Nature&rsquo;s Mastermind is an equal opportunity employer. We
            consider every qualified applicant without regard to race, color,
            religion, sex, national origin, age, disability, veteran status or
            any other protected status.
          </p>
        </main>

        <aside className="w-full min-w-0 flex-[3_1_300px] lg:sticky lg:top-24">
          <ApplyCard job={job} />
        </aside>
      </div>
    </div>
  );
}

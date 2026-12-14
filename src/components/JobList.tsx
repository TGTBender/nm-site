"use client";

import Link from "next/link";
import { useState } from "react";

import { statusLabel, type Job } from "@/lib/jobs";

/**
 * The filterable list of open roles.
 *
 * A client component for the team filter and nothing else — the rows
 * themselves are plain links, so a visitor with no JavaScript still gets
 * every role and can still open one. The filter is the enhancement.
 *
 * THE TEAMS COME FROM THE ROLES, not from a hard-coded list. The
 * migration constrains team to four values, but a board with no
 * Operations role posted should not offer an Operations filter that
 * returns nothing.
 */
export function JobList({ jobs }: { jobs: Job[] }) {
  const [team, setTeam] = useState<string>("All");

  const teams = ["All", ...Array.from(new Set(jobs.map((j) => j.team)))];
  const shown = team === "All" ? jobs : jobs.filter((j) => j.team === team);

  return (
    <div>
      {teams.length > 2 && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter roles by team">
          {teams.map((t) => {
            const on = t === team;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTeam(t)}
                aria-pressed={on}
                className={`nm-tap h-11 rounded-sm px-4 text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors ${
                  on
                    ? "bg-[var(--gold)] text-[var(--ink)]"
                    : "border border-[var(--hairline)] text-[var(--creme)]/75 hover:text-[var(--creme)]"
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>
      )}

      <p className="mb-6 text-sm text-[var(--creme)]/55">
        {shown.length === 1 ? "1 role" : `${shown.length} roles`}
        {team !== "All" && ` in ${team}`}
      </p>

      <ul className="border-t border-[var(--hairline)]">
        {shown.map((job) => (
          <li key={job.id} className="border-b border-[var(--hairline)]">
            <Link
              href={`/careers/${job.slug}`}
              className="nm-tap group flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="min-w-0">
                <span className="font-display block text-2xl text-[var(--creme)] group-hover:text-[var(--gold-muted)]">
                  {job.title}
                </span>
                <span className="mt-1 block text-sm text-[var(--creme)]/55">
                  {job.team} · {job.location} · {job.work_type}
                </span>
                {/* Pay is shown only when it has been decided. An empty
                    slot says less than a bracket pretending to be copy. */}
                {job.pay_summary && (
                  <span className="mt-1 block text-sm text-[var(--creme)]/75">
                    {job.pay_summary}
                  </span>
                )}
              </span>
              <StatusPill job={job} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Three looks for four statuses, because `closed` and `interest` are the
 * same promise — nothing is being offered — and should not compete for
 * attention with a funded seat.
 */
export function StatusPill({ job }: { job: Pick<Job, "status" | "opens_on"> }) {
  const base =
    "shrink-0 self-start rounded-sm px-3 py-2 text-[11px] font-semibold tracking-[0.16em] uppercase whitespace-nowrap";
  const look =
    job.status === "open"
      ? "bg-[var(--gold)] text-[var(--ink)]"
      : job.status === "opening"
        ? "border border-[var(--creme)]/55 text-[var(--creme)]"
        : "border border-dashed border-[var(--creme)]/35 text-[var(--creme)]/75";

  return <span className={`${base} ${look}`}>{statusLabel(job)}</span>;
}

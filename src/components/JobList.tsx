"use client";

import Link from "next/link";
import { useState } from "react";

import { statusLabel, type Job } from "@/lib/jobs";

/**
 * The filterable board of open roles, built to the founder's design.
 *
 * A client component for the two filters and nothing else — the rows
 * themselves are plain links, so a visitor with no JavaScript still gets
 * every role and can still open one. The filters are the enhancement.
 *
 * THE FILTER VALUES COME FROM THE ROLES, not from a hard-coded list. The
 * migration constrains team to four values and location to none, but a
 * board with no Operations role posted should not offer an Operations
 * filter that returns nothing. Each control hides itself when there is
 * only one thing to choose.
 */

const GOLD = "#c9912a";
const CREME = "#f5efe6";

export function JobList({ jobs }: { jobs: Job[] }) {
  const [team, setTeam] = useState("All");
  const [place, setPlace] = useState("All locations");

  const teams = ["All", ...Array.from(new Set(jobs.map((j) => j.team)))];
  const places = [
    "All locations",
    ...Array.from(new Set(jobs.map((j) => j.location))),
  ];

  const shown = jobs.filter(
    (j) =>
      (team === "All" || j.team === team) &&
      (place === "All locations" || j.location === place),
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <div
            className="text-[11px] font-semibold uppercase"
            style={{ letterSpacing: "0.24em", color: GOLD }}
          >
            02 / Open roles
          </div>
          <h2 className="font-display mt-4 text-[32px] leading-[1.05] sm:text-5xl">
            {shown.length === 1 ? "One seat open" : `${shown.length} seats open`}
          </h2>
        </div>

        {places.length > 2 && (
          <label
            className="flex flex-col gap-1.5 text-[12px]"
            style={{ color: "rgba(245,239,230,0.7)" }}
          >
            Location
            <select
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              style={{
                background: "#161d17",
                color: CREME,
                border: "1px solid rgba(255,255,255,0.18)",
                borderRadius: "2px",
                padding: "12px 14px",
                font: "inherit",
                fontSize: "14px",
                minWidth: "220px",
              }}
            >
              {places.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {teams.length > 2 && (
        <div
          role="group"
          aria-label="Filter by team"
          className="mt-7 flex flex-wrap gap-2.5"
        >
          {teams.map((t) => {
            const on = t === team;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTeam(t)}
                aria-pressed={on}
                style={{
                  font: "inherit",
                  fontSize: "13px",
                  minHeight: "44px",
                  padding: "10px 18px",
                  borderRadius: "999px",
                  cursor: "pointer",
                  background: on ? CREME : "transparent",
                  color: on ? "#0b0d0c" : CREME,
                  border: on
                    ? `1px solid ${CREME}`
                    : "1px solid rgba(245,239,230,0.28)",
                }}
              >
                {t}
              </button>
            );
          })}
        </div>
      )}

      <ul
        className="mt-7"
        style={{ borderTop: "1px solid rgba(255,255,255,0.12)" }}
      >
        {shown.map((job) => (
          <li key={job.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.12)" }}>
            <Link
              href={`/careers/${job.slug}`}
              className="nm-tap flex flex-wrap items-center justify-between gap-x-8 gap-y-3.5 px-2 py-6"
            >
              <span className="min-w-0 flex-1 basis-[420px]">
                <span className="font-display block text-[22px] sm:text-[26px]">
                  {job.title}
                </span>
                <span
                  className="mt-2 block text-[14px]"
                  style={{ color: "rgba(245,239,230,0.72)" }}
                >
                  {job.team} · {job.location} · {job.work_type}
                </span>
              </span>
              {/* Pay is shown only when it has been decided. An empty slot
                  says less than a bracket pretending to be copy. */}
              <span
                className="basis-[200px] text-[13px]"
                style={{ color: "rgba(245,239,230,0.72)" }}
              >
                {job.pay_summary}
              </span>
              <StatusPill job={job} />
            </Link>
          </li>
        ))}
      </ul>

      {shown.length === 0 && (
        <p
          className="font-display mt-8 max-w-xl text-2xl"
          style={{ color: "rgba(245,239,230,0.8)" }}
        >
          Nothing matches those filters. Clear them to see every open seat.
        </p>
      )}
    </div>
  );
}

/**
 * Three looks for four statuses, because `closed` and `interest` are the
 * same promise — nothing is being offered — and should not compete for
 * attention with a funded seat.
 */
export function StatusPill({ job }: { job: Pick<Job, "status" | "opens_on"> }) {
  const style: React.CSSProperties =
    job.status === "open"
      ? { background: GOLD, color: "#0b0d0c" }
      : job.status === "opening"
        ? { border: "1px solid rgba(245,239,230,0.55)", color: CREME }
        : {
            border: "1px dashed rgba(245,239,230,0.35)",
            color: "rgba(245,239,230,0.75)",
          };

  return (
    <span
      className="shrink-0 self-start rounded-[2px] px-3 py-2 text-[11px] font-semibold whitespace-nowrap uppercase"
      style={{ letterSpacing: "0.16em", ...style }}
    >
      {statusLabel(job)}
    </span>
  );
}

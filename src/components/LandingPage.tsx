"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Beef,
  Building2,
  Droplets,
  Fish,
  FlaskConical,
  Gauge,
  Layers,
  LineChart,
  Recycle,
  Sprout,
  Truck,
  Wind,
  type LucideIcon,
} from "lucide-react";

import {
  COMPARISON_COLUMNS,
  COMPARISON_NOTE,
  COMPARISON_ROWS,
  hasComparisonData,
} from "@/content/comparison";
import { LANES } from "@/content/lanes";

/* A hidden lane keeps its copy in content/lanes.ts but does not appear
   on the site. The headline counts this filtered list, so taking a lane
   down cannot leave the count claiming one more than the grid shows. */
const VISIBLE_LANES = LANES.filter((l) => !l.hidden);
import {
  CONTACT,
  EVIDENCE_ROWS,
  EVIDENCE_STATS,
  MARKET_LABEL,
  MARKETS,
  MODEL_STEPS,
  OPERATING_STATUS,
  PENDING_NOTE,
  ATTRIBUTION_NOTE,
  SOLID_STATES,
  STATE_LABEL,
  WAYS_IN,
  type State,
} from "@/content/home";
import { EASE, reveal } from "@/lib/motion";

/**
 * The landing page.
 *
 * Built to the founder's layout: an evidence-forward B2B page that leads
 * with what the business can document rather than with what it sells. The
 * grounds run black → deep → cream → black → green → cream → black, which
 * is the first thing on this site to use the world's full palette; the
 * engine draws every transition, so each section only declares its ground
 * and keeps enough padding to stay out of the zone (280px beside cream,
 * 180px elsewhere — see the rule in globals.css).
 *
 * WHERE THE FIGURES ARE. The evidence section renders from content/home.ts
 * and every number there is currently `null`, so it shows a pending state
 * instead. That is deliberate and it is the whole point of the page: the
 * headline promises a source for every claim, and the one thing that
 * cannot appear under it is a number nobody can source yet.
 */

const MARKET_ICONS: LucideIcon[] = [
  Sprout,
  Droplets,
  Wind,
  Beef,
  Building2,
  Recycle,
  Layers,
  Fish,
  LineChart,
];

const MODEL_ICONS: LucideIcon[] = [FlaskConical, Truck, Layers, Gauge];

/* The markets headline counts the list rather than restating it. An
   earlier pass hard-coded "Nine markets. One is live." and the moment a
   market changed state the headline was a false claim sitting directly
   above the grid that contradicted it. */
const COUNT_WORD: Record<number, string> = {
  1: "One",
  2: "Two",
  3: "Three",
  4: "Four",
  5: "Five",
  6: "Six",
  7: "Seven",
  8: "Eight",
  9: "Nine",
  10: "Ten",
};

const LIVE_COUNT = MARKETS.filter((m) => m.state === "active").length;
const LIVE_HEADLINE =
  LIVE_COUNT === 1
    ? "One is live."
    : COUNT_WORD[LIVE_COUNT]
      ? COUNT_WORD[LIVE_COUNT] + " are live."
      : LIVE_COUNT + " are live.";

const eyebrow = {
  fontSize: "var(--text-micro)",
  letterSpacing: "0.22em",
  textTransform: "uppercase",
  fontWeight: 600,
} as const;

const display = {
  fontFamily: "var(--font-display)",
  fontWeight: 700,
  letterSpacing: "-0.03em",
  lineHeight: 1.04,
} as const;

/** The visible sections, in order. Numbers are derived from this rather
 *  than written on each section, so the comparison panel can appear later
 *  without renumbering the rest by hand. A typed "02" on a hidden section
 *  is what left the published sequence reading 01, 03, 04, 05, 06. */
type SectionKey =
  | "evidence"
  | "comparison"
  | "model"
  | "markets"
  | "platform"
  | "ways-in";

const SECTION_ORDER: SectionKey[] = [
  "evidence",
  ...(hasComparisonData ? (["comparison"] as SectionKey[]) : []),
  "model",
  "markets",
  "platform",
  "ways-in",
];

/** Section label: "01 / Evidence". */
function Label({ section, text }: { section: SectionKey; text: string }) {
  const num = String(SECTION_ORDER.indexOf(section) + 1).padStart(2, "0");
  return (
    <motion.p
      {...reveal()}
      style={{ ...eyebrow, color: "var(--ground-accent-muted)", marginBottom: "2rem" }}
    >
      {num} <span style={{ opacity: 0.7 }}>/</span> {text}
    </motion.p>
  );
}

/** Status pill. `active` is the only one that gets the solid gold. */
function Badge({ state }: { state: State }) {
  const solid = SOLID_STATES.has(state);
  return (
    <span
      style={{
        ...eyebrow,
        fontSize: "var(--text-micro)",
        whiteSpace: "nowrap",
        padding: "0.3rem 0.55rem",
        borderRadius: "2px",
        // Solid sits on gold and stays dark; the outline sits on the
        // section ground and follows it.
        color: solid ? "var(--nm-black)" : "var(--ground-accent-muted)",
        backgroundColor: solid ? "var(--gold)" : "transparent",
        border: solid
          ? "1px solid var(--gold)"
          : "1px solid var(--hairline)",
      }}
    >
      {STATE_LABEL[state]}
    </span>
  );
}

export function LandingPage() {
  return (
    <>
      {/* ── Hero ───────────────────────────────────────────────── */}
      <section
        className="sec px-6 pb-[var(--sec-pad-leap)] pt-36 sm:px-10"
        data-bg="black"
        id="top"
      >
        <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
              style={{ ...eyebrow, color: "var(--ground-accent)", marginBottom: "2rem" }}
            >
              Nature&apos;s Mastermind
              {/* Was this same gold at 0.45 opacity, which measured
                  about 2.6:1 on the black ground. The muted gold at full
                  strength reads as secondary without going under AA. */}
              <span style={{ color: "var(--ground-accent-muted)" }}>
                {" "}
                · A subsidiary of The Greenest Thumb
              </span>
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.95, ease: EASE, delay: 0.08 }}
              className="max-w-[11ch]"
              style={{
                ...display,
                fontSize: "clamp(2.75rem, 6.6vw, 5.75rem)",
                color: "var(--text-strong)",
              }}
            >
              Biochar, built to a{" "}
              <span style={{ color: "var(--ground-accent)" }}>standard.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: EASE, delay: 0.22 }}
              style={{
                marginTop: "2.25rem",
                fontSize: "1.0625rem",
                lineHeight: 1.75,
                fontWeight: 300,
                color: "var(--text-body)",
                maxWidth: "48ch",
              }}
            >
              We source, document and deliver biochar and the inputs that go
              with it — and we are building the infrastructure to supply it at
              scale, across agriculture and industry.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.34 }}
              className="mt-10 flex flex-wrap items-center gap-4"
            >
              {/* .nm-cta and .nm-quiet carry only hover/focus behavior —
                  appearance is the caller's, as everywhere else on the
                  site. Solid gold leads; the outline follows. */}
              <Link
                href="/bge"
                className="nm-cta inline-flex items-center gap-2"
                style={{
                  ...eyebrow,
                  backgroundColor: "var(--gold)",
                  // On gold, not on the section ground: stays dark.
                  color: "var(--nm-black)",
                  padding: "0.95rem 1.5rem",
                  borderRadius: "2px",
                  textDecoration: "none",
                }}
              >
                Join the early list
                <ArrowRight aria-hidden style={{ width: 14, height: 14 }} />
              </Link>
              <Link
                href="#evidence"
                className="nm-quiet inline-flex items-center"
                style={{
                  ...eyebrow,
                  color: "var(--text-body)",
                  border: "1px solid rgba(245,239,230,0.2)",
                  padding: "0.95rem 1.5rem",
                  borderRadius: "2px",
                  textDecoration: "none",
                }}
              >
                Review the evidence
              </Link>
            </motion.div>
          </div>

          {/* Operating status. The page's first honest act: it says what is
              running and what is not, before it asks for anything. */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.3 }}
            className="lg:col-span-5"
          >
            <div
              style={{
                border: "1px solid rgba(212,168,90,0.22)",
                backgroundColor: "rgba(6,56,43,0.46)",
                backdropFilter: "blur(2px)",
                borderRadius: "3px",
                padding: "1.5rem",
              }}
            >
              <p
                style={{
                  ...eyebrow,
                  color: "var(--ground-accent)",
                  paddingBottom: "1.1rem",
                  marginBottom: "0.4rem",
                  borderBottom: "1px solid rgba(212,168,90,0.18)",
                }}
              >
                Operating status
              </p>

              <ul>
                {OPERATING_STATUS.map((row) => (
                  <li
                    key={row.name}
                    className="flex items-center justify-between gap-4"
                    style={{
                      padding: "0.85rem 0",
                      borderBottom: "1px solid var(--hairline)",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.875rem",
                        fontWeight: 300,
                        color: "var(--text-body)",
                      }}
                    >
                      {row.name}
                    </span>
                    <Badge state={row.state} />
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>

        {/* Market strip: the breadth claim, stated as icons rather than as a
            sentence promising nine working product lines. */}
        <motion.ul
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}
          className="mx-auto mt-24 flex w-full max-w-[1240px] flex-wrap gap-x-10 gap-y-6"
        >
          {MARKETS.map((m, i) => {
            const Icon = MARKET_ICONS[i];
            return (
              <li key={m.name} className="flex items-center gap-2">
                <Icon
                  aria-hidden
                  style={{
                    width: 14,
                    height: 14,
                    color:
                      m.state === "active" ? "var(--gold)" : "var(--text-muted)",
                  }}
                />
                <span
                  style={{
                    ...eyebrow,
                    fontSize: "var(--text-micro)",
                    color:
                      m.state === "active"
                        ? "var(--gold-muted)"
                        : "var(--text-muted)",
                  }}
                >
                  {m.name}
                </span>
              </li>
            );
          })}
        </motion.ul>
      </section>

      {/* ── 01 Evidence ────────────────────────────────────────── */}
      {/* Cream. The evidence table is the densest thing on the site and
          the most likely to be read closely — a spec sheet reads better
          on paper-coloured ground than on ink. Padding is 288px because
          a cream transition zone is 560px and content must clear half. */}
      <section
        /* BOTH EDGES TAKE THE LEAP PAD, because what follows this
           section is not fixed. #comparison renders only when there is
           comparison data (hasComparisonData); without it this cream
           section sits straight on the green one, and that foot is a
           boundary rather than the cream-to-cream rhythm it looks like in
           the source. Sized for the boundary either way: when #comparison
           does render, the pair just breathes a little wider. */
        className="sec px-6 py-[var(--sec-pad-leap)] sm:px-10"
        data-bg="cream"
        id="evidence"
      >
        <div className="mx-auto w-full max-w-[1240px]">
          <Label section="evidence" text="Evidence" />

          <motion.h2
            {...reveal(0.05)}
            className="max-w-[16ch]"
            style={{
              ...display,
              fontSize: "clamp(2rem, 4.8vw, 3.75rem)",
              color: "var(--text-strong)",
            }}
          >
            Every claim has a source.{" "}
            <span style={{ color: "var(--ground-accent)" }}>Here is the data.</span>
          </motion.h2>

          <div className="mt-20 grid grid-cols-1 gap-12 sm:grid-cols-3">
            {EVIDENCE_STATS.map((s, i) => (
              <motion.div key={s.caption} {...reveal(0.08 + i * 0.06)}>
                <p
                  style={{
                    ...display,
                    fontSize: "clamp(2.75rem, 6vw, 4.5rem)",
                    color: s.value ? "var(--ground-accent)" : "var(--text-muted)",
                  }}
                >
                  {s.value ?? "—"}
                </p>
                <p
                  style={{
                    marginTop: "1rem",
                    fontSize: "0.875rem",
                    lineHeight: 1.7,
                    fontWeight: 300,
                    color: "var(--text-muted)",
                    maxWidth: "26ch",
                  }}
                >
                  {s.caption}
                </p>
              </motion.div>
            ))}
          </div>

          <motion.div {...reveal(0.1)} className="mt-20 overflow-x-auto">
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["Parameter", "Result", "Reference"].map((h) => (
                    <th
                      key={h}
                      style={{
                        ...eyebrow,
                        fontSize: "var(--text-micro)",
                        textAlign: "left",
                        color: "var(--ground-accent-muted)",
                        padding: "0 1rem 0.9rem 0",
                        borderBottom: "1px solid rgba(212,168,90,0.22)",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {EVIDENCE_ROWS.map((r) => (
                  <tr key={r.parameter}>
                    {[r.parameter, r.result, r.reference].map((cell, c) => (
                      <td
                        key={c}
                        style={{
                          fontSize: "0.875rem",
                          fontWeight: 300,
                          padding: "1.05rem 1rem 1.05rem 0",
                          borderBottom: "1px solid var(--hairline)",
                          color:
                            cell === null
                              ? "var(--text-muted)"
                              : c === 0
                                ? "var(--text-strong)"
                                : "var(--text-body)",
                        }}
                      >
                        {cell ?? "Pending"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>

          <motion.p
            {...reveal(0.12)}
            style={{
              marginTop: "2rem",
              fontSize: "12px",
              lineHeight: 1.7,
              fontWeight: 300,
              // Legal attribution, and the smallest text anyone actually has to
              // read on the page. It takes the body rung, not a muted one.
              color: "var(--text-body)",
              maxWidth: "58ch",
            }}
          >
            {/* Scope travels with the figures. These results are bagasse
                only, and a reader who takes them for the whole catalogue
                has been misled by omission. */}
            {EVIDENCE_ROWS.some((r) => r.result === null)
              ? PENDING_NOTE
              : ATTRIBUTION_NOTE}
          </motion.p>
        </div>
      </section>


      {/* ── 02 Comparison ──────────────────────────────────────────
          Shares the cream ground with the evidence table above and
          declares no transition between them, so the two read as one
          chapter: here is our data, here is how the material compares.

          Renders only when there is data. An empty comparison table is
          worse than no comparison table, and leaving it to a reviewer
          to notice is how a page of dashes reaches a customer. */}
      {hasComparisonData && (
        <section
          className="sec px-6 pb-[var(--sec-pad-leap)] sm:px-10"
          data-bg="cream"
          id="comparison"
        >
          <div className="mx-auto w-full max-w-[1240px]">
            <Label section="comparison" text="Comparison" />

            <motion.h2
              {...reveal(0.05)}
              className="max-w-[18ch]"
              style={{
                ...display,
                fontSize: "clamp(2rem, 4.8vw, 3.75rem)",
                color: "var(--text-strong)",
              }}
            >
              What else goes in the ground,{" "}
              <span style={{ color: "var(--ground-accent)" }}>
                and how it differs.
              </span>
            </motion.h2>

            {/* minWidth plus overflow-x: a comparison table cannot usefully
                reflow on a phone, so it scrolls sideways instead of
                crushing five columns into 390px. */}
            <motion.div {...reveal(0.1)} className="mt-16 overflow-x-auto">
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  minWidth: "640px",
                }}
              >
                <thead>
                  <tr>
                    <th
                      scope="col"
                      style={{
                        ...eyebrow,
                        fontSize: "var(--text-micro)",
                        textAlign: "left",
                        color: "var(--ground-accent-muted)",
                        padding: "0 1rem 0.9rem 0",
                        borderBottom: "1px solid var(--hairline)",
                        width: "28%",
                      }}
                    >
                      Property
                    </th>
                    {COMPARISON_COLUMNS.map((col) => (
                      <th
                        key={col.name}
                        scope="col"
                        style={{
                          ...eyebrow,
                          fontSize: "var(--text-micro)",
                          textAlign: "left",
                          color: col.ours
                            ? "var(--ground-accent)"
                            : "var(--text-muted)",
                          padding: "0 1rem 0.9rem 1rem",
                          borderBottom: col.ours
                            ? "2px solid var(--panel-accent-border)"
                            : "1px solid var(--hairline)",
                          backgroundColor: col.ours
                            ? "var(--panel-accent)"
                            : undefined,
                        }}
                      >
                        {col.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.attribute}>
                      <th
                        scope="row"
                        style={{
                          textAlign: "left",
                          fontWeight: 600,
                          fontSize: "0.875rem",
                          padding: "1.05rem 1rem 1.05rem 0",
                          borderBottom: "1px solid var(--hairline)",
                          color: "var(--text-strong)",
                          verticalAlign: "top",
                        }}
                      >
                        {row.attribute}
                        {row.note && (
                          <span
                            style={{
                              display: "block",
                              marginTop: "0.3rem",
                              fontSize: "12px",
                              fontWeight: 300,
                              lineHeight: 1.5,
                              color: "var(--text-muted)",
                            }}
                          >
                            {row.note}
                          </span>
                        )}
                      </th>
                      {COMPARISON_COLUMNS.map((col, c) => (
                        <td
                          key={col.name}
                          style={{
                            fontSize: "0.875rem",
                            fontWeight: col.ours ? 600 : 300,
                            padding: "1.05rem 1rem",
                            borderBottom: "1px solid var(--hairline)",
                            verticalAlign: "top",
                            backgroundColor: col.ours
                              ? "var(--panel-accent)"
                              : undefined,
                            color:
                              row.cells[c] == null
                                ? "var(--text-muted)"
                                : col.ours
                                  ? "var(--text-strong)"
                                  : "var(--text-body)",
                          }}
                        >
                          {row.cells[c] ?? "—"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>

            <motion.p
              {...reveal(0.12)}
              style={{
                marginTop: "2rem",
                fontSize: "12px",
                lineHeight: 1.7,
                fontWeight: 300,
                color: "var(--text-body)",
                maxWidth: "62ch",
              }}
            >
              {COMPARISON_NOTE}
            </motion.p>
          </div>
        </section>
      )}

      {/* ── 03 Operating model ─────────────────────────────────── */}
      <section
        className="sec px-6 pb-[var(--sec-pad-bump)] pt-[var(--sec-pad-leap)] sm:px-10"
        data-bg="green"
        id="model"
      >
        <div className="mx-auto w-full max-w-[1240px]">
          <Label section="model" text="Operating model" />

          <motion.h2
            {...reveal(0.05)}
            className="max-w-[18ch]"
            style={{
              ...display,
              fontSize: "clamp(2rem, 4.8vw, 3.75rem)",
              color: "var(--text-strong)",
            }}
          >
            Source. Ship. Show.{" "}
            <span style={{ color: "var(--ground-accent)" }}>Measure.</span>
          </motion.h2>

          <div className="mt-20 grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
            {MODEL_STEPS.map((step, i) => {
              const Icon = MODEL_ICONS[i];
              return (
                <motion.div key={step.title} {...reveal(0.06 + i * 0.05)}>
                  <p style={{ ...eyebrow, fontSize: "var(--text-micro)", color: "var(--ground-accent)" }}>
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <Icon
                    aria-hidden
                    style={{
                      width: 22,
                      height: 22,
                      margin: "1.5rem 0 1.25rem",
                      color: "var(--ground-accent)",
                    }}
                  />
                  <h3
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: "1.25rem",
                      fontWeight: 700,
                      color: "var(--text-strong)",
                    }}
                  >
                    {step.title}
                  </h3>
                  <p
                    style={{
                      marginTop: "0.85rem",
                      fontSize: "0.9375rem",
                      lineHeight: 1.75,
                      fontWeight: 300,
                      color: "var(--text-body)",
                    }}
                  >
                    {step.text}
                  </p>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            {...reveal(0.1)}
            className="mt-24 border-t pt-14"
            style={{ borderColor: "var(--hairline)" }}
          >
            <h3
              style={{
                ...display,
                fontSize: "clamp(1.5rem, 3vw, 2.25rem)",
                color: "var(--text-strong)",
              }}
            >
              Each delivery is documented.
            </h3>
            <p
              style={{
                marginTop: "1.25rem",
                fontSize: "1rem",
                lineHeight: 1.8,
                fontWeight: 300,
                color: "var(--text-body)",
                maxWidth: "52ch",
              }}
            >
              Every delivery carries a record of what was specified, the batch
              it came from, and what is known about it. It travels with the
              material rather than waiting to be asked for.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── 04 Markets ─────────────────────────────────────────── */}
      <section
        className="sec px-6 pb-[var(--sec-pad-leap)] pt-[var(--sec-pad-bump)] sm:px-10"
        data-bg="black"
        id="markets"
      >
        <div className="mx-auto w-full max-w-[1240px]">
          <Label section="markets" text="Markets" />

          <motion.h2
            {...reveal(0.05)}
            className="max-w-[16ch]"
            style={{
              ...display,
              fontSize: "clamp(2rem, 4.8vw, 3.75rem)",
              color: "var(--text-strong)",
            }}
          >
            {COUNT_WORD[MARKETS.length] ?? MARKETS.length} markets.{" "}
            <span style={{ color: "var(--ground-accent)" }}>{LIVE_HEADLINE}</span>
          </motion.h2>

          <motion.p
            {...reveal(0.08)}
            style={{
              marginTop: "1.5rem",
              fontSize: "1rem",
              lineHeight: 1.8,
              fontWeight: 300,
              color: "var(--text-body)",
              maxWidth: "46ch",
            }}
          >
            We publish what we can prove, and we label everything else with
            exactly where it stands.
          </motion.p>

          <div className="mt-16 grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-3">
            {MARKETS.map((m, i) => {
              const Icon = MARKET_ICONS[i];
              return (
                <motion.div
                  key={m.name}
                  {...reveal(0.04 + (i % 3) * 0.05)}
                  style={{
                    border: "1px solid var(--hairline)",
                    padding: "1.75rem",
                    backgroundColor:
                      m.state === "active"
                        ? "var(--panel-accent)"
                        : "transparent",
                  }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <Icon
                      aria-hidden
                      style={{
                        width: 20,
                        height: 20,
                        color:
                          m.state === "active"
                            ? "var(--gold)"
                            : "var(--text-muted)",
                      }}
                    />
                    {m.state === "active" ? (
                      <Badge state="active" />
                    ) : (
                      // R&D and evaluation both read as "not selling this
                      // yet", so neither takes the solid badge — but R&D is
                      // work in progress rather than an open question, and
                      // the outline says which.
                      <span
                        style={{
                          ...eyebrow,
                          fontSize: "var(--text-micro)",
                          whiteSpace: "nowrap",
                          color: "var(--text-muted)",
                          padding:
                            m.state === "evaluation" ? 0 : "0.3rem 0.55rem",
                          borderRadius: "2px",
                          border:
                            m.state === "evaluation"
                              ? "none"
                              : "1px solid var(--hairline)",
                        }}
                      >
                        {MARKET_LABEL[m.state]}
                      </span>
                    )}
                  </div>

                  <h3
                    style={{
                      marginTop: "2.5rem",
                      fontFamily: "var(--font-display)",
                      fontSize: "1.125rem",
                      fontWeight: 700,
                      color: "var(--text-strong)",
                    }}
                  >
                    {m.name}
                  </h3>
                  <p
                    style={{
                      marginTop: "0.6rem",
                      fontSize: "0.8125rem",
                      lineHeight: 1.7,
                      fontWeight: 300,
                      color: "var(--text-muted)",
                    }}
                  >
                    {m.note}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 05 Platform ────────────────────────────────────────── */}
            {/* Cream. The lanes are the other thing a client is here for. */}
      <section
        className="sec px-6 py-[var(--sec-pad-leap)] sm:px-10"
        data-bg="cream"
        id="platform"
      >
        <div className="mx-auto w-full max-w-[1240px]">
          <Label section="platform" text="Platform" />

          <motion.h2
            {...reveal(0.05)}
            className="max-w-[16ch]"
            style={{
              ...display,
              fontSize: "clamp(2rem, 4.8vw, 3.75rem)",
              color: "var(--text-strong)",
            }}
          >
            {COUNT_WORD[VISIBLE_LANES.length] ?? VISIBLE_LANES.length} lanes.{" "}
            <span style={{ color: "var(--ground-accent)" }}>One standard.</span>
          </motion.h2>

          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {VISIBLE_LANES.map((lane, i) => {
              const body = (
                <>
                  {/* The slot renders even when empty, so every heading in
                      the row starts on the same line. A lane without a
                      status otherwise pulls its title up and the grid
                      reads as four unrelated cards. */}
                  <p
                    aria-hidden={!lane.status}
                    style={{ ...eyebrow, fontSize: "var(--text-micro)", color: "var(--ground-accent-muted)" }}
                  >
                    {lane.status ?? " "}
                  </p>
                  <h3
                    style={{
                      marginTop: "1.75rem",
                      fontFamily: "var(--font-display)",
                      fontSize: "1.375rem",
                      fontWeight: 700,
                      lineHeight: 1.2,
                      color: "var(--text-strong)",
                    }}
                  >
                    {lane.name}
                  </h3>
                  <p
                    style={{
                      marginTop: "0.9rem",
                      fontSize: "0.875rem",
                      lineHeight: 1.75,
                      fontWeight: 300,
                      color: "var(--text-body)",
                    }}
                  >
                    {lane.description}
                  </p>
                  {lane.href && (
                    <span
                      className="nm-lane-cta mt-7 inline-flex items-center gap-2"
                      style={{
                        fontSize: "12px",
                        fontWeight: 700,
                        color: "var(--ground-accent)",
                      }}
                    >
                      {lane.cta ?? "Open " + lane.name}
                      <ArrowRight aria-hidden style={{ width: 14, height: 14 }} />
                    </span>
                  )}
                </>
              );

              const card = (
                <div
                  className="flex h-full flex-col"
                  style={{
                    border: lane.primary
                      ? "1px solid var(--panel-accent-border)"
                      : "1px solid var(--hairline)",
                    backgroundColor: lane.primary
                      ? "var(--panel-accent)"
                      : "var(--panel)",
                    padding: "1.75rem",
                    borderRadius: "3px",
                  }}
                >
                  {body}
                </div>
              );

              return (
                <motion.div key={lane.name} {...reveal(0.05 + i * 0.05)}>
                  {lane.href ? (
                    <Link
                      href={lane.href}
                      className="nm-lane block h-full"
                      style={{ textDecoration: "none" }}
                    >
                      {card}
                    </Link>
                  ) : (
                    card
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 06 Ways in ───────────────────────────────────────── */}
      <section
        className="sec px-6 pb-56 pt-[var(--sec-pad-leap)] sm:px-10"
        data-bg="black"
        id="mission"
      >
        <div className="mx-auto w-full max-w-[1240px]">
          <Label section="ways-in" text="Ways in" />

          <motion.h2
            {...reveal(0.05)}
            style={{
              ...display,
              fontSize: "clamp(2rem, 4.8vw, 3.75rem)",
              color: "var(--text-strong)",
            }}
          >
            {COUNT_WORD[WAYS_IN.length] ?? WAYS_IN.length} ways{" "}
            <span style={{ color: "var(--ground-accent)" }}>in.</span>
          </motion.h2>

          <div className="mt-16 grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
            {WAYS_IN.map((w, i) => (
              <motion.div key={w.title} {...reveal(0.06 + i * 0.06)}>
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "1.375rem",
                    fontWeight: 700,
                    color: "var(--text-strong)",
                  }}
                >
                  {w.title}
                </h3>
                <p
                  style={{
                    marginTop: "0.6rem",
                    fontSize: "0.8125rem",
                    fontWeight: 300,
                    color: "var(--ground-accent-muted)",
                  }}
                >
                  {w.text}
                </p>

                <ul
                  className="mt-8 border-t"
                  style={{ borderColor: "var(--hairline)" }}
                >
                  {w.points.map((p) => (
                    <li
                      key={p}
                      style={{
                        padding: "1rem 0",
                        borderBottom: "1px solid var(--hairline)",
                        fontSize: "0.875rem",
                        lineHeight: 1.7,
                        fontWeight: 300,
                        color: "var(--text-body)",
                      }}
                    >
                      {p}
                    </li>
                  ))}
                </ul>

                {/* A mailto is not an in-app route, so it gets a plain
                    anchor rather than next/link. */}
                {w.cta.href.startsWith("/") ? (
                  <Link
                    href={w.cta.href}
                    className="nm-link mt-8 inline-flex items-center gap-2"
                    style={{
                      fontSize: "12px",
                      fontWeight: 700,
                      color: "var(--ground-accent)",
                    }}
                  >
                    {w.cta.label}
                    <ArrowRight aria-hidden style={{ width: 14, height: 14 }} />
                  </Link>
                ) : (
                  <a
                    href={w.cta.href}
                    className="nm-link mt-8 inline-flex items-center gap-2"
                    style={{
                      fontSize: "12px",
                      fontWeight: 700,
                      color: "var(--ground-accent)",
                    }}
                  >
                    {w.cta.label}
                    <ArrowRight aria-hidden style={{ width: 14, height: 14 }} />
                  </a>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Closing band ───────────────────────────────────────────
          Opaque and hard-edged on purpose: it is NOT a .sec, so the world
          neither paints it nor has to resolve a gold→black transition in
          the 157px of footer below it. Carries no phone or address —
          those publish only once the founder confirms them. */}
      <section
        className="relative px-6 py-28 sm:px-10"
        style={{ backgroundColor: "var(--nm-gold)", zIndex: 2 }}
      >
        <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <motion.h2
            {...reveal()}
            className="max-w-[12ch]"
            style={{
              ...display,
              fontSize: "clamp(2rem, 5vw, 3.75rem)",
              color: "#1a1405",
            }}
          >
            Request a briefing.
          </motion.h2>

          <motion.div {...reveal(0.1)}>
            <p
              style={{
                fontSize: "1rem",
                lineHeight: 1.75,
                fontWeight: 300,
                color: "rgba(26,20,5,0.76)",
                maxWidth: "38ch",
                marginBottom: "1.75rem",
              }}
            >
              Tell us what you need. We will come back with what we can
              supply and what we can document.
            </p>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link
                href="/bge"
                className="inline-flex items-center gap-2"
                style={{
                  ...eyebrow,
                  backgroundColor: "#1a1405",
                  color: "var(--nm-gold)",
                  padding: "0.9rem 1.5rem",
                  borderRadius: "2px",
                  textDecoration: "none",
                }}
              >
                Start here
                <ArrowRight aria-hidden style={{ width: 14, height: 14 }} />
              </Link>

              {/* Real contact details, so the band is an answer and not
                  just another form. Both confirmed for publication. */}
              <div className="flex flex-col gap-1">
                <a
                  href={CONTACT.phoneHref}
                  style={{
                    fontSize: "0.9375rem",
                    fontWeight: 600,
                    color: "#1a1405",
                    textDecoration: "none",
                  }}
                >
                  {CONTACT.phone}
                </a>
                <a
                  href={`mailto:${CONTACT.email}`}
                  style={{
                    fontSize: "0.8125rem",
                    fontWeight: 300,
                    color: "rgba(26,20,5,0.8)",
                  }}
                >
                  {CONTACT.email}
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}

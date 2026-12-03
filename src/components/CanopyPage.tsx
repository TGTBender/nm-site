"use client";

import { motion } from "framer-motion";

import {
  CANOPY_CLASSROOMS,
  CANOPY_DRYAD,
  CANOPY_GARDEN_BODY,
  CANOPY_GARDEN_HEADLINE,
  CANOPY_HEADLINE,
  CANOPY_HERO_ART,
  CANOPY_LATER,
  CANOPY_PLOT_ART,
  CANOPY_PREVIEW_NOTE,
  CANOPY_STAGES_ART,
  CANOPY_STATUS,
  CANOPY_STEPS,
  CANOPY_SUBLINE,
  CANOPY_V1,
  CANOPY_WINDOW,
  type Feature,
  type Teaser,
} from "@/content/canopy";
import {
  CANOPY_SHOWS_BATCH_LOOKUP,
  CANOPY_SHOWS_DRYAD,
  CANOPY_SHOWS_LATER_FEATURES,
  CANOPY_SHOWS_SCHOOLS_LINE,
  PREVIEW_ART_READY,
  V1_HAS_CAMERA,
} from "@/content/canopy-decisions";
import {
  CanopyCard,
  CanopyPreview,
  CanopyScreen,
  CanopyStatTile,
} from "@/components/CanopyUI";
import { CONTACT } from "@/content/home";
import { EASE, reveal } from "@/lib/motion";

/* Eyebrows run small, so they take the muted gold rather than the brand
   gold: at this size the brand value measured 4.7:1 on the deep ground,
   which clears the AA floor and still squints on a phone. */
const eyebrow = {
  fontSize: "var(--text-micro)",
  letterSpacing: "0.2em",
  textTransform: "uppercase" as const,
  fontWeight: 600,
};

/**
 * Sample batch, for showing the interface.
 *
 * Only reachable while CANOPY_SHOWS_BATCH_LOOKUP is true. These are the
 * app's own development figures, not a certified result, and the caption
 * saying so sits inside the frame so it travels with any screenshot.
 */
const SAMPLE_BATCH = {
  id: "NM-BC-20260612-A",
  physical: [
    { label: "pH", value: "8.4" },
    { label: "EC", value: "0.17 dS/m" },
    { label: "Organic carbon", value: "61%" },
    { label: "H/C ratio", value: "0.50" },
  ],
};

function SectionHeading({
  label,
  headline,
  body,
  wide = false,
}: {
  label: string;
  headline: string;
  body?: string;
  wide?: boolean;
}) {
  return (
    <>
      <motion.p
        {...reveal()}
        style={{ ...eyebrow, color: "var(--gold-muted)", marginBottom: "1.5rem" }}
      >
        {label}
      </motion.p>
      <motion.h2
        {...reveal(0.05)}
        style={{
          fontFamily: "var(--font-display)",
          fontSize: wide
            ? "clamp(2rem, 4.6vw, 3.5rem)"
            : "clamp(1.75rem, 3.4vw, 2.5rem)",
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.025em",
          color: "var(--creme)",
          marginBottom: body ? "1.25rem" : 0,
          maxWidth: "20ch",
        }}
      >
        {headline}
      </motion.h2>
      {body && (
        <motion.p
          {...reveal(0.1)}
          style={{
            fontSize: "15px",
            lineHeight: 1.75,
            fontWeight: 300,
            color: "var(--on-dark-muted)",
            maxWidth: "48ch",
          }}
        >
          {body}
        </motion.p>
      )}
    </>
  );
}

/**
 * The line that keeps every screen on this page honest.
 *
 * Rendered under the art rather than once at the foot of the page, because
 * a disclaimer three sections away from the thing it qualifies is a
 * disclaimer nobody reads.
 */
function PreviewNote() {
  return (
    <p
      style={{
        marginTop: "0.9rem",
        fontSize: "12px",
        lineHeight: 1.7,
        fontWeight: 300,
        color: "var(--on-dark-muted)",
        maxWidth: "44ch",
      }}
    >
      {CANOPY_PREVIEW_NOTE}
    </p>
  );
}

function FeatureList({ features }: { features: Feature[] }) {
  return (
    <div style={{ borderTop: "1px solid var(--hairline)" }}>
      {features.map((f, i) => (
        <motion.div
          key={f.name}
          {...reveal(i * 0.05)}
          className="py-6"
          style={{ borderBottom: "1px solid var(--hairline)" }}
        >
          <h3
            style={{
              fontSize: "15px",
              fontWeight: 600,
              color: "var(--creme)",
              marginBottom: "0.4rem",
            }}
          >
            {f.name}
          </h3>
          <p
            style={{
              fontSize: "14px",
              lineHeight: 1.75,
              fontWeight: 300,
              color: "var(--on-dark-muted)",
              maxWidth: "46ch",
            }}
          >
            {f.description}
          </p>
        </motion.div>
      ))}
    </div>
  );
}

function TeaserCard({ teaser, delay }: { teaser: Teaser; delay: number }) {
  return (
    <motion.div
      {...reveal(delay)}
      className="rounded-xl p-7"
      style={{
        border: "1px solid var(--hairline)",
        backgroundColor: "rgba(255,255,255,0.02)",
      }}
    >
      {teaser.art && (
        <CanopyPreview
          art={teaser.art}
          ready={PREVIEW_ART_READY}
          ratio="wide"
          className="mb-6"
        />
      )}
      <h3
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "1.25rem",
          fontWeight: 700,
          letterSpacing: "-0.015em",
          color: "var(--creme)",
          marginBottom: "0.6rem",
        }}
      >
        {teaser.name}
      </h3>
      <p
        style={{
          fontSize: "14px",
          lineHeight: 1.75,
          fontWeight: 300,
          color: "var(--on-dark-muted)",
          maxWidth: "40ch",
        }}
      >
        {teaser.description}
      </p>
    </motion.div>
  );
}

const ctaStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: "0.6rem",
  padding: "0.9rem 1.6rem",
  borderRadius: "9999px",
  border: "1px solid var(--gold-muted)",
  color: "var(--gold)",
  fontSize: "14px",
  fontWeight: 600,
  letterSpacing: "0.02em",
  textDecoration: "none",
} as const;

export function CanopyPage() {
  /* The dryad is held by flag as well as by art: a character is the kind
     of thing its maker reveals on their own timing. */
  const teasers: Teaser[] = [
    ...(CANOPY_SHOWS_DRYAD ? [CANOPY_DRYAD] : []),
    CANOPY_CLASSROOMS,
  ];

  return (
    <>
      {/* ── 1 · Hero ───────────────────────────────────────────────
          A SCREEN, WHERE THERE WAS AN INVITATION.

          This hero used to be the printed invitation card — deep emerald,
          gold foil frame, "You are invited to keep the record of everything
          you grow." It was the best-looking thing on the page and it is
          gone on purpose: the brief turns this page from a status notice
          into a preview of the app, and a preview leads with the app. The
          .nm-invitation rules in globals.css have no other caller now.

          No camera in the headline. V1_HAS_CAMERA is unanswered, so the
          hero leads on what the v1 plan is unambiguous about. */}
      <section
        className="sec flex min-h-[86vh] items-center px-6 pb-44 pt-40 sm:px-10"
        data-bg="black"
      >
        <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 items-center gap-16 md:grid-cols-12 md:gap-14">
          <div className="md:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE }}
              className="mb-7 flex flex-wrap items-center gap-3"
            >
              {/* The status label the brief replaces "In build" with. A
                  bordered pill rather than plain type: it is a statement
                  about the whole page and has to survive being skimmed. */}
              <span
                style={{
                  ...eyebrow,
                  color: "var(--gold)",
                  border: "1px solid var(--gold-muted)",
                  borderRadius: "2px",
                  padding: "0.35rem 0.6rem",
                }}
              >
                {CANOPY_STATUS}
              </span>
              <span style={{ ...eyebrow, color: "var(--gold-muted)" }}>
                {CANOPY_WINDOW}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, ease: EASE, delay: 0.08 }}
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(2.5rem, 5.6vw, 4.25rem)",
                fontWeight: 700,
                lineHeight: 1.03,
                letterSpacing: "-0.025em",
                color: "var(--creme)",
                maxWidth: "20ch",
              }}
            >
              {CANOPY_HEADLINE}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
              style={{
                marginTop: "1.75rem",
                fontSize: "1.0625rem",
                lineHeight: 1.75,
                fontWeight: 300,
                color: "var(--on-dark)",
                maxWidth: "44ch",
              }}
            >
              {CANOPY_SUBLINE}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.32 }}
              style={{ marginTop: "2.5rem" }}
            >
              <a href="/products#waitlist" className="nm-cta" style={ctaStyle}>
                Join the early list
                <span aria-hidden="true">→</span>
              </a>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: EASE, delay: 0.15 }}
            className="md:col-span-5"
          >
            <div className="mx-auto w-full max-w-[20rem]">
              <CanopyPreview art={CANOPY_HERO_ART} ready={PREVIEW_ART_READY} />
              <PreviewNote />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── 2 · How it works ───────────────────────────────────────
          HELD. Step one is a camera, and the v1 scope table puts the
          user-facing photo path in v2 while describing the generator as an
          internal tool in v1. The brief makes this the page's second
          section; until the founder says whether v1 ships a camera, it
          renders nothing rather than promising one.

          See canopy-decisions.ts · V1_HAS_CAMERA for the two cells this
          turns on. If the answer is no, this needs rewriting rather than
          unhiding — picking a plant from a library is a different story. */}
      {V1_HAS_CAMERA && (
        <section className="sec px-6 py-56 sm:px-10" data-bg="deep">
          <div className="mx-auto max-w-[1240px]">
            <div className="mb-16 max-w-[46ch]">
              <SectionHeading
                label="How it works"
                headline="Three steps, start to planted."
              />
            </div>

            <div className="grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-10">
              {CANOPY_STEPS.map((step, i) => (
                <motion.div key={step.n} {...reveal(i * 0.08)}>
                  <CanopyPreview art={step.art} ready={PREVIEW_ART_READY} />
                  <p
                    style={{
                      ...eyebrow,
                      color: "var(--gold-muted)",
                      marginTop: "1.5rem",
                      marginBottom: "0.6rem",
                    }}
                  >
                    {step.n}
                  </p>
                  <h3
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: "1.25rem",
                      fontWeight: 700,
                      letterSpacing: "-0.015em",
                      color: "var(--creme)",
                      marginBottom: "0.6rem",
                    }}
                  >
                    {step.name}
                  </h3>
                  <p
                    style={{
                      fontSize: "14px",
                      lineHeight: 1.75,
                      fontWeight: 300,
                      color: "var(--on-dark-muted)",
                      maxWidth: "34ch",
                    }}
                  >
                    {step.description}
                  </p>
                </motion.div>
              ))}
            </div>

            <div className="mt-12">
              <PreviewNote />
            </div>
          </div>
        </section>
      )}

      {/* ── 3 · The hand-drawn garden ──────────────────────────────
          The brag section, and the brief says give it the most room, so it
          gets the page's only full-width art pairing and its largest
          heading. It is also the one claim here no competitor can copy in a
          sprint, which is the business reason for the same decision. */}
      <section className="sec px-6 py-56 sm:px-10" data-bg="green">
        <div className="mx-auto max-w-[1240px]">
          <div className="mb-16 max-w-[52ch]">
            <SectionHeading
              label="Drawn, not photographed"
              headline={CANOPY_GARDEN_HEADLINE}
              body={CANOPY_GARDEN_BODY}
              wide
            />
          </div>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Stages first and wider: the three-stage run IS the claim,
                and the plot grid is where it ends up. */}
            <motion.div {...reveal(0.1)} className="lg:col-span-7">
              <CanopyPreview
                art={CANOPY_STAGES_ART}
                ready={PREVIEW_ART_READY}
                ratio="wide"
              />
              <p
                style={{
                  marginTop: "1rem",
                  fontSize: "13px",
                  lineHeight: 1.7,
                  fontWeight: 300,
                  color: "var(--on-dark-muted)",
                }}
              >
                Seedling, growing, mature — the same plant, three ways.
              </p>
            </motion.div>

            <motion.div {...reveal(0.18)} className="lg:col-span-5">
              <CanopyPreview
                art={CANOPY_PLOT_ART}
                ready={PREVIEW_ART_READY}
                ratio="wide"
              />
              <p
                style={{
                  marginTop: "1rem",
                  fontSize: "13px",
                  lineHeight: 1.7,
                  fontWeight: 300,
                  color: "var(--on-dark-muted)",
                }}
              >
                Your plot, with everything placed where you put it.
              </p>
            </motion.div>
          </div>

          <div className="mt-10">
            <PreviewNote />
          </div>
        </div>
      </section>

      {/* ── 4 · Garden book and care reminders ─────────────────────
          NOTHING ABOUT WORKING OFFLINE. The brief allows that line only if
          offline ships in v1, and the v1 scope table does not say. Left out
          rather than hedged.

          The feature list is v1 only. Nutrient guides and Community used to
          sit in it as present-tense features and are on neither v1 nor v2
          in the plan; they are held in CANOPY_LATER behind
          CANOPY_SHOWS_LATER_FEATURES. */}
      <section className="sec px-6 py-56 sm:px-10" data-bg="deep">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-14 md:grid-cols-2">
          <div>
            <SectionHeading
              label="At home"
              headline="Write the season down while it happens."
              body="A good season is only worth having if you can repeat it. Canopy keeps the book and nudges you on the watering, so next year starts from a record instead of a memory."
            />
          </div>

          <div>
            <FeatureList features={CANOPY_V1} />

            {CANOPY_SHOWS_LATER_FEATURES && (
              <motion.div {...reveal(0.2)} style={{ marginTop: "2.5rem" }}>
                <p
                  style={{
                    ...eyebrow,
                    color: "var(--gold-muted)",
                    marginBottom: "1rem",
                  }}
                >
                  Coming later
                </p>
                <FeatureList features={CANOPY_LATER} />
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* ── 5 · Coming next ────────────────────────────────────────
          NO SEASON ON EITHER CARD. The brief permits "summer 2027" only
          with the founder's approval, and "coming next" costs nothing to
          hold. Nothing here claims anything about student data or school
          compliance — counsel has not reviewed teacher mode. */}
      <section className="sec px-6 py-56 sm:px-10" data-bg="green">
        <div className="mx-auto max-w-[1240px]">
          <div className="mb-14 max-w-[46ch]">
            <SectionHeading
              label="Coming next"
              headline="After v1."
            />
          </div>

          {/* The grid follows the cards rather than the cards filling the
              grid. With the dryad held there is exactly one teaser, and a
              lone card in a two-column grid does not read as one card — it
              reads as a card that failed to load. */}
          <div
            className={
              teasers.length > 1
                ? "grid grid-cols-1 gap-8 md:grid-cols-2"
                : "grid max-w-[34rem] grid-cols-1 gap-8"
            }
          >
            {teasers.map((teaser, i) => (
              <TeaserCard key={teaser.name} teaser={teaser} delay={0.1 + i * 0.06} />
            ))}
          </div>
        </div>
      </section>

      {/* ── 6 · Made by Nature's Mastermind ────────────────────────
          One band tying the app to the material, because the app is the
          reason to trust the bag and the bag is the reason the app exists.
          The pallet line points at /bge rather than the client portal: the
          portal is a sign-in, and the marketing answer to "I buy by the
          pallet" is the lane, not a login box. */}
      <section className="sec px-6 py-48 sm:px-10" data-bg="deep">
        <div className="mx-auto max-w-[1240px]">
          <div className="max-w-[52ch]">
            <SectionHeading
              label="Made by Nature's Mastermind"
              headline="The app and the material, from the same people."
              body="Canopy is built by the company that makes the biochar. The Viridian is the box it was designed around; The BGE is the same material by the pallet."
            />
          </div>

          <motion.div
            {...reveal(0.12)}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <a href="/products" className="nm-cta" style={ctaStyle}>
              The Viridian
              <span aria-hidden="true">→</span>
            </a>
            <a href="/bge" className="nm-cta" style={ctaStyle}>
              The BGE, by the pallet
              <span aria-hidden="true">→</span>
            </a>
          </motion.div>

          {/* The batch lookup's demoted form — the brief's own fallback
              when it is not on the v1 list. One sentence, no sample panel,
              no implied capability. Turn CANOPY_SHOWS_BATCH_LOOKUP on and
              the full lab-panel screen comes back below instead. */}
          {!CANOPY_SHOWS_BATCH_LOOKUP && (
            <motion.p
              {...reveal(0.18)}
              style={{
                marginTop: "3rem",
                paddingTop: "2rem",
                borderTop: "1px solid var(--hairline)",
                fontSize: "14px",
                lineHeight: 1.8,
                fontWeight: 300,
                color: "var(--on-dark-muted)",
                maxWidth: "52ch",
              }}
            >
              Reading the laboratory panel for the batch in your bag is
              coming later. Today those panels live with the material, not
              in the garden app.
            </motion.p>
          )}

          {CANOPY_SHOWS_BATCH_LOOKUP && (
            <motion.div {...reveal(0.18)} className="mt-16">
              <CanopyScreen>
                <p
                  style={{
                    fontSize: "12px",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    // Inside the app panel, so the ground here is Canopy's
                    // near-white surface, not the section's. The brand gold
                    // is tuned for dark and measures 2.6:1 on it.
                    color: "var(--gold-on-light)",
                    marginBottom: "0.35rem",
                  }}
                >
                  Traceability
                </p>
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "clamp(1.5rem, 3vw, 2.25rem)",
                    fontWeight: 700,
                    letterSpacing: "-0.02em",
                    color: "var(--canopy-ink)",
                    marginBottom: "1.5rem",
                  }}
                >
                  Batch lookup
                </h3>

                <CanopyCard title={`Batch ${SAMPLE_BATCH.id}`}>
                  <h5
                    className="mb-3"
                    style={{
                      fontSize: "12px",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      color: "var(--canopy-ink)",
                    }}
                  >
                    Physical &amp; stability
                  </h5>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {SAMPLE_BATCH.physical.map((s) => (
                      <CanopyStatTile key={s.label} {...s} />
                    ))}
                  </div>
                </CanopyCard>

                {/* Inside the frame on purpose, so it survives a
                    screenshot. */}
                <p
                  style={{
                    marginTop: "1rem",
                    fontSize: "11.5px",
                    lineHeight: 1.6,
                    color: "var(--canopy-muted)",
                  }}
                >
                  Interface preview. Sample values within the range of
                  producer-supplied laboratory data; not a result for a real
                  batch.
                </p>
              </CanopyScreen>
            </motion.div>
          )}
        </div>
      </section>

      {/* ── 7 · Early access ───────────────────────────────────────
          The run ends on black because the footer is black — a different
          ground here would put a color transition inside 157px of footer
          and bleed it through the underglow.

          One list, not two. Every Viridian box connects to Canopy, so the
          waitlist for the box is the list for the app; building a second
          list for a product still in build would split an audience nobody
          has yet. */}
      <section className="sec px-6 py-48 sm:px-10" data-bg="black">
        <div className="mx-auto max-w-[1240px]">
          <div className="max-w-[46ch]">
            <SectionHeading
              label="Early access"
              headline="Be there when it opens."
            />
          </div>

          <motion.div {...reveal(0.1)} style={{ marginTop: "2.5rem" }}>
            <a href="/products#waitlist" className="nm-cta" style={ctaStyle}>
              Join the Viridian waitlist
              <span aria-hidden="true">→</span>
            </a>
            <p
              style={{
                marginTop: "0.9rem",
                fontSize: "13px",
                lineHeight: 1.7,
                fontWeight: 300,
                color: "var(--on-dark-muted)",
                maxWidth: "44ch",
              }}
            >
              Every Viridian box connects to Canopy, so the list for one is
              the list for the other.
            </p>
          </motion.div>

          {/* HELD. "Request a briefing" makes no claim about student data
              or school compliance, so it clears the counsel rule — but it
              opens a conversation someone has to be ready to have, so it
              waits on the founder. canopy-decisions.ts ·
              CANOPY_SHOWS_SCHOOLS_LINE. */}
          {CANOPY_SHOWS_SCHOOLS_LINE && (
            <motion.p
              {...reveal(0.16)}
              style={{
                marginTop: "3rem",
                paddingTop: "2rem",
                borderTop: "1px solid var(--hairline)",
                fontSize: "14px",
                lineHeight: 1.8,
                fontWeight: 300,
                color: "var(--on-dark-muted)",
                maxWidth: "52ch",
              }}
            >
              Schools and districts:{" "}
              {/* A mailto, not an on-page anchor. The landing page has no
                  contact section to point at, and the inquiry form on /bge
                  asks a wholesale buyer wholesale questions — a
                  superintendent filling it in would be answering about
                  pallet volumes. A real address beats a dead anchor; a
                  schools form is its own piece of work. */}
              <a
                href={`mailto:${CONTACT.email}?subject=Canopy%20for%20classrooms`}
                className="underline"
                style={{ color: "var(--gold-muted)", textUnderlineOffset: "4px" }}
              >
                request a briefing
              </a>{" "}
              on Canopy for classrooms.
            </motion.p>
          )}
        </div>
      </section>
    </>
  );
}

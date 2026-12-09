"use client";

import { motion } from "framer-motion";

import {
  CANOPY_CLOSING,
  CANOPY_CTA,
  CANOPY_HEADLINE,
  CANOPY_HERO_VIDEO,
  CANOPY_PREVIEW_NOTE,
  CANOPY_ROWS,
  CANOPY_SEEDS_BODY,
  CANOPY_STATUS,
  CANOPY_SUBLINE,
  CANOPY_WINDOW,
  type Row,
} from "@/content/canopy";
import {
  CANOPY_HERO_VIDEO_READY,
  CANOPY_SEEDS_IN_V1,
  PREVIEW_ART_READY,
} from "@/content/canopy-decisions";
import {
  CanopyHeroVideo,
  CanopyPreview,
  ROW_FRAME,
} from "@/components/CanopyUI";
import { useReveal } from "@/lib/motion";

/**
 * Canopy — a scrolling preview of the app.
 *
 * REBUILT 2026-12-04 to the founder's brief: a tall dryad hero, then one
 * feature per row alternating down the page, then a closing band. What it
 * replaced was a stack of themed sections on dark grounds.
 *
 * THE HERO IS DARK; THE REST OF THE PAGE IS CREAM. Founder, 2026-12-04:
 * "the whole page doesn't need to be the dark background, just the
 * section she's in." The dryad needs the dark — her crown and blooms are
 * warm light values that disappear against parchment — and the app
 * screens below her do not.
 *
 * Three things follow:
 *
 *   - There are THREE sections, not eight. The world engine builds a
 *     gradient run and a glow element per boundary, so every extra
 *     section costs. The rows are rows, not sections.
 *   - ONE ground change, at the hero's foot, and lib/world.ts charges
 *     560px of blend for a dark-to-cream edge. Hence 340px on the hero's
 *     bottom and the rows' top — and again at the closing band, which
 *     meets the black footer. Clearance is always the padding minus 280,
 *     and it does not vary with the copy: the content height cancels.
 *   - The hero's clip is keyed to pure black and screened, so the
 *     contour field runs straight through where its background was. See
 *     CanopyUI · VIDEO_GROUND — it is the whole reason the hero does not
 *     read as a video in a box.
 *
 * WHAT IS NOT HERE YET. The hero video does not exist and five of the six
 * row stills do not exist. Both render held states that print what belongs
 * in them at the right size, so the page is reviewable now and the art
 * drops in later against one flag each. canopy-decisions.ts says which.
 */

const eyebrow = {
  fontSize: "var(--text-micro)",
  letterSpacing: "0.2em",
  textTransform: "uppercase" as const,
  fontWeight: 600,
};

/** The status pill, used in the hero and again in the closing band — the
 *  brief asks for the Preview label in both, and a visitor who lands
 *  mid-page should not have to scroll up to learn this is unreleased. */
function PreviewPill() {
  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <span
        style={{
          ...eyebrow,
          color: "var(--cv-ink)",
          border: "1px solid var(--cv-rule)",
          borderRadius: "3px",
          padding: "0.35rem 0.6rem",
        }}
      >
        {CANOPY_STATUS}
      </span>
      <span style={{ ...eyebrow, color: "var(--cv-muted)" }}>
        {CANOPY_WINDOW}
      </span>
    </span>
  );
}

/**
 * The harvest-gold button.
 *
 * GOLD IS A FILL HERE AND NEVER TYPE. #D9A441 measures 2.0:1 against the
 * cream ground — nowhere near readable as text — but carrying deep forest
 * #1F3D2B on top of it measures 5.3:1, which clears AA. That is the whole
 * reason the brief's "harvest-gold button" is a solid gold block with
 * green lettering rather than a gold-lettered link.
 */
function GoldButton({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      className="nm-cta inline-flex items-center gap-2 rounded-full"
      style={{
        backgroundColor: "var(--cv-harvest)",
        color: "var(--cv-forest)",
        padding: "0.85rem 1.6rem",
        fontSize: "14px",
        fontWeight: 600,
        letterSpacing: "0.01em",
      }}
    >
      {label}
      <span aria-hidden="true">→</span>
    </a>
  );
}

/** A small falling leaf, inviting the scroll. Drawn rather than an arrow:
 *  the page is a hand-painted garden and an arrow is a dialog box. */
function ScrollCue() {
  return (
    <span
      aria-hidden="true"
      className="cv-cue inline-block"
      style={{ color: "var(--cv-moss)" }}
    >
      <svg width="20" height="26" viewBox="0 0 20 26" fill="none">
        <path
          d="M10 2c5 4 8 8 8 12a8 8 0 0 1-16 0c0-4 3-8 8-12Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="none"
        />
        <path d="M10 6v14" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    </span>
  );
}

/**
 * One feature row.
 *
 * STACKING ORDER IS DOM ORDER. The art is always first in the markup, so
 * a phone gets image-then-text with no CSS doing anything — which is what
 * the brief asks for, and it is also the order that survives a stylesheet
 * failing to load. The alternation is purely `col-start` at md and up:
 * `side: "right"` puts the art in columns 7–12 and the copy in 1–5.
 */
function FeatureRow({ row, index }: { row: Row; index: number }) {
  const reveal = useReveal();
  const shape = ROW_FRAME[row.frame];
  const artRight = row.side === "right";

  /* Seeds are the one row whose copy moves with a flag rather than with
     the art. See content/canopy.ts on why the currency is not named while
     the plan has not placed it. */
  const body =
    row.key === "watering" && CANOPY_SEEDS_IN_V1 ? CANOPY_SEEDS_BODY : row.body;
  const chip = row.comingNext && !(row.key === "watering" && CANOPY_SEEDS_IN_V1);

  return (
    <motion.div
      {...reveal(0)}
      className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-16"
    >
      <div
        className={
          artRight
            ? "md:col-span-6 md:col-start-7"
            : "md:col-span-6 md:col-start-1"
        }
      >
        <CanopyPreview
          art={row.art}
          ready={PREVIEW_ART_READY}
          ratio={shape.ratio}
          /* The strip and the figure drop the frame; only the four app
             screens get the bordered, lifted rectangle that reads as a
             phone. The figure additionally feathers, because she is cut
             against alpha and an abrupt edge on a cut-out looks like a
             failed load. */
          className={`${shape.width} ${shape.feather ? "cv-feather" : ""}`}
        />
      </div>

      <div
        className={
          artRight
            ? "md:col-span-5 md:col-start-1 md:row-start-1"
            : "md:col-span-5 md:col-start-8"
        }
      >
        {chip && (
          <p style={{ ...eyebrow, color: "var(--cv-terracotta)", marginBottom: "0.8rem" }}>
            Coming next
          </p>
        )}
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(1.7rem, 3.4vw, 2.5rem)",
            lineHeight: 1.12,
            fontWeight: 500,
            color: "var(--cv-ink)",
            letterSpacing: "-0.01em",
          }}
        >
          {row.heading}
        </h2>
        <p
          style={{
            marginTop: "1rem",
            fontSize: "16px",
            lineHeight: 1.75,
            fontWeight: 300,
            color: "var(--cv-body)",
            maxWidth: "42ch",
          }}
        >
          {body}
        </p>
        {/* The preview note rides on the first row only. It belongs near
            the first app screen a visitor sees; repeating it six times
            would turn a disclosure into wallpaper. */}
        {index === 0 && (
          <p
            style={{
              marginTop: "1.4rem",
              fontSize: "13px",
              lineHeight: 1.7,
              fontWeight: 300,
              color: "var(--cv-muted)",
              maxWidth: "40ch",
            }}
          >
            {CANOPY_PREVIEW_NOTE}
          </p>
        )}
      </div>
    </motion.div>
  );
}

export function CanopyPage() {
  const reveal = useReveal();

  return (
    <>
      {/* ── 1 · Hero ─────────────────────────────────────────────
          BLACK, not cream, by the founder 2026-12-04: "put it on the dark
          background instead of cream so that all of the elements pop."
          They do. Her crown is a warm light gold that sits within a few
          points of the cream ground and vanishes into it; on #0B0D0C it
          is the brightest thing on the page, and the magenta blooms come
          up with it.

          THE REST OF THE PAGE IS STILL CREAM, which is what the rebuild
          brief asked for, so this boundary is the page's one ground
          change — and lib/world.ts charges 560px of blend for a
          dark-to-cream edge. Hence the foot below and the matching head
          on the rows. The 680px that buys is not dead space: the ground
          is visibly turning over the whole of it, which is the effect the
          background study exists to produce. Flipping the rest of the
          page to dark is two data-bg attributes if that is wanted.

          `100svh`, not `100vh`: on iOS `vh` is the viewport with the
          browser chrome retracted, so a full-height hero measured in vh
          hides its own scroll cue behind the address bar on first paint —
          which is the one moment the cue exists for. */}
      <section
        className="sec relative px-6 pt-28 sm:px-10"
        style={{ paddingBottom: "340px" }}
        data-bg="black"
        data-canopy=""
      >
        {/* The content centres in the FIRST VIEWPORT, not in the section.
            The section is tall because of the transition foot below it;
            centring in that would push the headline off the fold. */}
        <div
          className="flex flex-col items-center justify-center"
          style={{ minHeight: "calc(100svh - 7rem)" }}
        >
        <CanopyHeroVideo
          video={CANOPY_HERO_VIDEO}
          ready={CANOPY_HERO_VIDEO_READY}
        />

        <motion.div
          {...reveal(0.1)}
          className="mx-auto mt-8 max-w-[640px] text-center"
        >
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(1.9rem, 4.6vw, 3rem)",
              lineHeight: 1.1,
              fontWeight: 500,
              color: "var(--cv-ink)",
              letterSpacing: "-0.015em",
            }}
          >
            {CANOPY_HEADLINE}
          </h1>
          <p
            style={{
              margin: "1.1rem auto 0",
              fontSize: "16px",
              lineHeight: 1.75,
              fontWeight: 300,
              color: "var(--cv-body)",
              maxWidth: "48ch",
            }}
          >
            {CANOPY_SUBLINE}
          </p>
          <div className="mt-7 flex flex-col items-center gap-5">
            <GoldButton href={CANOPY_CTA.href} label={CANOPY_CTA.label} />
            <PreviewPill />
          </div>
        </motion.div>
        </div>

        {/* Pinned to the fold, not to the foot of the section — the
            section runs 340px past the fold to clear the ground change,
            and a cue down there would be inviting a scroll the visitor
            has already made. */}
        <div
          className="absolute inset-x-0 flex justify-center"
          style={{ top: "calc(100svh - 3.5rem)" }}
        >
          <ScrollCue />
        </div>
      </section>

      {/* ── 2 · The rows ─────────────────────────────────────────
          Six features, one per row, alternating. ONE SECTION, not six:
          the world engine builds a gradient run and a glow element at
          every .sec boundary, and six cream-to-cream boundaries would be
          five invisible transitions' worth of work on every scroll.

          The vertical rhythm is the section's own, so it stays even
          whether a row is a tall phone or a wide strip.

          THE 340px HEAD is the other half of the hero's foot: the ground
          turns from black to cream across 560px centred on this section's
          top edge, and the first row has to begin clear of it. Same
          arithmetic as the closing band — clearance is the padding minus
          280, and it does not vary with the content. */}
      <section
        className="sec px-6 pb-32 sm:px-10"
        style={{ paddingTop: "340px" }}
        data-bg="cream"
        data-canopy=""
      >
        <div className="mx-auto flex max-w-[1180px] flex-col gap-32 sm:gap-40">
          {CANOPY_ROWS.map((row, i) => (
            <FeatureRow key={row.key} row={row} index={i} />
          ))}
        </div>
      </section>

      {/* ── 3 · Closing ──────────────────────────────────────────
          The bottom padding is not a style choice. The footer is black,
          this is cream, and lib/world.ts gives a cream-to-dark boundary a
          560px blend zone — half of which reaches up into this section.
          Anything inside it sits on a ground that is visibly moving under
          it while you read.

          THE CLEARANCE IS THE PADDING MINUS 280, EXACTLY, and it does not
          vary with the copy: the content ends at (top + padding-top + its
          own height) and the footer begins one padding-bottom after that,
          so the content height cancels out of the difference. 300px
          measured 20px of clearance — correct, but 20px. 340 gives 60,
          which is the amount that survives someone lengthening this
          line. */}
      <section
        className="sec px-6 pt-24 sm:px-10"
        style={{ paddingBottom: "340px" }}
        data-bg="cream"
        data-canopy=""
      >
        <motion.div
          {...reveal(0)}
          className="mx-auto max-w-[640px] text-center"
        >
          <p
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(1.4rem, 3vw, 2rem)",
              lineHeight: 1.25,
              fontWeight: 500,
              color: "var(--cv-ink)",
            }}
          >
            {CANOPY_CLOSING.line}
          </p>
          <div className="mt-8 flex flex-col items-center gap-5">
            <GoldButton
              href={CANOPY_CLOSING.cta.href}
              label={CANOPY_CLOSING.cta.label}
            />
            <p
              style={{
                fontSize: "13px",
                lineHeight: 1.7,
                fontWeight: 300,
                color: "var(--cv-muted)",
                maxWidth: "44ch",
              }}
            >
              {CANOPY_CLOSING.note}
            </p>
            <PreviewPill />
          </div>
        </motion.div>
      </section>
    </>
  );
}

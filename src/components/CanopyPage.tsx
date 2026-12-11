"use client";

import { motion } from "framer-motion";
import Image from "next/image";

import {
  CANOPY_APP_ICON,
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
 *     --world-leap of blend for a dark-to-cream edge. Hence the
 *     bottom and the rows' top — and again at the closing band, which
 *     meets the black footer. Clearance is the padding minus half the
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
/**
 * How much room a section leaves where the ground changes under it.
 *
 * NOT A NUMBER, and that is the point. lib/world.ts paints a blend of
 * --world-leap centred on the boundary, so half of it reaches into this
 * section and the content has to start past that: half the zone, plus
 * 60px so the first thing you read is not sitting on the last of the
 * gradient. Deriving it means the two can never disagree.
 *
 * It was 340px hard-coded against a 560px zone. It still resolves to
 * 340px on a desktop; on a phone the zone drops and this follows it down
 * to 240px, which over three boundaries is 300px of empty ground
 * returned on the screens that could least afford it.
 *
 * The arithmetic lives in globals.css now and every page on a boundary
 * uses it, so this is the property rather than a second copy of the
 * same calc.
 */
const ZONE_CLEARANCE = "var(--sec-pad-leap)";

function FeatureRow({ row, index }: { row: Row; index: number }) {
  const reveal = useReveal();
  const shape = ROW_FRAME[row.frame];
  const artRight = row.side === "right";

  /* A PHONE GETS A NARROWER COLUMN THAN A STRIP OR A FIGURE, because a
     phone does not fill the one it is given. The 9:16 still is capped at
     300px so it reads as a handset rather than a poster; in a half-width
     column that left 260px of cream beside every one of them. The strip
     and the dryad do fill their column, so they keep the even split. */
  const narrow = row.frame === "phone";
  const artCol = narrow
    ? artRight
      ? "md:col-span-4 md:col-start-9"
      : "md:col-span-4 md:col-start-1"
    : artRight
      ? "md:col-span-6 md:col-start-7"
      : "md:col-span-6 md:col-start-1";
  const textCol = narrow
    ? artRight
      ? "md:col-span-7 md:col-start-1 md:row-start-1"
      : "md:col-span-7 md:col-start-6"
    : artRight
      ? "md:col-span-5 md:col-start-1 md:row-start-1"
      : "md:col-span-5 md:col-start-8";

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
      <div className={artCol}>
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

      <div className={textCol}>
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

/**
 * Rows that share a band id, shown side by side.
 *
 * Each still keeps its own heading and body — this is a collage, not a
 * merge, and the three screens still read left to right as three steps.
 * What goes is the vertical: three stacked rows with a 160px gap between
 * them ran 1,919px for three pictures that are 531px tall.
 *
 * The stills stay capped at the same 300px they have alone. Letting them
 * grow to fill a third of 1180px would make each one 631px tall — taller
 * than the single-file version it is meant to shorten.
 */
function CollageBand({
  rows,
  showNote,
}: {
  rows: Row[];
  showNote: boolean;
}) {
  const reveal = useReveal();

  /* THE CELLS ALIGN ON THEIR FEET, NOT THEIR HEADS. A band can hold a
     9:16 handset next to a 21:9 strip, and those are 531px and 237px
     tall. Centred, the short one floats in the middle of a column of
     cream with nothing under it; sitting on the same line, the two read
     as objects on one surface and the slack moves above the strip where
     its caption can use it. */
  return (
    <motion.div {...reveal(0)}>
      {/* A CLASS, NOT AN INLINE gridTemplateColumns. The inline style wins
          over the class at every width, so a three-up stayed three across on
          a 375px phone and drew each handset 75px wide. The column count has
          to be able to stop applying below sm, and only a breakpoint class
          can do that. Both names are written out in full because Tailwind
          scans source text — a computed `sm:grid-cols-${n}` compiles to
          nothing at all. */}
      <div
        className={`grid grid-cols-1 items-end gap-12 sm:gap-10 ${
          rows.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"
        }`}
      >
        {rows.map((row, i) => {
          const body =
            row.key === "watering" && CANOPY_SEEDS_IN_V1
              ? CANOPY_SEEDS_BODY
              : row.body;

          /* A GENTLE ARC ACROSS A THREE-UP: the outer two drop, the
             middle stays. Three identical rectangles on one baseline
             read as a specimen sheet; an offset of half a gap is enough
             to read as arranged by hand, and it is a margin rather than
             a transform so the captions travel with their pictures and
             nothing overlaps anything it has to stay clear of. Only on
             the three-up — a two-up arc just looks like a mistake. */
          const arc =
            rows.length === 3 && i !== 1 ? "sm:mt-14" : "";

          return (
            <div key={row.key} className={`flex flex-col ${arc}`}>
              <CanopyPreview
                art={row.art}
                ready={PREVIEW_ART_READY}
                ratio={ROW_FRAME[row.frame].ratio}
                /* The handset keeps the cap it has when it stands
                   alone: letting a 9:16 grow to fill a third of 1180px
                   makes it 631px tall, taller than the single-file row
                   this band exists to shorten. The strip takes the whole
                   cell — it is 21:9 and wants the width.

                   THE CAP STARTS AT sm, not at every width. Below the
                   breakpoint the band is one column, so there is no
                   neighbour to keep a handset in scale with — and 300px
                   inside a 327px column just draws the art 9% smaller
                   than the phone it is being looked at on could show it.

                   NOT ROW_FRAME.width, which is written for a half-page
                   column: its phone entry omits w-full (fine beside a
                   paragraph, collapses the aspect box in a grid cell) and
                   its strip entry is the empty string, which would fall
                   through to the handset cap and squeeze a 21:9 strip
                   into 300px. */
                className={
                  row.frame === "phone"
                    ? "mx-auto w-full sm:max-w-[300px]"
                    : "w-full"
                }
              />
              {row.comingNext && (
                <p
                  style={{
                    ...eyebrow,
                    color: "var(--cv-terracotta)",
                    marginTop: "1.5rem",
                  }}
                >
                  Coming next
                </p>
              )}
              <h2
                style={{
                  fontFamily: "var(--font-display)",
                  /* Smaller than a solo row's heading: at a third of the
                     width, the full 2.5rem wraps to three lines and the
                     three captions stop lining up with each other. */
                  fontSize: "clamp(1.15rem, 1.7vw, 1.4rem)",
                  lineHeight: 1.2,
                  fontWeight: 500,
                  color: "var(--cv-ink)",
                  letterSpacing: "-0.01em",
                  marginTop: row.comingNext ? "0.6rem" : "1.5rem",
                }}
              >
                {row.heading}
              </h2>
              <p
                style={{
                  marginTop: "0.6rem",
                  fontSize: "15px",
                  lineHeight: 1.7,
                  fontWeight: 300,
                  color: "var(--cv-body)",
                }}
              >
                {body}
              </p>
            </div>
          );
        })}
      </div>
      {/* The preview note sits under the whole band rather than under one
          still of three, where it would read as a caveat about that one
          picture instead of about every screen on the page. */}
      {showNote && (
        <p
          style={{
            marginTop: "2rem",
            fontSize: "13px",
            lineHeight: 1.7,
            fontWeight: 300,
            color: "var(--cv-muted)",
            maxWidth: "48ch",
          }}
        >
          {CANOPY_PREVIEW_NOTE}
        </p>
      )}
    </motion.div>
  );
}

/**
 * CANOPY_ROWS, with consecutive same-band rows gathered into one entry.
 *
 * Consecutive only, and deliberately: a band is a position on the page,
 * not a tag. If the same id turned up again after an unbanded row,
 * reaching back for it would silently move a row past its neighbours and
 * break the order the copy is written in.
 */
function groupRows(rows: Row[]): Row[][] {
  const out: Row[][] = [];
  for (const row of rows) {
    const last = out[out.length - 1];
    if (last && row.band && last[0].band === row.band) last.push(row);
    else out.push([row]);
  }
  return out;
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
        style={{ paddingBottom: ZONE_CLEARANCE }}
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
            section runs ZONE_CLEARANCE past the fold to clear the change,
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

          THE HEAD IS THE OTHER HALF of the hero's foot: the ground
          turns from black to cream across --world-leap centred on this
          section's top edge, and the first row has to begin clear of it.
          Same arithmetic as the closing band — clearance is the padding
          minus half the zone, and it does not vary with the content. */}
      <section
        className="sec px-6 pb-32 sm:px-10"
        style={{ paddingTop: ZONE_CLEARANCE }}
        data-bg="cream"
        data-canopy=""
      >
        {/* 160px between rows was set when every row was a tall phone
            with a short paragraph beside it, and it made a page you
            scrolled through cream to get down. With the three app screens
            now in one band there are half as many seams to separate, so
            they need less: 96px. */}
        <div className="mx-auto flex max-w-[1180px] flex-col gap-20 sm:gap-24">
          {groupRows(CANOPY_ROWS).map((group, i) =>
            group.length > 1 ? (
              <CollageBand
                key={group[0].band}
                rows={group}
                showNote={i === 0}
              />
            ) : (
              <FeatureRow key={group[0].key} row={group[0]} index={i} />
            ),
          )}
        </div>
      </section>

      {/* ── 3 · Closing ──────────────────────────────────────────
          The bottom padding is not a style choice. The footer is black,
          this is cream, and lib/world.ts gives a cream-to-dark boundary a
          --world-leap blend zone, half of which reaches up into this section.
          Anything inside it sits on a ground that is visibly moving under
          it while you read.

          THE CLEARANCE IS THE PADDING MINUS HALF THE ZONE, EXACTLY, and
          it does not vary with the copy: the content ends at (top +
          padding-top + its own height) and the footer begins one
          padding-bottom after that, so the content height cancels out of
          the difference. At the desktop zone, 300px measured 20px of
          clearance — correct, but 20px. ZONE_CLEARANCE gives 60,
          which is the amount that survives someone lengthening this
          line. */}
      <section
        className="sec px-6 pt-24 sm:px-10"
        style={{ paddingBottom: ZONE_CLEARANCE }}
        data-bg="cream"
        data-canopy=""
      >
        <motion.div
          {...reveal(0)}
          className="mx-auto max-w-[640px] text-center"
        >
          {/* THE APP'S OWN MARK, at the point the page asks somebody to
              join. The art carries its own deep-green ground, so it is
              drawn as an icon tile rather than laid over the cream —
              rounded at 22% the way a phone rounds an icon, because that
              is what it is and the shape says so before the drawing is
              read. Kept to 88px: it identifies the app here, it does not
              introduce it, and the hero already did the introducing. */}
          <Image
            src={CANOPY_APP_ICON.src}
            alt={CANOPY_APP_ICON.alt}
            width={88}
            height={88}
            className="mx-auto mb-8 h-[88px] w-[88px] rounded-[20px]"
            /* A hairline, not a shadow. The tile's green and the cream
               ground are far enough apart to need no lift, but the
               drawing runs close to the edge and an undefined edge makes
               it read as a stain rather than a mark. */
            style={{ boxShadow: "0 0 0 1px var(--hairline-ink)" }}
          />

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

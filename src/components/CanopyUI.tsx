"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { CanopyCameraScreen } from "./CanopyCameraScreen";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";

/**
 * Faithful recreations of Canopy's own interface pieces, for showing the app
 * on the marketing site.
 *
 * Ported from natures-mastermind/src/components — Card, StatTile and
 * DeliveryTracker — keeping the same geometry, borders, weights and colors.
 * They are recreated rather than imported because the app is a separate
 * codebase and a build-time dependency between the two would be worse than a
 * small amount of duplication.
 *
 * If the app's design moves, these move with it. A marketing page showing a
 * product that no longer looks like this is worse than showing nothing.
 */

export function CanopyCard({
  title,
  children,
  className = "",
  level = 4,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
  /**
   * Heading level for the card title. The card is used at two depths —
   * once inside a section that already has an h3, once directly under
   * an h2 — and a fixed h4 skipped a level in the second case. The
   * caller knows its own depth; the card should not guess it.
   */
  level?: 3 | 4;
}) {
  const Heading = (level === 3 ? "h3" : "h4") as "h3" | "h4";
  return (
    <div
      className={`rounded-md p-5 ${className}`}
      style={{
        backgroundColor: "var(--canopy-card)",
        border: "1px solid var(--canopy-border)",
        boxShadow: "0 1px 2px rgba(26,26,24,0.05)",
      }}
    >
      {title && (
        <Heading
          className="mb-2"
          style={{
            fontSize: "12px",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            color: "var(--canopy-ink)",
          }}
        >
          {title}
        </Heading>
      )}
      {children}
    </div>
  );
}

export function CanopyStatTile({
  label,
  value,
  caption,
}: {
  label: string;
  value: string;
  caption?: string;
}) {
  return (
    <div
      className="rounded-md p-4"
      style={{
        backgroundColor: "var(--canopy-card)",
        border: "1px solid var(--canopy-border)",
      }}
    >
      <div
        style={{
          fontSize: "10.5px",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          color: "var(--canopy-muted)",
        }}
      >
        {label}
      </div>
      <div
        className="mt-1.5"
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "1.5rem",
          fontWeight: 700,
          lineHeight: 1.1,
          color: "var(--forest)",
        }}
      >
        {value}
      </div>
      {caption && (
        <div
          className="mt-1.5"
          style={{
            fontSize: "12px",
            lineHeight: 1.4,
            color: "var(--canopy-muted)",
          }}
        >
          {caption}
        </div>
      )}
    </div>
  );
}

const STAGES = [
  { key: "prepared", label: "Prepared" },
  { key: "in_route", label: "En Route" },
  { key: "delivered", label: "Delivered" },
] as const;

export function CanopyDeliveryTracker({
  stage,
}: {
  stage: (typeof STAGES)[number]["key"];
}) {
  const currentIndex = STAGES.findIndex((s) => s.key === stage);

  return (
    <div className="flex items-center">
      {STAGES.map((s, i) => {
        const reached = i <= currentIndex;
        return (
          <div key={s.key} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-2">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full"
                style={{
                  border: `2px solid ${reached ? "var(--forest)" : "var(--canopy-border)"}`,
                  backgroundColor: reached
                    ? "var(--forest)"
                    : "var(--canopy-surface)",
                  color: reached
                    ? "var(--canopy-button-text)"
                    : "var(--canopy-muted)",
                  fontSize: "12px",
                  fontWeight: 600,
                }}
              >
                {i < currentIndex ? "✓" : i + 1}
              </div>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  color: reached
                    ? "var(--canopy-ink)"
                    : "var(--canopy-muted)",
                }}
              >
                {s.label}
              </span>
            </div>
            {i < STAGES.length - 1 && (
              <div
                className="mx-2 h-0.5 flex-1"
                style={{
                  backgroundColor:
                    i < currentIndex ? "var(--forest)" : "var(--canopy-border)",
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * The frame the app sits in. A light panel on the dark page, lifted off the
 * ground so it reads as a screen rather than a section with a different
 * background color.
 */
export function CanopyScreen({ children }: { children: ReactNode }) {
  return (
    <div
      className="rounded-xl p-5 sm:p-7"
      style={{
        backgroundColor: "var(--canopy-surface)",
        border: "1px solid var(--canopy-border)",
        boxShadow:
          "0 30px 60px -20px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.04)",
      }}
    >
      {children}
    </div>
  );
}

/**
 * The shape of each frame, keyed by the name callers pass.
 *
 * THESE ARE THE RATIOS RUNWAY PRODUCES, not idealised frames. `phone` was
 * 9/19.5, a real handset, and `stages` was 16/10 — but Gen-4 Image offers
 * neither, and `object-cover` pays the difference by cropping: a 9:16 still
 * lost 18% of its width in the old phone frame, taking the outer menu icons
 * with it, and a 21:9 row of sprites lost 31%, taking the edges off the
 * outer two plants. The art is composed correctly; the frames moved to
 * meet it.
 *
 * `portrait` is 4:5 because the dryad teaser is a standing figure on a
 * transparent ground. She trims to a 0.6 column; 4:5 holds her with a
 * little air either side. It used to render in the wide frame, which would
 * have cropped away half her height.
 */
const ASPECT = {
  phone: "9 / 16",
  wide: "16 / 9",
  stages: "21 / 9",
  portrait: "4 / 5",
} as const;

/** The row shapes the scrolling preview uses, mapped onto the frames
 *  above. See content/canopy.ts · Row.frame for why not every row is a
 *  phone. */
export const ROW_FRAME = {
  /** An app screen. Capped narrow so a 9:16 still reads as a handset
   *  rather than a poster — at full column width it is 600px tall and
   *  dwarfs the copy beside it. */
  phone: { ratio: "phone", width: "mx-auto max-w-[300px]", feather: false },
  /** The growth-stage row. Full column width: it is 21:9 and the whole
   *  point is the three sprites side by side. */
  strip: { ratio: "stages", width: "", feather: false },
  /** A cut-out figure. Feathered, because an abrupt edge on something
   *  drawn against alpha reads as a failed load rather than a crop. */
  figure: { ratio: "portrait", width: "", feather: true },
} as const;

/**
 * A place on the page where preview art goes, whether or not the art
 * exists yet.
 *
 * WHY THIS IS NOT JUST AN <Image>. The six visuals the brief asks for come
 * from a reference set that had not been drawn when this page was built,
 * and a page that cannot be laid out until its pictures arrive cannot be
 * reviewed either. So while PREVIEW_ART_READY is false this prints the
 * brief for the missing picture, at the size and shape that picture will
 * occupy. The layout is reviewable today; dropping the files in and
 * flipping one flag is the whole of the swap.
 *
 * It renders a frame, not a drawn phone chassis. A fake bezel ages badly
 * and competes with the art inside it; the lift and the radius are enough
 * to read as a screen — the same argument CanopyScreen makes.
 */
export function CanopyPreview({
  art,
  ready,
  ratio = "phone",
  className = "",
}: {
  art: {
    src: string;
    mobile?: string;
    alt: string;
    slot: string;
    ready?: boolean;
    unframed?: boolean;
    screen?: "camera";
  };
  /** content/canopy-decisions.ts · PREVIEW_ART_READY. Passed in rather than
   *  imported so this stays a dumb frame and the page keeps one source of
   *  truth for what is held. A single image may override it with its own
   *  `ready`, so one finished piece does not wait for the whole set. */
  ready: boolean;
  /** `phone` for a single screen, `stages` for the three-stage row,
   *  `portrait` for the dryad, `wide` for everything else. See ASPECT. */
  ratio?: keyof typeof ASPECT;
  className?: string;
}) {
  const aspect = ASPECT[ratio];
  const showArt = art.ready ?? ready;

  if (!showArt) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl px-5 py-6 text-center ${className}`}
        style={{
          aspectRatio: aspect,
          /* Dashed, and in the muted gold rather than the brand gold: this
             is scaffolding, and it should never be mistaken at a glance for
             a designed element. */
          /* GROUND-AWARE, and it has to be. These were --gold-muted and
             a white wash, which are a dark-ground pair: on the cream
             ground the Canopy page now runs, #e2bd72 on #EFE6D2 measures
             1.6:1 and a 2% white film over cream is nothing at all — the
             scaffolding frames simply vanished. --ground-accent-muted
             resolves to --gold-on-light (#6b5010, 6.6:1) on cream and to
             the same --gold-muted as before on dark, so this is strictly
             more correct on every page that uses it. */
          border: "1px dashed var(--ground-accent-muted)",
          backgroundColor: "var(--panel)",
        }}
      >
        <div>
          <p
            style={{
              fontSize: "var(--text-micro)",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              fontWeight: 600,
              color: "var(--ground-accent-muted)",
              marginBottom: "0.75rem",
            }}
          >
            Art to come
          </p>
          <p
            style={{
              fontSize: "13px",
              lineHeight: 1.7,
              fontWeight: 300,
              color: "var(--text-muted)",
              maxWidth: "32ch",
            }}
          >
            {art.slot}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${art.unframed ? "" : "rounded-xl"} ${className}`}
      style={{
        aspectRatio: aspect,
        ...(art.unframed
          ? {}
          : {
              border: "1px solid var(--canopy-border)",
              boxShadow:
                "0 30px 60px -20px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.04)",
            }),
      }}
    >
      {/* Art-directed the way the Viridian scenes are: a portrait crop takes
          over below md when one is supplied. Neither variant carries
          `priority` — with it, the hidden one is fetched too. */}
      {art.screen === "camera" ? (
        <CanopyCameraScreen alt={art.alt} />
      ) : art.mobile ? (
        <>
          <Image
            src={art.src}
            alt={art.alt}
            fill
            sizes="(max-width: 768px) 0px, 50vw"
            className="hidden object-cover md:block"
          />
          <Image
            src={art.mobile}
            alt={art.alt}
            fill
            sizes="(max-width: 768px) 100vw, 0px"
            className="object-cover md:hidden"
          />
        </>
      ) : (
        <Image
          src={art.src}
          alt={art.alt}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
      )}
    </div>
  );
}

/**
 * The Canopy hero: the dryad, tall, centred, feathered into the page.
 *
 * THREE LAYERS, IN THIS ORDER, AND THE ORDER IS THE POINT.
 *
 *  1. The poster, as a real <Image>. Not the <video poster> attribute —
 *     the poster is a PNG cut against alpha, and browsers disagree about
 *     whether a transparent poster composites against the page or against
 *     black. An <Image> cannot disagree. It is also the LCP element, so it
 *     gets `priority` and is the one thing on this page that is not lazy.
 *  2. The video, over it, faded in only once it can actually play. A video
 *     that pops in mid-download over a still is worse than a still.
 *  3. Nothing else. No scrim, no overlay — the feather mask does the
 *     blending, and it blends into whatever the world engine painted
 *     rather than into a colour this component had to guess.
 *
 * LAZY, AND HONESTLY SO. `preload="none"` plus an IntersectionObserver
 * that only attaches the source when the hero is on screen. For a hero
 * that is almost always true immediately — the win is not that the video
 * never loads, it is that it never competes with the poster for the first
 * paint.
 *
 * THE VIDEO IS BLENDED, NOT KEYED. It has to be rendered on pure white —
 * see VIDEO_GROUND above, which is the first thing to read before anyone
 * generates one.
 *
 * REDUCED MOTION IS A HARD STOP, not a pause. The video source is never
 * attached at all, so nothing is downloaded: the visitor gets the poster
 * and no request. The brief asks for "only the poster image" and this is
 * the reading that also saves them four megabytes.
 */
/**
 * How the hero video's own background is made to disappear.
 *
 * SETTLED 2026-12-04: the clip is keyed to PURE BLACK before it is ever
 * served, and the hero blends it with `screen`. The founder's
 * instruction was to remove the clip's background outright and keep only
 * the character, the golden glow, the butterflies and the glowing
 * flowers, on the same ground every other page of the site uses.
 *
 * Screen does exactly that, and it is better here than a cut-out would
 * be. Screen is 1-(1-a)(1-b), so a black source pixel returns the
 * backdrop untouched — the site's contour field runs straight through
 * where the clip's background used to be. And because screen is
 * additive, every light element the founder asked to keep composites the
 * way light does: the gold glow and the lit blooms brighten the ground
 * rather than sitting on it inside a box. An alpha cut-out would have
 * given those glows a hard edge; this gives them a real falloff.
 *
 * THE COST, stated because it is real: screen is lighten-only, so the
 * gold contour lines behind her show faintly THROUGH her darker body and
 * she reads as slightly translucent — part of the field rather than on
 * top of it. On a character grown out of the landscape that is arguably
 * right, but it is a judgement, not a free lunch.
 *
 * The reasoning below is kept because it is what to apply if the hero
 * ever goes back to a light ground.
 *
 * THIS IS AN ASSET REQUIREMENT BEFORE IT IS A CSS ONE, and it is the
 * single most important thing to know before generating the clip.
 *
 * The poster is a PNG cut against alpha, so the feather mask dissolves it
 * into the page and the page shows through. A video cannot do that. MP4
 * carries no alpha channel, and the two formats that do are mutually
 * exclusive in practice — VP9-with-alpha in WebM is ignored by Safari,
 * HEVC-with-alpha is Safari-only — so supporting both means authoring,
 * storing and shipping the hero twice.
 *
 * So the video arrives as an opaque rectangle, and the only question is
 * what colour that rectangle is and how to make it vanish:
 *
 *   WHITE ground + multiply  <- this is the one to use.
 *     Multiplying by white is the identity, so the background becomes
 *     EXACTLY the page, whatever the page is painting at that pixel —
 *     including the world engine's gradients and its horizon glow. The
 *     dryad herself is dark (#1e4c21); multiplying her over cream moves
 *     her about two points per channel, which is invisible.
 *
 *   CREAM ground + multiply  WRONG, and wrong in a way that looks almost
 *     right. Cream times cream is #E0CFAD — seventeen points darker than
 *     the page. The rectangle survives as a tan panel. Matching the page
 *     colour is the intuitive answer and it is the broken one.
 *
 *   BLACK ground + screen  Vanishes the ground, but screen lightens
 *     everything, and a dark green figure screened over cream washes out
 *     to almost nothing.
 *
 * The first clip generated, on 2026-12-04, was on black — which is why
 * the hero showed a soft-edged black box floating on the page. That was
 * the wrong asset, not a bug in this component.
 */
const VIDEO_GROUND = "normal" as const;

/** The frame, as [offset from the sight edge, stroke opacity].
 *  Spacing widens outward and opacity falls, which is what a contour
 *  interval does as a slope flattens — so the oval reads as the
 *  innermost ring of the terrain rather than as a border drawn on top
 *  of it. The 56 units of headroom the viewBox leaves is exactly the
 *  outermost ring plus its stroke. */
const CV_RINGS = [
  [0, 0.7],
  [11, 0.3],
  [26, 0.17],
  [48, 0.09],
] as const;

export function CanopyHeroVideo({
  video,
  ready,
}: {
  video: { src: string; poster: string; alt: string };
  /** content/canopy-decisions.ts · CANOPY_HERO_VIDEO_READY. False renders
   *  the poster alone, which is a finished hero rather than a hole. */
  ready: boolean;
}) {
  const still = useReducedMotion();
  const host = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);

  const wanted = ready && !still;

  useEffect(() => {
    if (!wanted) return;
    const el = host.current;
    if (!el) return;
    /* NO FALLBACK FOR A MISSING IntersectionObserver, deliberately.
       This page already requires `mask-composite` for the feather and
       `100svh` for the hero, both of which land in Safari 15.4 — three
       years after IntersectionObserver became universal. A browser that
       lacks IO here cannot render the hero it would be loading the video
       into. If one ever turns up it keeps the poster, which is a complete
       hero rather than a broken one.

       An earlier pass called setNear(true) in this branch, which is a
       synchronous setState in an effect body: a cascading render on every
       mount, to serve nobody. */
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [wanted]);

  return (
    <figure ref={host} className="cv-oval">
      <div className="cv-oval-glass">
        {/* The crop lives on this wrapper, not on the media — see the
            .cv-oval-plate note in globals.css for why, and for the
            arithmetic that puts the soil's bottom edge on the oval's
            bottom tangent. */}
        <div className="cv-oval-plate">
          {/* Layer 1 — the still. Frame 0 of the clip itself, so the
              video replaces it pixel for pixel and nothing shifts. It
              is also the whole hero for anyone on reduced motion. */}
          <Image
            src={video.poster}
            alt={video.alt}
            fill
            priority
            sizes="(max-width: 640px) 100vw, 760px"
            className="object-cover"
          />

          {/* Layer 2 — the video, once it can play. */}
          {wanted && (
            <video
              /* Attaching src only when near is what makes
                 `preload="none"` mean something: with a src present,
                 some browsers fetch metadata regardless. */
              src={near ? video.src : undefined}
              poster={video.poster}
              autoPlay
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              tabIndex={-1}
              onCanPlay={() => setPlaying(true)}
              className="absolute inset-0 h-full w-full object-cover"
              style={{
                opacity: playing ? 1 : 0,
                transition: "opacity 0.9s var(--ease-out-quart)",
                mixBlendMode: VIDEO_GROUND,
              }}
            />
          )}
        </div>
      </div>

      {/* The frame: the sight edge, then contour intervals stepping
          outward and fading, in the same gold and the same weight as the
          world engine's field. Purely decorative, so it is hidden from
          assistive tech. */}
      <svg
        className="cv-oval-frame"
        viewBox="0 0 664 802"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        {CV_RINGS.map(([offset, opacity]) => (
          <ellipse
            key={offset}
            cx="332"
            cy="401"
            rx={276 + offset}
            ry={345 + offset}
            stroke="currentColor"
            strokeWidth={offset === 0 ? 1.4 : 1.2}
            strokeOpacity={opacity}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
    </figure>
  );
}

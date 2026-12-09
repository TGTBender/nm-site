"use client";

import { Fraunces, Nunito } from "next/font/google";

/* ── The camera screen, built rather than generated ──────────────────
 *
 * WHY THIS IS NOT A .jpg. Every generated attempt at an app screen reads
 * as a *picture of an app* rather than an app, and the reasons are
 * mechanical, not artistic: radii disagree between elements and across
 * the four corners of one element, painted edges wobble, nothing sits on
 * a grid, icon line weights drift, and there is no legible text — we ban
 * it in the prompts because generated lettering comes back garbled.
 *
 * All five of those are free here. One radius token applied everywhere,
 * exact geometry, real alignment, and real type in the brand's actual
 * faces. Nothing sells "this is a product" faster than correct
 * typography, and a generated image can never show you your own
 * typeface.
 *
 * THE SPLIT. The chrome is drawn; the garden is art. The scene layer
 * below is a placeholder standing in for the generated plant image that
 * will replace it — swap <PlaceholderScene/> for an <Image> and nothing
 * about the chrome changes. That split is the whole point: generate what
 * diffusion is good at, build what it is bad at.
 *
 * WHY SVG AND NOT DIVS. The frame is exactly 9:16 and the viewBox is
 * exactly 360x640, so the chrome scales to any frame width with no
 * layout maths and no sub-pixel rounding. Geometry stays exact at every
 * size, which is the property that was missing.
 */

/* The app's faces, not the site's. The marketing site runs Inter and
 * Playfair; Canopy is Fraunces and Nunito, locked 2026-12-05 when the
 * Runway kit was built. next/font scopes a face to the component that
 * uses it, so these ship only on pages that render this screen. */
const fraunces = Fraunces({ subsets: ["latin"], axes: ["SOFT", "WONK"] });
const nunito = Nunito({ subsets: ["latin"] });

/* Every colour resolves from the [data-canopy] tokens the page already
 * sets, with the kit hex as a fallback so this renders correctly in
 * isolation too — a preview pane, a test, a screenshot harness. */
const C = {
  forest: "var(--cv-forest, #1f3d2b)",
  soil: "var(--cv-soil, #4a3426)",
  moss: "var(--cv-moss, #3e4f2a)",
  terracotta: "var(--cv-terracotta, #c2643c)",
  harvest: "var(--cv-harvest, #d9a441)",
  teal: "var(--cv-teal, #1e8c93)",
  cream: "#f3e9d2",
} as const;

/** One radius, used by every rounded element on the screen. The single
 *  most load-bearing value here: mismatched radii are the first thing
 *  that reads as "drawn". */
const R = 10;

/* ── The scene ───────────────────────────────────────────────────────
 * A placeholder for generated art. Flat fills, two tones per surface —
 * the same direction the real plate prompt asks for, so the swap does
 * not change the screen's value structure. */
function PlaceholderScene() {
  /* Fronds are mapped, not hand-placed, so the crown is symmetric by
     construction. Hand-placing is exactly how generated art ends up
     lopsided. */
  const FRONDS = [-176, -146, -116, -86, -56, -26, 4];
  const leaf = "M0 0 C 14 -15 54 -23 94 -14 C 55 3 16 11 0 0 Z";

  return (
    <svg
      viewBox="0 0 360 640"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cv-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f2e7cf" />
          <stop offset="100%" stopColor="#e3d4b7" />
        </linearGradient>
      </defs>

      <rect width="360" height="640" fill="url(#cv-wall)" />
      {/* The sunlit corner, as one flat wedge rather than a glow. */}
      <path d="M0 0 L196 0 L74 640 L0 640 Z" fill="#fff6e2" opacity="0.5" />
      <rect y="512" width="360" height="128" fill="#d9c7a4" />

      {/* Palm. Trunk first so the crown overlaps it. */}
      <path d="M174 300 L186 300 L192 432 L168 432 Z" fill="#9a7a4e" />
      <path d="M181 300 L186 300 L192 432 L182 432 Z" fill="#82653f" />
      <g transform="translate(180 300)">
        {FRONDS.map((deg, i) => (
          <path
            key={deg}
            d={leaf}
            transform={`rotate(${deg})`}
            fill={i % 2 ? C.moss : C.forest}
          />
        ))}
      </g>

      {/* Pot: rim, body, soil. */}
      <rect x="130" y="428" width="100" height="20" rx="4" fill={C.terracotta} />
      <path d="M137 448 L223 448 L212 514 L148 514 Z" fill={C.terracotta} />
      <path d="M190 448 L223 448 L212 514 L186 514 Z" fill="#a9512e" />
      <ellipse cx="180" cy="446" rx="40" ry="7" fill={C.soil} />
    </svg>
  );
}

/* ── Chrome ──────────────────────────────────────────────────────── */

function Sparkle({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      d="M0 -7 Q1 -1 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 -1 0 -7 Z"
      transform={`translate(${x} ${y}) scale(${s})`}
      fill={C.teal}
    />
  );
}

export function CanopyCameraScreen({
  alt = "The Canopy camera screen, framed on a potted palm.",
}: {
  alt?: string;
}) {
  /* Ring geometry, named once and reused, so the leaves and sparkles sit
     on the ring by arithmetic instead of by eye. */
  const cx = 180;
  const cy = 306;
  const r = 112;
  const onRing = (deg: number, rr = r) => {
    const a = (deg * Math.PI) / 180;
    return { x: cx + rr * Math.cos(a), y: cy + rr * Math.sin(a) };
  };

  return (
    <div role="img" aria-label={alt} className="absolute inset-0">
      <PlaceholderScene />

      <svg
        viewBox="0 0 360 640"
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        {/* Scrims. Without them the status bar and the controls sit on
            whatever the art happens to be doing and legibility is luck. */}
        <defs>
          {/* Weighted toward the top and carried further down than looks
              necessary. The placeholder scene is light up here, so cream
              type needs the scrim to earn its contrast — and the
              generated art that replaces it may be light OR dark, so the
              scrim has to hold either way rather than relying on what
              happens to be behind it today. */}
          <linearGradient id="cv-top" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.forest} stopOpacity="0.8" />
            <stop offset="55%" stopColor={C.forest} stopOpacity="0.34" />
            <stop offset="100%" stopColor={C.forest} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="cv-bot" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.forest} stopOpacity="0" />
            <stop offset="100%" stopColor={C.forest} stopOpacity="0.72" />
          </linearGradient>
        </defs>
        <rect width="360" height="124" fill="url(#cv-top)" />
        <rect y="440" width="360" height="200" fill="url(#cv-bot)" />

        {/* Status bar. Small, and the thing that most cheaply says
            "running application" rather than "illustration of one". */}
        <g fill={C.cream} className={nunito.className}>
          <text x="26" y="31" fontSize="15" fontWeight={700}>
            7:12
          </text>
          <g transform="translate(286 18)">
            {[0, 1, 2, 3].map((i) => (
              <rect
                key={i}
                x={i * 6}
                y={9 - (i + 1) * 2.4}
                width="4"
                height={(i + 1) * 2.4}
                rx="1"
              />
            ))}
          </g>
          <path
            d="M312 25 a9 9 0 0 1 13 0 M315 28.5 a4.5 4.5 0 0 1 7 0"
            fill="none"
            stroke={C.cream}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect x="332" y="17" width="20" height="11" rx="3" fill="none" stroke={C.cream} strokeWidth="1.6" />
          <rect x="334.5" y="19.5" width="13" height="6" rx="1.5" />
        </g>

        {/* The recognition ring. Two concentric strokes, four leaves and
            three sparkles — all placed from the same cx/cy/r, so the ring
            is exactly a circle and the ornaments are exactly on it. */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.teal} strokeWidth="2.5" />
        <circle cx={cx} cy={cy} r={r - 9} fill="none" stroke={C.teal} strokeWidth="1" opacity="0.4" />
        {[-135, -45, 45, 135].map((deg) => {
          const p = onRing(deg);
          return (
            <path
              key={deg}
              d="M0 0 C 3 -5 12 -7 19 -4 C 12 1 4 3 0 0 Z"
              transform={`translate(${p.x} ${p.y}) rotate(${deg + 90})`}
              fill={C.teal}
            />
          );
        })}
        <Sparkle {...onRing(-72, r + 9)} s={0.85} />
        <Sparkle {...onRing(-50, r + 13)} />
        <Sparkle {...onRing(-28, r + 8)} s={0.7} />

        {/* The label bar the prompt asks for — carrying real words,
            because a blank bar is what makes a mock look like a mock.
            Instructional, never a claim about what Canopy identified. */}
        <g>
          <rect x="65" y="476" width="230" height="36" rx={R + 8} fill={C.cream} opacity="0.94" />
          <text
            x="180"
            y="499"
            textAnchor="middle"
            fontSize="14"
            fontWeight={600}
            fill={C.forest}
            className={nunito.className}
          >
            Center the plant in the ring
          </text>
        </g>

        {/* Controls. Gallery, shutter, flip — the three a camera screen
            actually has. The shutter is the prompt's harvest-gold round
            button; flat fill, no gloss, no bevel. */}
        <g transform="translate(0 566)">
          <rect x="44" y="-18" width="36" height="36" rx={R} fill={C.moss} />
          <rect x="50" y="-12" width="24" height="24" rx={R - 4} fill={C.forest} />

          <circle cx="180" cy="0" r="34" fill="none" stroke={C.cream} strokeWidth="3" />
          <circle cx="180" cy="0" r="27" fill={C.harvest} />

          <g transform="translate(298 0)" stroke={C.cream} strokeWidth="2.2" fill="none" strokeLinecap="round">
            <path d="M-13 -3 a13 13 0 0 1 22 -7" />
            <path d="M13 3 a13 13 0 0 1 -22 7" />
            <path d="M9 -16 l0 6 -6 0" />
            <path d="M-9 16 l0 -6 6 0" />
          </g>
        </g>

        {/* Home indicator. One rounded bar, and the screen stops reading
            as a floating rectangle. */}
        <rect x="130" y="618" width="100" height="5" rx="2.5" fill={C.cream} opacity="0.75" />

        {/* The one piece of display type, in Fraunces at WONK 1 — the
            storybook letterforms the kit locked. Kept to the step label
            so the screen shows the face without becoming a poster. */}
        <text
          x="26"
          y="78"
          fontSize="19"
          fontWeight={600}
          fill={C.cream}
          className={fraunces.className}
          style={{ fontVariationSettings: "'SOFT' 70, 'WONK' 1" }}
        >
          Step 1
        </text>
      </svg>
    </div>
  );
}

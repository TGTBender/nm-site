/**
 * The Viridian — page copy.
 *
 * Kept out of the component so wording can change without touching layout,
 * and so the claims rules below are visible in one place rather than spread
 * through JSX.
 *
 * CLAIMS DISCIPLINE (from the product copy brief, 2026-10-27):
 *  - No price anywhere until pricing is settled.
 *  - No AgriTec credit.
 *  - No "seconds" or "under a minute" draw claim until the pilot's draw test
 *    passes. The renders' work mat carries that claim, which is why the hero
 *    images are cropped above it — see scripts/make-viridian-assets.mjs.
 *  - These are concept renders of a pre-launch product. Alt text describes
 *    the object; it does not present them as photographs of shipping stock.
 */

/** Runs under the page title. NO LAUNCH DATE: the founder pulled the
 *  December date on 2026-11-10 because the work behind it is not finished.
 *  State the region and the waitlist, not a day, until a date is firm. */
export const VIRIDIAN_STATUS =
  "Launching soon. Dallas–Fort Worth first.";

export type ViridianSection = {
  eyebrow: string;
  headline: string;
  subline: string;
  body?: string;
  cta?: { label: string; href: string };
  image: { desktop: string; mobile: string; alt: string };
};

export const VIRIDIAN_INTRO: ViridianSection = {
  eyebrow: "Nature's Mastermind",
  headline: "The Viridian",
  subline: "Charged biochar and liquid nutrient, brought together at home.",
  cta: { label: "Join the waitlist", href: "#waitlist" },
  image: {
    desktop: "/viridian/hero.jpg",
    mobile: "/viridian/hero-mobile.jpg",
    alt: "The Viridian by Nature's Mastermind, an emerald and gold box opened to show the biochar tube and a gold-framed instruction card.",
  },
};

export const VIRIDIAN_HOW: ViridianSection = {
  eyebrow: "The Viridian",
  headline: "So thirsty it defies logic.",
  subline: "Dock it. Lock it. The biochar does the rest.",
  body: "Two tubes meet with a magnetic click. Lock them together and the biochar draws the liquid nutrient in on its own.",
  image: {
    desktop: "/viridian/dock.jpg",
    mobile: "/viridian/dock-mobile.jpg",
    alt: "The Viridian's clear liquid nutrient tube docked on top of the emerald biochar tube, standing on its work mat.",
  },
};

export const VIRIDIAN_LAUNCH: ViridianSection = {
  eyebrow: "The Viridian",
  headline: "First release, Dallas–Fort Worth.",
  subline: "The waitlist is open.",
  cta: { label: "Be first in line", href: "#waitlist" },
  image: {
    desktop: "/viridian/closed.jpg",
    mobile: "/viridian/closed-mobile.jpg",
    alt: "The closed Viridian box in dark emerald with a gold foil Nature's Mastermind seal.",
  },
};

export const VIRIDIAN_SECTIONS = [
  VIRIDIAN_INTRO,
  VIRIDIAN_HOW,
  VIRIDIAN_LAUNCH,
] as const;

/* ── The Canopy tie-in ───────────────────────────────────────────
 * Added per the brief of 2026-12-03, and placed after the tubes section:
 * someone who has just watched the biochar draw the nutrient in is at the
 * point of wondering what they do next with it.
 *
 * TWO SUBLINES, ONE DECISION. "Comes with" is a bundling claim and nothing
 * in the plan settles it, so CANOPY_INCLUDED_WITH_BOX picks between them
 * and the weaker one is the default. See content/canopy-decisions.ts. */

export const VIRIDIAN_CANOPY = {
  eyebrow: "The Viridian + Canopy",
  headline: "Then watch it grow.",
  /** Shown while CANOPY_INCLUDED_WITH_BOX is false. */
  together:
    "Canopy is our garden companion: the book on every plant you own, what each one wants, and your whole garden drawn by hand. It and The Viridian are built to work together.",
  /** Shown once the founder confirms the box includes it. */
  included:
    "Every Viridian box comes with Canopy, our garden companion: the book on every plant you own, what each one wants, and your whole garden drawn by hand.",
  cta: { label: "See Canopy", href: "/canopy" },
  art: {
    src: "/canopy/plot.jpg",
    mobile: "/canopy/plot-mobile.jpg",
    alt: "A Canopy garden plot on a phone screen, filled with hand-drawn plants at different stages of growth.",
    slot: "One phone screen of a garden plot — the same art as the Canopy hero is fine here.",
  },
} as const;

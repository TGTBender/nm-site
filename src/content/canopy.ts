/**
 * Canopy — page content.
 *
 * WHAT THIS PAGE IS NOW. A preview of v1, per the brief of 2026-12-03. It
 * was a status page — "in build, launches with first deliveries" — and it
 * promised three things v1 does not carry: a batch lookup, nutrient guides
 * and a community. Those are gated in content/canopy-decisions.ts rather
 * than quietly reworded, because dropping a published promise is the
 * founder's call, not a copy edit.
 *
 * CONSUMER ONLY, as of 2026-12-02. The trade dashboard this page used to
 * sell is live at clients.naturesmastermind.org. Canopy is the garden
 * companion.
 *
 * CLAIMS DISCIPLINE (brief, 2026-12-03 — these are its rules verbatim in
 * substance, kept here because this is the file where a claim gets written):
 *  - No health, medicinal or edible claims for plants, anywhere.
 *  - No promise of identification accuracy. The user confirms the name, so
 *    the copy says that rather than implying the app knows.
 *  - No date past "early 2027" for v1 or "summer 2027" for v2.
 *  - Every app screen is labelled a preview.
 *  - Nothing about student data or school compliance until counsel has
 *    reviewed teacher mode.
 *  - No tier prices. Plans are unsettled and the DTC decision record keeps
 *    prices off customer-facing material.
 *  - If the page ever says photos are deleted after identification, the
 *    privacy notice has to say the same. It does not say it yet, so this
 *    file does not either.
 */

export type Feature = { name: string; description: string };

/**
 * An image the page has a place for.
 *
 * `slot` is what belongs there, in words, and it is not decoration: while
 * PREVIEW_ART_READY is false it is what the frame prints on the page, so a
 * reviewer can see the shape of the page before the art exists. It is also
 * the brief for whoever draws it.
 */
export type PreviewArt = {
  src: string;
  /** Portrait crop, the way the Viridian page art-directs its scenes. */
  mobile?: string;
  alt: string;
  slot: string;
};

/* ── Status ──────────────────────────────────────────────────────
 * The brief sets both of these and the plan backs them: v1 is code-complete
 * Jan 1, so "early 2027" is true with slack in it. The label is "Preview"
 * rather than "In build" because the page now shows the thing. */

export const CANOPY_STATUS = "Preview";
export const CANOPY_WINDOW = "v1 arriving early 2027";

/** Under the screens, and inside their frames where it can survive a
 *  screenshot. The protection and the honesty are the same sentence. */
export const CANOPY_PREVIEW_NOTE =
  "These screens show the app in development. What ships may differ.";

/* ── The hero ────────────────────────────────────────────────── */

export const CANOPY_HERO_ART: PreviewArt = {
  src: "/canopy/plot.jpg",
  mobile: "/canopy/plot-mobile.jpg",
  alt: "A Canopy garden plot on a phone screen, filled with hand-drawn plants at different stages of growth.",
  slot: "Hero plot — one phone screen, a full garden plot of 6 to 9 hand-drawn plants at mixed growth stages. Desktop and portrait crops.",
};

/** No camera in it. The hero cannot promise a photo flow while
 *  V1_HAS_CAMERA is unanswered, so it leads on what the plan is
 *  unambiguous about: you know what you have, and you grow it. */
export const CANOPY_HEADLINE = "Know every plant you own. Watch it grow.";

export const CANOPY_SUBLINE =
  "A garden companion that keeps the record of what you planted, tells you what each plant wants, and draws your whole garden by hand.";

/* ── How it works ────────────────────────────────────────────────
 * HELD. Renders only when V1_HAS_CAMERA is true. Step one is a camera, and
 * the v1 scope table puts the user-facing photo path in v2 — see the long
 * note on that flag.
 *
 * Written out rather than left empty so the answer costs a flag and not a
 * writing session. Step two carries the brief's rule: the user confirms the
 * name, and the copy never claims the app got it right. */

export type Step = { n: string; name: string; description: string; art: PreviewArt };

export const CANOPY_STEPS: Step[] = [
  {
    n: "01",
    name: "Snap a plant",
    description:
      "Point your camera at something growing. One photo is enough.",
    art: {
      src: "/canopy/step-camera.jpg",
      alt: "The Canopy camera screen, framed on a leafy plant in a pot.",
      slot: "Step 1 — the camera screen.",
    },
  },
  {
    n: "02",
    name: "Confirm what it is",
    description:
      "Canopy offers a name and you confirm it or correct it. You have the final say on what goes in your garden.",
    art: {
      src: "/canopy/step-confirm.jpg",
      alt: "The Canopy name-confirmation screen, offering a plant name with options to accept or change it.",
      slot: "Step 2 — the name-confirm screen.",
    },
  },
  {
    n: "03",
    name: "Get its care profile",
    description:
      "Watering, light, soil and companion plants, in one card. Then it goes into your plot.",
    art: {
      src: "/canopy/step-profile.jpg",
      alt: "A Canopy care profile card showing watering, light, soil and companion planting for a single plant.",
      slot: "Step 3 — a care profile card, readable at a glance.",
    },
  },
];

/* ── The hand-drawn garden ───────────────────────────────────────
 * The brag section, and the one the brief says to give the most room. It is
 * also the only claim on this page no competitor can copy quickly, so it
 * gets the page's biggest art and its plainest sentence. */

export const CANOPY_GARDEN_HEADLINE = "Your garden, drawn by hand.";

export const CANOPY_GARDEN_BODY =
  "Every plant in Canopy is drawn in one artist's style, and every plant grows. Log its care and it moves through three stages — seedling, growing, mature — so a plot you have tended looks different from one you have not.";

export const CANOPY_STAGES_ART: PreviewArt = {
  src: "/canopy/stages.jpg",
  alt: "One hand-drawn plant shown three times, as a seedling, part-grown, and mature.",
  slot: "Growth stages — one plant as seedling, growing and mature, side by side.",
};

export const CANOPY_PLOT_ART: PreviewArt = {
  src: "/canopy/plot-grid.jpg",
  alt: "A Canopy plot grid with hand-drawn plants placed across it.",
  slot: "Plot grid — the garden laid out, showing how plants are placed.",
};

/* ── What it does ────────────────────────────────────────────────
 * v1 only. "Plant profile" is the brief's rename of "Plant encyclopedia" —
 * and it is a better word for it: what ships is a per-plant card, not a
 * reference work. */

export const CANOPY_V1: Feature[] = [
  {
    name: "Garden book",
    description:
      "A journal for what you planted, when, and what happened next.",
  },
  {
    name: "Care tracking",
    description:
      "Watering, feeding and reminders on the rhythm each plant actually wants.",
  },
  {
    name: "Plant profile",
    description:
      "Light, water, soil and companion plants for everything in your plot.",
  },
];

/**
 * HELD. Both were on the live page as present-tense features. Neither is on
 * v1 or v2 in the plan, so CANOPY_SHOWS_LATER_FEATURES defaults to off and
 * they appear nowhere. Kept in the file rather than deleted: a dropped
 * feature is easier to restore than to remember.
 */
export const CANOPY_LATER: Feature[] = [
  {
    name: "Nutrient guides",
    description: "What to give, how much, and when to stop.",
  },
  {
    name: "Community",
    description:
      "The people growing the same things, a few weeks ahead of you.",
  },
];

/* ── Coming next ─────────────────────────────────────────────────
 * No "summer 2027" on either card. The brief allows it only with the
 * founder's say-so, and "coming next" costs nothing to keep. */

export type Teaser = {
  name: string;
  description: string;
  art?: PreviewArt;
};

export const CANOPY_DRYAD: Teaser = {
  name: "The dryad",
  description:
    "A garden guide, grown from the ground up. Coming next.",
  art: {
    src: "/canopy/dryad.jpg",
    alt: "A partial reveal of the dryad, a garden guide character, seen from the waist up in silhouette.",
    slot: "Dryad teaser — a silhouette or cropped reveal, waist up, grown from the ground. Not the full character.",
  },
};

export const CANOPY_CLASSROOMS: Teaser = {
  name: "Canopy for classrooms",
  description:
    "A version built for schools and districts, so a class can grow a garden together. Coming next.",
};

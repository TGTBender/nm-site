/**
 * Canopy — page content.
 *
 * WHAT THIS PAGE IS NOW. A scrolling preview of the app, per the founder's
 * rebuild brief of 2026-12-04: a tall dryad video at the top, then one
 * feature per row down the page, then a closing band. It replaces the
 * section-stack preview of 2026-12-03, which replaced a status page.
 *
 * CONSUMER ONLY, as of 2026-12-02. The trade dashboard this page used to
 * sell is live at clients.naturesmastermind.org. Canopy is the garden
 * companion.
 *
 * CLAIMS DISCIPLINE (brief, 2026-12-03 — carried forward verbatim in
 * substance, because this is the file where a claim gets written):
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
  /**
   * Renders a built screen instead of loading `src`.
   *
   * The app screens are chrome, and chrome is the one thing diffusion is
   * reliably bad at: radii disagree, nothing aligns, and legible text is
   * off the table. Built, they get exact geometry, one shared radius and
   * real type in Fraunces and Nunito. The garden inside stays generated
   * art. See CanopyCameraScreen.
   */
  screen?: "camera";
  /** Portrait crop, the way the Viridian page art-directs its scenes. */
  mobile?: string;
  alt: string;
  slot: string;
  /**
   * Overrides PREVIEW_ART_READY for this one image.
   *
   * The art does not all arrive at once. Set this where a file genuinely
   * exists in `public/` and that frame will show it while every other frame
   * keeps printing its slot — without this, one finished piece would have to
   * wait for the whole set, or flipping the global flag would point the
   * other frames at files that are not there.
   */
  ready?: boolean;
  /**
   * Drops the frame: no border, no shadow.
   *
   * The default frame is built for app screenshots, where a hard edge and a
   * drop shadow read as a device. An illustration whose edges fall off into
   * alpha needs the opposite — inside that frame it would sit in a crisp
   * rectangle, fading, which reads as a loading error rather than a tease.
   */
  unframed?: boolean;
};

/* ── Status ──────────────────────────────────────────────────────
 * The brief sets both of these and the plan backs them: v1 is code-complete
 * Jan 1, so "early 2027" is true with slack in it. The label is "Preview"
 * rather than "In build" because the page now shows the thing. */

export const CANOPY_STATUS = "Preview";
export const CANOPY_WINDOW = "Coming early 2027";

/** Under the screens, and inside their frames where it can survive a
 *  screenshot. The protection and the honesty are the same sentence. */
export const CANOPY_PREVIEW_NOTE =
  "These are screens from the app as it is being built. Expect things to move around before it opens.";

/* ── The hero ────────────────────────────────────────────────────
 * A tall video of the dryad, centred, feathered into the page.
 *
 * THE CLIP IS THE FOUNDER'S OWN RENDER, supplied 2026-12-04, with its
 * own light background intact and a picture frame built around it. Two
 * passes at lifting her off that background failed for a reason that is
 * worth recording: her glow, the butterflies and the lit blooms are soft
 * warm light values, and so is the ground behind them, so no key wide
 * enough to remove the ground leaves the effects standing.
 *
 * It arrived as 19.3 MB of HEVC; it ships as 1.2 MB of H.264. The
 * transcode is not optional — Chrome and Firefox do not play HEVC.
 *
 * The poster is frame 0 of that same clip, so the two are identical at
 * t=0 and the swap is invisible. It is also the entire hero for anyone
 * who asked for reduced motion, so it has to stand alone — it does.
 *
 * THE -01 SUFFIX IS LOAD-BEARING. Both files are served from public/ with
 * long cache lifetimes, and this page has already been bitten once by
 * overwriting an asset in place and getting the old bytes back for hours
 * (the dryad silhouette, earlier the same day; here the browser kept
 * serving a superseded 1,192,281-byte cut after the file on disk had
 * changed). When the art changes, bump the number — never overwrite. */
export const CANOPY_HERO_VIDEO = {
  /** The clip as rendered, background and all, inside the frame.
   *
   *  1.2 MB, H.264, 1280x720, 10s. It autoplays, so every visitor pays
   *  its weight; the 4 MB ceiling stands. Do NOT ship HEVC: the source
   *  was HEVC and Chrome and Firefox will not play it. */
  src: "/canopy/dryad-loop-01.mp4",
  /* FRAME 0 OF THE CLIP ITSELF, not the separate still. The brief asks
     for the first frame as the poster and it is also the only way the
     swap is invisible: poster and video are the same pixels at t=0, so
     nothing shifts when the video fades in. Keyed and composited on the
     same #0B0D0C ground. 122 KB. */
  poster: "/canopy/dryad-poster-01.jpg",
  /** Decorative in the strict sense: the headline below carries the
   *  meaning, and a screen reader announcing a looping silhouette on every
   *  pass would be noise. The poster's own alt covers the still. */
  alt: "The Canopy dryad, a garden guide character, shown in silhouette with a crown of ginkgo leaves and fern fronds and a long skirt of woven roots. Her face is not shown.",
} as const;

export const CANOPY_HEADLINE = "Every plant has a story. Let's start yours.";

export const CANOPY_SUBLINE =
  "Snap one photo, and your plant's story begins.";

/** The hero's one button. Points at the list that already exists rather
 *  than opening a second one — see CANOPY_CLOSING. */
export const CANOPY_CTA = { label: "Save me a spot", href: "/products#waitlist" };

/* ── The rows ────────────────────────────────────────────────────
 * One feature per row, in the founder's order, alternating sides down the
 * page. `side` is the side the ART sits on at md and up; below that every
 * row stacks image-then-text regardless.
 *
 * `frame` picks the shape:
 *   phone  — an app screen in a phone frame, 9:16
 *   strip  — a wide band of art, 21:9, unframed
 *   figure — a cut-out illustration, 4:5, unframed and feathered
 *
 * NOT EVERY ROW IS A PHONE, and the brief's "the still in a phone frame"
 * is followed for the four rows that are actually app screens. The growth
 * stages are a 21:9 row of three sprites — in a 9:16 phone frame
 * `object-cover` would throw away two thirds of its width and take the
 * outer two plants with it. The dryad is a figure cut against alpha; a
 * phone frame would put a crisp bordered rectangle around something whose
 * whole point is that it has no edge. Both are deviations from the brief,
 * both are deliberate, and both are reversible by changing one word here.
 */
export type Row = {
  key: string;
  heading: string;
  body: string;
  side: "left" | "right";
  frame: "phone" | "strip" | "figure";
  art: PreviewArt;
  /** Renders a small "Coming next" chip above the heading. */
  comingNext?: boolean;
  /** Rows sharing a band id render SIDE BY SIDE as one collage instead of
   *  one under another, each still keeping its own heading and body.
   *
   *  This exists because of a measurement, not a taste. A 9:16 still is
   *  capped at 300px so it reads as a handset rather than a poster, but
   *  the column it sat in was 558px wide and the copy beside it ran 145px
   *  tall against a 531px picture — 260px of empty to the side and some
   *  360px of empty below, repeated down the page, with a 160px gap
   *  between each one. The three app screens are one thought anyway
   *  (point it, confirm it, read it), so they are one band.
   *
   *  Only consecutive rows group. A band id reused further down the list
   *  makes a second band rather than reaching back for the first. */
  band?: string;
};

export const CANOPY_ROWS: Row[] = [
  {
    key: "snap",
    band: "steps",
    heading: "Snap a plant",
    body: "Point your camera at anything green and press the big gold button. That is the whole of it.",
    side: "left",
    frame: "phone",
    art: {
      /* Delivered 2026-12-05 at 1125x2000, which is exactly 9:16, so it
         fills the frame with no crop. The blank pills are deliberate:
         real type goes over them rather than into the image, and on
         this dark smoked glass that type is cream, not forest.
         Second pass. The first was a bright, light-glass room with a
         palm, made before UI Kit v0.3 introduced the dark-first rule.
         This one follows the kit: dark smoked glass, basil, golden
         hour. Basil matters — the kit names one plant on purpose so
         leaf shape and colour hold across every screen. */
      src: "/canopy/step-camera.webp",
      alt: "The Canopy camera screen: a basil plant on a sunlit windowsill, framed by gold scanning brackets, with the identification result on a glass panel below.",
      slot: "Step 1 — the camera screen, framed on a potted plant. 9:16.",
      ready: true,
    },
  },
  {
    key: "confirm",
    band: "steps",
    heading: "Say yes, or set us straight",
    /* The brief's rule, load-bearing: the app offers, the user decides.
       Nothing here says Canopy got it right. */
    body: "We'll tell you what it is, and add it to the garden you're growing. Get it wrong and you can put us right. It is your garden.",
    side: "right",
    frame: "phone",
    art: {
      /* Delivered 2026-12-08, generated against step-camera.webp as a
         reference rather than from prose alone — which is what carries
         the same basil, the same gold-leaf terracotta pot, the same
         windowsill and brass mister across from step one. The three
         steps are read in sequence as the visitor scrolls, so any drift
         between them is visible in a way it would not be on separate
         pages.

         TWO BUTTONS OF EQUAL SIZE, deliberately. The brief's rule is
         that the app offers and the user decides, and a wide "accept"
         beside a small "correct" would say the opposite of the body
         copy sitting next to it. */
      src: "/canopy/step-confirm.webp",
      alt: "The Canopy name-confirmation screen: a basil plant on a sunlit windowsill behind a glass panel, with an accept button and a correct button below it.",
      slot: "Step 2 — the name-confirm screen, with accept and correct. 9:16.",
      ready: true,
    },
  },
  {
    key: "care",
    band: "steps",
    heading: "Find out what it likes",
    /* Watering, light, soil, companions — all cultivation. No edible, no
       medicinal, no health. That line is not negotiable on this page. */
    body: "How much water, how much sun, what sort of soil, and which neighbours it gets along with. One card, short enough to read while you are still standing in the garden. Then it joins your plot.",
    side: "left",
    frame: "phone",
    art: {
      /* Delivered 2026-12-08, second pass, against step-camera.webp as a
         reference like step two.

         THE FOUR BARS ARE FLAT AND IDENTICAL, AND THAT IS THE WHOLE
         POINT OF THE SECOND PASS. The first came back with them drawn as
         progress meters — each filled to a different length inside an
         outlined track — which reads as watering 70%, light 85%, soil
         60%. Canopy has no such scoring, and this is the one row on the
         page claiming to be v1 rather than sitting behind a "coming
         next" chip, so a meter here would be advertising a feature that
         does not exist. The body copy beside it says these are facts you
         read at a glance, not gauges you fill. Any future regeneration
         of this slot has to keep "no progress bars, no meters, no
         gauges" in the negatives.

         NO SEED BADGE EITHER, deliberately, though the original prompt
         doc asks for one. Seeds are still an open v1 decision — it is
         the reason the watering row below ships behind a chip and
         describes the check-in rather than the currency.

         FOUR ROWS IS A TEASER, NOT THE PROFILE. The founder's note
         (2026-12-08): each plant profile in the app will carry a
         significant amount of information for the user, and this
         simplified version is fine for the website. So nobody should
         "correct" this card later by packing the real profile into it —
         the four rows are the four the body copy names, and the point of
         a preview is to show the shape of the thing rather than its
         contents. */
      src: "/canopy/step-profile.webp",
      alt: "A Canopy care profile card: a basil plant above four rows marked with a water drop, a sun, a mound of soil and two leaves, for watering, light, soil and companion planting.",
      slot: "Step 3 — a care profile card: water, light, soil, companions. 9:16.",
      ready: true,
    },
  },
  {
    key: "stages",
    band: "tend",
    heading: "Your garden, drawn by hand",
    body: "Every plant in Canopy is drawn by one pair of hands, and every single one of them grows. Look after it and it moves through three stages, so a plot somebody has loved looks nothing like a plot that got forgotten.",
    side: "right",
    frame: "strip",
    art: {
      /* Delivered 2026-12-08.
       *
       * PAINTED, NOT PHOTOGRAPHED, AND THAT IS NOT AN INCONSISTENCY.
       * The three app screens above are photoreal; this one is
       * hand-painted, and the heading is the reason. A plant identifier
       * shows you a PHOTOGRAPH of the real plant in front of you — that
       * is what the camera and the care card are. The plot renders those
       * same plants as drawn sprites. So "Your garden, drawn by hand"
       * describes a different surface of the app, not a different
       * decision about style, and the two registers on this page are the
       * product rather than a missed asset. Anyone regenerating this slot
       * must keep it painted; a photoreal strip here would contradict the
       * sentence printed beside it.
       *
       * BASIL, NOT THE TOMATO the original prompt names. The kit fixes
       * one plant on purpose so leaf shape and colour hold across every
       * slot, and the 25-plant starter list is still a Phase 0 decision —
       * drawing a tomato would be guessing at it.
       *
       * The spacing is not even in the file: the seedling sits further
       * left than the two pots, with a gap beside it. Checked in the
       * frame and it does not show — the shared ground line carries the
       * three together and the band is wide enough that the gap reads as
       * the time between stages. Noted rather than re-run, because this
       * is a teaser rather than the finished strip (founder,
       * 2026-12-08).
       *
       * Framed, unlike the dryad: this is a rectangular composition with
       * its own edges, and the bordered lift is what stops a 21:9 image
       * from looking like it bled off the page. */
      src: "/canopy/stages.webp",
      alt: "One hand-drawn basil plant shown three times, as a seedling in bare soil, part-grown in a terracotta pot, and mature and bushy in the same pot.",
      slot: "Growth stages — one plant as seedling, growing and mature, side by side. 21:9.",
      ready: true,
    },
  },
  {
    key: "watering",
    band: "tend",
    heading: "Water it, and say so",
    /* SEEDS ARE NOT NAMED IN THE BODY COPY, and that is the point. The
       Plan Summary lists "are Seeds in v1?" as an open decision and says
       the preview art showing Seeds must either be added to v1 or labelled
       "coming next". So the row ships behind the chip and the copy
       describes the check-in, which is v1, rather than the currency, which
       is undecided. canopy-decisions.ts · CANOPY_SEEDS_IN_V1 swaps in the
       line below when that question is answered. */
    body: "Water it, feed it, check in, and watch your garden grow with you.",
    side: "left",
    frame: "phone",
    comingNext: true,
    art: {
      /* Delivered 2026-12-08, against step-camera.webp like the other
         app screens.
       *
       * NO SEEDS IN THE PICTURE, matching the body copy above. The
       * original prompt for this slot pairs watering WITH the currency
       * and carries the dryad as a third reference; both are out. Seeds
       * are undecided, so "no coins, no currency symbols" is in the
       * negatives, and the dryad is shown on this page only as the
       * silhouette in the row below — once, deliberately, and not
       * regenerated.
       *
       * The brass disc is a BUTTON, not a token: it carries a water-drop
       * icon and matches the brass shutter on the camera screen, which is
       * what keeps a round gold object from reading as money. If this is
       * ever regenerated, that icon is what does the work. */
      src: "/canopy/watering.webp",
      alt: "The Canopy watering check-in screen: a basil plant on a sunlit windowsill above a round brass button marked with a water drop, and a row of dots recording past waterings.",
      slot: "Watering check-in — one plant, the water action, the record of it. 9:16.",
      ready: true,
    },
  },
  {
    key: "dryad",
    heading: "Meet the dryad",
    body: "A garden guide, grown from the ground up. She will nudge you towards whatever is looking thirsty, and tell you things about your plants you would not have thought to ask.",
    side: "right",
    frame: "figure",
    comingNext: true,
    /* Phase 1 of the character: grounded, no legs, her waist flowing into a
       long skirt of woven roots. docs/canopy-art-plan.md holds the two
       phases and the floor-length rule that lets cosmetics survive the
       growth.

       A SILHOUETTE, NOT A CROPPED REVEAL. An earlier pass cropped her face
       out of frame instead, because a flat fill of the reference art reads
       as a dome — her crown runs into her hair and then into her shoulders
       with no break anywhere. Two changes fixed it: holding her arms away
       from her body, which puts background between arm and ribs, and pulling
       her roots into a skirt, which moved her widest point off her hem and
       back onto her shoulders. That is the gate for any future dryad image —
       widest at the shoulders, arms or crown, never at the hem.

       PNG, not JPG — she is cut out, so the page's own ground shows through
       and she sits on the band rather than inside a rectangle.

       SHE NOW SITS ON CREAM, NOT BLACK. The founder chose black for the old
       teaser card, measured: her fill #1e4c21 is DARKER than the green band
       and dissolved into it, and lighter than #0B0D0C so she read as a solid
       figure there. On the cream ground this page now runs she is darker
       than the ground again, which is the classic silhouette reading — but
       her gold rim tracery, which was what carried her on black, has far
       less to push against. Worth the founder's eye before this ships. */
    art: {
      src: "/canopy/dryad-skirt.png",
      alt: "A silhouette of the dryad, a garden guide character: a figure with a crown of ginkgo leaves and fern fronds, arms open, her waist flowing into a long skirt of woven roots. Her face is not shown.",
      slot: "Dryad teaser — a silhouette, grounded, arms open. Not the full character.",
      ready: true,
      unframed: true,
    },
  },
];

/** Swapped into the watering row's body when Seeds are settled for v1. */
export const CANOPY_SEEDS_BODY =
  "Water it, feed it, check in, and watch your garden grow with you. Looking after the real plant is what earns Seeds.";

/* ── The closing band ────────────────────────────────────────────
 * ONE LIST, NOT TWO. Every Viridian box connects to Canopy, so the
 * waitlist for the box is the list for the app, and that form already
 * carries a Canopy opt-in with its own consent record (nm-api migration
 * 048). A second signup here would split an audience nobody has yet and
 * create a second place consent has to be honoured. The brief allows
 * either a form or a button; this is why it is the button. */

export const CANOPY_CLOSING = {
  line: "Coming early 2027. Leave your email to learn more, and we'll let you know when the garden gate opens.",
  cta: { label: "Save me a spot", href: "/products#waitlist" },
  note: "Every Viridian box connects to Canopy, so one list covers both. No need to put your name down twice.",
};

/* ── Kept, not rendered ──────────────────────────────────────────
 * The 2026-12-03 page's feature lists. The rebuild shows features as rows
 * instead, so nothing below is on the page today. Kept rather than
 * deleted, on this file's standing rule: a dropped feature is easier to
 * restore than to remember. */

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
 * they appear nowhere.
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

export type Teaser = {
  name: string;
  description: string;
  art?: PreviewArt;
};

export const CANOPY_CLASSROOMS: Teaser = {
  name: "Canopy for classrooms",
  description:
    "A version for schools and districts, so a whole class can grow one garden together. Coming next.",
};

/**
 * The Canopy app icon.
 *
 * Supplied by the founder 2026-12-11 as the app's own mark. The drawing
 * is the dryad and a fern crozier curled together into a C, gold line
 * art on deep green — the same character the hero shows in silhouette,
 * reduced to a mark.
 *
 * IT CARRIES ITS OWN GROUND, which decides where it can go. The art is
 * a filled square of deep green, not a transparent mark, so it reads as
 * an icon tile rather than an ornament and it cannot be laid over the
 * page's cream or black the way a knocked-out mark could. That is why it
 * sits in the closing band, rounded, as an icon — and not, for instance,
 * behind the headline.
 *
 * NOT IN THE HERO, which already leads with the dryad loop. Two
 * drawings of the same character stacked above the headline would halve
 * the attention each one gets and push the headline off the fold on a
 * phone — the one thing the hero's own comment says it is arranged to
 * avoid. At the foot of the page the mark has no competition and lands
 * where the decision is made, next to the join button.
 *
 * The -01 suffix is load-bearing for the same reason it is on the hero
 * video: public/ is served with long cache lifetimes and this page has
 * already been bitten by overwriting an asset in place. When the mark
 * changes, bump the number — never overwrite.
 */
export const CANOPY_APP_ICON = {
  src: "/canopy/app-icon-01.webp",
  /* 1024 square at source, drawn at 88. Described rather than called a
     logo: a screen reader saying "logo" tells somebody nothing about
     what is on the page. */
  alt: "The Canopy app icon: a dryad and a curled fern frond drawn together as a letter C, in gold line art on deep green.",
} as const;

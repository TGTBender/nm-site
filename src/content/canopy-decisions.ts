/**
 * Canopy page — the questions still open, in one file.
 *
 * SOURCE: "Canopy and Viridian page updates: brief for the web build"
 * (2026-12-03), its "Decisions for you" list, read against the scope table
 * in the Canopy v1 Plan.
 *
 * WHY THESE ARE FLAGS RATHER THAN CHOICES I MADE
 *
 * Every one of them changes what the page PROMISES, not how it looks, and
 * the brief is explicit that nothing goes live without the founder's
 * approval. Guessing at a promise is the one move a page built on claims
 * discipline cannot make — so each question sits here unanswered, the page
 * reads the flag, and answering it is one line in one file.
 *
 * EVERY DEFAULT IS THE POSITION THAT CLAIMS LESS. The page built from the
 * flags as they stand is publishable on its own terms: it says nothing it
 * cannot support. Turning a flag on is what adds a promise.
 *
 * Related: content/canopy.ts holds the copy these gate.
 */

/**
 * Does v1 let someone point a camera at a plant?
 *
 * THIS ONE BLOCKS TWO SECTIONS. The brief makes "snap a plant, confirm its
 * name, get its care profile" the hero and section 2 — the lead promise of
 * the page. The v1 Plan's scope table puts the photo path on the far side
 * of the v1/v2 line:
 *
 *   v1 · Photo-to-sprite — "Internal tool: you generate, review and
 *        approve the starter library"
 *   v2 · Photo-to-sprite — "Open to users: a photo identifies the plant,
 *        the generator draws it if it's new"
 *
 * Identifying a plant and drawing a new sprite for one are two different
 * steps, and v1 plainly ships the second internally. Whether it ships the
 * FIRST — a camera matching against the starter library — is the part
 * neither document settles.
 *
 * While this is false the three-step section does not render and the hero
 * says nothing about a camera. If the answer turns out to be no, that
 * section needs rewriting rather than unhiding: "choose your plant from the
 * library, then plant it" is a different story from "snap a photo".
 */
export const V1_HAS_CAMERA: boolean = false;

/**
 * Keep the batch lookup on the Canopy page?
 *
 * It is on no line of the v1 plan, and the product that actually does
 * traceability shipped months ago at clients.naturesmastermind.org. The
 * brief's own fallback is to demote it to a "coming later" line or move it
 * to the Viridian page.
 *
 * False renders it as one sentence in the "Made by Nature's Mastermind"
 * band — no section, no sample panel. True restores the full lab-panel
 * screen. Moving it to the Viridian page instead is a separate change: it
 * would be a new claim on a page that currently makes none.
 */
export const CANOPY_SHOWS_BATCH_LOOKUP: boolean = false;

/**
 * Keep Nutrient guides and Community as "coming later", or drop them?
 *
 * Neither appears on v1 OR v2 in the plan, so "coming later" would be a
 * promise with no slot behind it. False drops them from the page; the copy
 * stays in CANOPY_LATER so restoring them is this flag alone.
 */
export const CANOPY_SHOWS_LATER_FEATURES: boolean = false;

/**
 * Is Canopy included with the Viridian box?
 *
 * Pricing and bundling, which nothing in the plan touches. False uses the
 * brief's own stand-in — the two work together — on the Viridian tie-in
 * band. True says the box comes with Canopy.
 *
 * NOTE, because it is easy to miss: the live Canopy page already says
 * "Every Viridian box will connect to Canopy" twice, in the hero and in
 * the waitlist band. That copy predates this brief and is left alone.
 * "Connects to" is weaker than "comes with", but it is still a claim about
 * the two products, and it is already published.
 */
export const CANOPY_INCLUDED_WITH_BOX: boolean = false;

/**
 * Show the dryad as a teaser now, or hold it?
 *
 * The plan has the dryad out of the app for v1 with social shorts allowed
 * to start, so a silhouette labelled "coming next" is consistent with it.
 * Held anyway until the founder says so — a character is the kind of thing
 * a person wants to reveal on their own timing.
 *
 * Blocked on art either way: the teaser needs the cropped reveal from the
 * reference set.
 */
export const CANOPY_SHOWS_DRYAD: boolean = false;

/**
 * Add the schools and districts line now?
 *
 * "Request a briefing" makes no claim about student data or school
 * compliance, so it clears the brief's rule about waiting for counsel, and
 * the plan carries a district pricing section. Still the founder's call,
 * since it opens a conversation someone has to be ready to have.
 */
export const CANOPY_SHOWS_SCHOOLS_LINE: boolean = false;

/**
 * Has the preview art landed?
 *
 * The brief asks for six visuals drawn from the reference set, which did
 * not exist when this was built. While this is false every image slot
 * renders a labelled frame naming the art that belongs in it, so the page
 * can be reviewed for structure and copy before a single sprite exists.
 *
 * Turning it on means: drop the files into public/canopy/ under the names
 * in content/canopy.ts, set this true, and check the page.
 */
export const PREVIEW_ART_READY: boolean = false;

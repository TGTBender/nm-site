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
 * Does v1 let someone point a camera at a plant? YES — settled 2026-12-04.
 *
 * Two documents answer it and they agree:
 *
 *   Canopy Plan Summary (2026-12-04), v1 scope item 1 — "Plant photo ID:
 *   Pl@ntNet as the main identifier, Plant.id as backup."
 *
 *   Canopy Launch Scope · Feature Selection (2026-11-17), Launch list —
 *   "Scan to identify a plant", with the founder's note: "We will be
 *   leaning on pre-existing data banks."
 *
 * THIS WAS FALSE UNTIL TODAY, on the strength of a PHOTO-TO-SPRITE row in
 * the build plan that sits in v2. That was the wrong read. Identifying a
 * known plant and drawing a new sprite for an unknown one are different
 * features, and only the second waits for v2 — which the note below this
 * one said, before resolving it the cautious way anyway.
 *
 * True renders the three-step section and unholds three image slots:
 * step-camera, step-confirm and step-profile in content/canopy.ts.
 *
 * The flag stays rather than being deleted. It is still the single switch
 * that holds the page's lead promise, and a promise worth making is worth
 * being able to withdraw in one line.
 *
 * Note what this does NOT turn on: the copy never claims the app got the
 * name right. The user confirms it. That rule comes from the brief, not
 * from this flag, and it survives the flag either way.
 */
export const V1_HAS_CAMERA: boolean = true;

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
 * ON as of 2026-12-04, by the founder, with the art in hand.
 *
 * The dryad is v2 per the Canopy Plan Summary, so a silhouette labelled
 * "coming next" is consistent with the plan. The card shows phase 1 of the
 * character and nothing more: no face, no skin, no colouring, no chest
 * bloom. The full design stays private until the reveal, which is the
 * founder's to time.
 */
export const CANOPY_SHOWS_DRYAD: boolean = true;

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

/**
 * Is there a dryad video to put at the top of the page?
 *
 * YES, as of 2026-12-04 — the founder's own render, "Short Preview of
 * Dryad", supplied that afternoon and processed before it was served.
 *
 * A NOTE ON WHAT THIS FLAG NOW MEANS. It no longer guards an absent
 * file; it guards a PROCESSED one. The source cannot be dropped into
 * public/ as it came: it was 19.3 MB of HEVC on a warm cream ground, and
 * HEVC does not play in Chrome or Firefox. What ships is keyed to pure
 * black and transcoded to H.264 at 1.1 MB. docs/canopy-art-plan.md has
 * the exact ffmpeg recipe, so the next clip can be put through the same
 * mill rather than reverse-engineered.
 *
 * Setting this false returns the hero to the poster alone, which is a
 * complete hero — it is also exactly what anyone with reduced motion
 * sees, so it is never an untested path.
 *
 * THE EARLIER REJECTED CLIP is a separate thing and stays rejected: the
 * Gen-4.5 run that lit her as a fully rendered character and flared her
 * hem wider than her shoulders. The founder's own render replaces it.
 */
export const CANOPY_HERO_VIDEO_READY: boolean = true;

/**
 * Are Seeds in v1?
 *
 * OPEN — and it is the founder's own open decision, listed in the Canopy
 * Plan Summary (2026-12-04): "are Seeds in v1? The preview art shows Seeds
 * earned from watering, but the plan doesn't place Seeds in v1. Either add
 * them to v1 or label that image 'coming next'."
 *
 * False takes the second option exactly as written: the watering row
 * carries a "Coming next" chip and its copy describes the check-in, which
 * is v1, without naming the currency, which is not. True drops the chip and
 * swaps in CANOPY_SEEDS_BODY, which names Seeds.
 *
 * The cautious default is not a guess about the product — it is the only
 * position that does not promise a currency the plan has not placed.
 */
export const CANOPY_SEEDS_IN_V1: boolean = false;

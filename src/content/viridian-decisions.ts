/**
 * The Viridian page — what is held, and what it is waiting for.
 *
 * SOURCE: "Canopy and Viridian page updates: brief for the web build"
 * (2026-12-03).
 *
 * The Canopy-with-the-box question lives in content/canopy-decisions.ts
 * (CANOPY_INCLUDED_WITH_BOX) because it is a claim about Canopy, and it
 * changes copy on both pages.
 */

/**
 * Has AgriTech confirmed?
 *
 * [AGRITECH SHOUT-OUT: HOLD UNTIL BRANDING IS CONFIRMED]
 *
 * The strip renders NOTHING while this is false — no name, no logo, no
 * placeholder a screenshot could escape with. The brief lists four things
 * needed before it goes up, and all four are theirs to give:
 *
 *   1. Approved logo files.
 *   2. The exact name and the wording they want.
 *   3. Whether "exclusive dealer" or "in partnership with" is the phrasing
 *      they allow — these are not interchangeable and only they can say.
 *   4. Their OK to link to them.
 *
 * Note that the Viridian copy has carried a "no AgriTec credit" rule since
 * 2026-10-27, so this is a long-standing hold, not a new one. Turning this
 * on also needs AGRITECH_PARTNER below filled in from what they send —
 * never from what anyone remembers.
 */
export const AGRITECH_CONFIRMED: boolean = false;

/**
 * Filled in from AgriTech's own approved material, and from nothing else.
 *
 * Left empty on purpose. A plausible name sitting here is exactly the kind
 * of thing that survives a review and ships, so there is nothing to find.
 */
export const AGRITECH_PARTNER: {
  /** Their name, spelled as they spell it. */
  name: string;
  /** "In partnership with" or "Exclusive dealer" — their words, their call. */
  relationship: string;
  /** A file in public/, from the files they approve. */
  logo: string;
  /** Omit entirely unless they have said yes to being linked. */
  href?: string;
} | null = null;

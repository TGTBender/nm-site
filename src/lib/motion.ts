import { useReducedMotion } from "framer-motion";

/**
 * Shared motion values.
 *
 * easeOutQuart is the site's one curve and mirrors --ease-out-quart in
 * globals.css — keep the two in step. It lived in five page components
 * independently, which meant changing the curve in one silently desynced
 * the others.
 */
export const EASE: [number, number, number, number] = [0.165, 0.84, 0.44, 1];

/**
 * The standard section reveal. Distances stay small on purpose: the point
 * is to feel authored, not to announce itself.
 */
export const reveal = (delay = 0) =>
  ({
    initial: { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-80px" },
    transition: { duration: 0.75, ease: EASE, delay },
  }) as const;

/**
 * `reveal`, but still for anyone who asked for less motion.
 *
 * WHY A HOOK AND NOT A FIX INSIDE `reveal`. framer-motion's
 * `useReducedMotion` is a hook, so it cannot be called from the plain
 * function above, and `reveal` is used by five page components that each
 * animate on a schedule of their own. Converting them all is a change to
 * five pages; this adds the capability without touching any of them.
 *
 * KNOWN GAP, stated rather than hidden: the other five pages still animate
 * under `prefers-reduced-motion: reduce`. Only the Canopy page uses this
 * hook today. Converting the rest is a small, separate pass.
 *
 * The reduced branch returns a settled state rather than no props at all —
 * the element must end up opaque and in place, and simply dropping
 * `whileInView` would leave it at the initial opacity 0 forever.
 */
export function useReveal() {
  const still = useReducedMotion();
  return (delay = 0) =>
    still
      ? ({
          initial: { opacity: 1, y: 0 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true },
          transition: { duration: 0 },
        } as const)
      : reveal(delay);
}

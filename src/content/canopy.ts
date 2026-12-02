/**
 * Canopy — page content.
 *
 * CONSUMER ONLY, as of 2026-12-02. This described "two audiences sharing
 * one app: consumer first, then trade", and the page built on it sold a
 * trade dashboard — reorders against a locked rate, supersack delivery
 * windows, a cadence and spec-match report.
 *
 * That product exists and is not this one. It is live at
 * clients.naturesmastermind.org, and describing it here as something still
 * in build both undersold what shipped and promised that Canopy would do
 * it. Canopy is the garden companion.
 *
 * CLAIMS DISCIPLINE:
 *  - No tier prices. Plans are not settled and the DTC decision record
 *    explicitly keeps prices off customer-facing material.
 *  - The app runs on mock data with no authentication yet, so nothing here
 *    describes live accounts, logins or syncing as though they already work.
 *    "In build" is stated plainly rather than implied.
 *  - The delivery tracker is designed to sync from Jetty, which does not
 *    exist yet. Written as intent, not capability.
 */

export type Feature = { name: string; description: string };

export const CANOPY_HOME: Feature[] = [
  {
    name: "Garden book",
    description:
      "A journal for what you planted, when, and what happened next.",
  },
  {
    name: "Care tracking",
    description: "Watering, feeding and the rhythm each plant actually wants.",
  },
  {
    name: "Plant encyclopedia",
    description: "A reference you can read without a horticulture degree.",
  },
  {
    name: "Nutrient guides",
    description: "What to give, how much, and when to stop.",
  },
  {
    name: "Community",
    description: "The people growing the same things, a few weeks ahead of you.",
  },
];

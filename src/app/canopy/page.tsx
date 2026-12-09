import type { Metadata } from "next";

import { CanopyPage } from "@/components/CanopyPage";
import { OG_IMAGE } from "@/lib/og";

/**
 * Canopy — the garden companion.
 *
 * A PREVIEW OF v1, as of the brief of 2026-12-03. This was a status page:
 * "in build", "launches with first deliveries", and a batch lookup that is
 * on no line of the v1 plan. It now shows the app — garden plots of
 * hand-drawn plants, the garden book, the care reminders — under a Preview
 * label with an early-2027 window.
 *
 * CONSUMER ONLY (founder, 2026-12-02). The trade portal this page once
 * sold as forthcoming is live at clients.naturesmastermind.org.
 *
 * WHAT IS STILL HELD. Two sections and all six preview images are gated in
 * content/canopy-decisions.ts, each flag carrying the question it waits on.
 * The page is coherent with every flag off; nothing here claims a
 * capability the v1 plan does not carry.
 *
 * A server component so the route can export metadata; the page body is
 * client-side and lives in components/CanopyPage.
 */
export const metadata: Metadata = {
  title: "Canopy",
  description:
    "A pocket companion for your garden. It remembers what you planted, tells you what each one is after, and draws the whole plot by hand. A preview — Canopy opens early 2027.",
  alternates: { canonical: "/canopy" },
  openGraph: {
    url: "/canopy",
    images: [OG_IMAGE],
    title: "Canopy · Nature's Mastermind",
    description:
      "Get to know every plant you own. Then watch it grow. A preview — Canopy opens early 2027.",
  },
};

export default function Canopy() {
  return <CanopyPage />;
}

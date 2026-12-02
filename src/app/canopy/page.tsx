import type { Metadata } from "next";

import { CanopyPage } from "@/components/CanopyPage";
import { OG_IMAGE } from "@/lib/og";

/**
 * Canopy — the garden companion.
 *
 * CONSUMER ONLY (founder, 2026-12-02). This page used to sell "one app,
 * two sides", the second being an account portal for the trade. That
 * portal is not forthcoming — it is live at clients.naturesmastermind.org
 * — so the claim undersold a shipped product and promised Canopy would
 * duplicate it.
 *
 * A server component so the route can export metadata; the page body is
 * client-side and lives in components/CanopyPage.
 *
 * The page states plainly that the app is still in build. For a product
 * whose pitch is traceability, implying capability it does not have yet
 * would undercut the thing it is selling.
 */
export const metadata: Metadata = {
  title: "Canopy",
  description:
    "A garden companion for the people growing things — a garden book, care tracking and plant reference, where the bag in your hand traces back to the lab panel for its batch.",
  alternates: { canonical: "/canopy" },
  openGraph: {
    url: "/canopy",
    images: [OG_IMAGE],
    title: "Canopy · Nature's Mastermind",
    description:
      "A garden companion for the people growing things. In build.",
  },
};

export default function Canopy() {
  return <CanopyPage />;
}

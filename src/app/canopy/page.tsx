import type { Metadata } from "next";

import { CanopyPage } from "@/components/CanopyPage";
import { CANOPY_HERO_VIDEO } from "@/content/canopy";

/**
 * The share card for this page only.
 *
 * NOT lib/og.ts's OG_IMAGE, which is a gloved hand holding a scoop of
 * biochar over a raised bed. That is the right card for the rest of the
 * site and the wrong one for a consumer garden app: anybody sharing
 * /canopy was posting a picture of an industrial soil amendment under a
 * headline about naming your houseplants.
 *
 * THE PATH IS READ OFF THE HERO RATHER THAN WRITTEN OUT. The poster
 * carries a -01 suffix on purpose — both it and the clip are served from
 * public/ with long cache lifetimes, and this page has twice been bitten
 * by overwriting an asset in place and getting the old bytes back for
 * hours, so the rule is to bump the number rather than overwrite. A
 * second hard-coded copy of the filename would survive that bump and go
 * on advertising a file that no longer exists.
 *
 * 1280x720: the poster is frame 0 of the hero clip at its native size,
 * comfortably over the 600px minimum a large summary card wants, and
 * 87 KB.
 */
const CANOPY_OG_IMAGE = {
  url: CANOPY_HERO_VIDEO.poster,
  width: 1280,
  height: 720,
  alt: CANOPY_HERO_VIDEO.alt,
} as const;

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
    "Every plant has a story. Snap one photo and we will tell you what it is, then add it to the garden you are growing. A preview — Canopy comes early 2027.",
  alternates: { canonical: "/canopy" },
  openGraph: {
    url: "/canopy",
    images: [CANOPY_OG_IMAGE],
    title: "Canopy · Nature's Mastermind",
    description:
      "Every plant has a story. Let's start yours. A preview — Canopy comes early 2027.",
  },
  /* THE TWITTER BLOCK IS WHY THE SWAP ABOVE ACTUALLY LANDS. X reads
     twitter:image in preference to og:image, and the root layout sets one
     site-wide — so without this, /canopy kept sharing the biochar scoop
     under "Bringing biochar from niche to normal" no matter what
     openGraph said. Next merges these shallowly, so naming the block here
     replaces the parent's whole of it rather than merging into it, and
     every field it needs has to be present. */
  twitter: {
    card: "summary_large_image",
    title: "Canopy · Nature's Mastermind",
    description:
      "Every plant has a story. Let's start yours. A preview — Canopy comes early 2027.",
    images: [CANOPY_OG_IMAGE.url],
  },
};

export default function Canopy() {
  return <CanopyPage />;
}

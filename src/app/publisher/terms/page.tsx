import type { Metadata } from "next";

import { LegalDocument } from "@/components/LegalDocument";
import { PUBLISHER_TERMS } from "@/content/publisher-legal";
import { OG_IMAGE } from "@/lib/og";

/**
 * Terms of Service for the Publisher app.
 *
 * openGraph is DECLARED, not inherited. Next merges metadata shallowly,
 * so a page without its own openGraph takes the root's whole object —
 * which is how the privacy notice once shared itself under a lane's
 * sales headline. A legal document posted to an app reviewer should
 * preview as what it is.
 */
export const metadata: Metadata = {
  title: "Publisher Terms of Service",
  description:
    "Terms of Service for Nature's Mastermind Publisher, the internal tool Nature's Mastermind uses to publish its own content to its own TikTok accounts.",
  alternates: { canonical: "/publisher/terms" },
  openGraph: {
    url: "/publisher/terms",
    images: [OG_IMAGE],
    title: "Publisher Terms of Service · Nature's Mastermind",
    description:
      "Terms of Service for Nature's Mastermind Publisher, an internal publishing tool.",
  },
};

export default function PublisherTermsPage() {
  return <LegalDocument doc={PUBLISHER_TERMS} />;
}

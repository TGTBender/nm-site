import type { Metadata } from "next";

import { LegalDocument } from "@/components/LegalDocument";
import { PUBLISHER_PRIVACY } from "@/content/publisher-legal";
import { OG_IMAGE } from "@/lib/og";

/**
 * Privacy Policy for the Publisher app.
 *
 * NOT the site's privacy notice, which stays at /privacy and covers
 * something else entirely — the waitlist form and the addresses people
 * send us. This one covers an internal tool that collects nothing from
 * the public. Two documents, two URLs, on purpose.
 */
export const metadata: Metadata = {
  title: "Publisher Privacy Policy",
  description:
    "Privacy Policy for Nature's Mastermind Publisher, the internal tool Nature's Mastermind uses to publish its own content to its own TikTok accounts.",
  alternates: { canonical: "/publisher/privacy" },
  openGraph: {
    url: "/publisher/privacy",
    images: [OG_IMAGE],
    title: "Publisher Privacy Policy · Nature's Mastermind",
    description:
      "Privacy Policy for Nature's Mastermind Publisher, an internal publishing tool.",
  },
};

export default function PublisherPrivacyPage() {
  return <LegalDocument doc={PUBLISHER_PRIVACY} />;
}

import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/og";

/**
 * ─────────────────────────── /robots.txt ───────────────────────────
 *
 * There was no robots.txt at all before this, which is not neutral: it
 * also meant nothing pointed a crawler at a sitemap.
 *
 * THE NOINDEX PAGES ARE NOT DISALLOWED HERE, AND THAT IS THE POINT.
 * /survey and /careers/<slug>/apply each carry a robots noindex tag.
 * Adding `Disallow` for them would stop a crawler fetching the page —
 * and a page it cannot fetch is a page whose noindex it never reads. The
 * URL can then still be indexed from an inbound link, bare, with no
 * content and no way to say no. Blocking is for things that should not
 * be CRAWLED; noindex is for things that should not be LISTED. Mixing
 * them gets you the opposite of both.
 *
 * So the only Disallow is /api/, which is a set of POST endpoints with
 * nothing to read. Nothing links to them, but a crawler that finds one
 * gets a 405 rather than a page, and that is a request worth not making.
 */
export default function robots(): MetadataRoute.Robots {
  const base = SITE_URL.replace(/\/+$/, "");
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}

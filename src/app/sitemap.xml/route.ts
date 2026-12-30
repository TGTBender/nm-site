import { sitemapEntries } from "@/lib/sitemap";

/**
 * ─────────────────────────── /sitemap.xml ───────────────────────────
 *
 * For crawlers, and for nothing else. The list it serialises lives in
 * lib/sitemap.ts, which /sitemap renders for people from the same data.
 *
 * NO <?xml-stylesheet?>, AND THAT IS A DECISION MADE ON 2026-12-29.
 * The usual trick for a readable sitemap is to point the XML at an XSL
 * stylesheet and let the browser transform it. Chrome REMOVED XSLT in
 * version 158 (17 November 2026); Firefox and Safari still have it and
 * have agreed to the removal. In a Chrome without it the stylesheet
 * does not degrade to the normal XML tree view — it degrades to a grey
 * banner reading "This document cannot be formatted using XSLT", which
 * is worse than having no stylesheet at all. Verified here against
 * Chrome 156, where XSLTProcessor is already undefined.
 *
 *   https://developer.chrome.com/docs/web-platform/deprecating-xslt
 *
 * So this file stays plain and correct, and the human view is a real
 * HTML page at /sitemap that will still work in ten years.
 *
 * WHY A ROUTE HANDLER AND NOT app/sitemap.ts. The file convention
 * cannot emit the image namespace with per-URL titles, and writing the
 * document here costs one escape function.
 */

/* A CEILING, NOT THE ANSWER. The build reports this route at five
   minutes, not sixty, and that is correct: listJobs() fetches the board
   with its own { next: { revalidate: 300 } }, and the LOWEST revalidate
   anywhere in a route sets the whole route (see
   node_modules/next/dist/docs/01-app/02-guides/caching-without-cache-components.md:191).
   So a role posted in the portal reaches this file in five minutes,
   matching the careers page itself. This number is what the route falls
   back to if that fetch ever stops setting one.

   IT MUST STAY A LITERAL. Route segment config is read by static
   analysis before any module is evaluated, so an imported constant
   builds clean, passes tsc, and then fails the production build with
   "Invalid segment configuration export detected". */
export const revalidate = 3600;

/** The five characters XML cannot carry raw. */
function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const entries = await sitemapEntries();

  const body = entries.map((e) => {
    const lines = [
      "  <url>",
      `    <loc>${esc(e.url)}</loc>`,
      `    <lastmod>${esc(e.lastModified)}</lastmod>`,
      `    <changefreq>${e.changeFrequency}</changefreq>`,
      `    <priority>${e.priority.toFixed(1)}</priority>`,
    ];
    for (const img of e.images ?? []) {
      lines.push(
        "    <image:image>",
        `      <image:loc>${esc(img.loc)}</image:loc>`,
        `      <image:title>${esc(img.title)}</image:title>`,
        "    </image:image>",
      );
    }
    lines.push("  </url>");
    return lines.join("\n");
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...body,
    "</urlset>",
    "",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      /* Fresh for an hour, servable stale for a day while it refreshes
         behind the request. A crawler should never wait on nm-api for
         this file. */
      "cache-control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}

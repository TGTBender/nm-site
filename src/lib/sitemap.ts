import { listJobs } from "@/lib/jobs";
import { SITE_URL } from "@/lib/og";

/**
 * ───────────────── what the site offers for indexing ─────────────────
 *
 * ONE LIST, TWO RENDERINGS. /sitemap.xml serialises this for crawlers
 * and /sitemap renders it for people. They must never disagree about
 * which pages exist, which is what a second hand-kept list would
 * guarantee within a month.
 *
 * WHAT IS LEFT OUT, AND WHY IT IS NOT AN OVERSIGHT:
 *
 *   · /survey and /careers/<slug>/apply both carry robots noindex. A URL
 *     in a sitemap is a request to index it, so listing a noindex page
 *     asks Google for two contradictory things and earns a warning in
 *     Search Console. They stay OUT of here and CRAWLABLE in robots.ts —
 *     a page a crawler is blocked from fetching is a page whose noindex
 *     it never reads.
 *   · /sitemap itself. Indexing the index is noise.
 *   · /_not-found, which is not a page.
 *
 * LASTMOD IS HONEST OR IT IS ABSENT. Google ignores the field on sites
 * that stamp today's date on everything every deploy — which is exactly
 * what `new Date()` here would do, claiming the privacy notice changed
 * because an unrelated page shipped. The dates below were taken from
 * each page's last commit.
 *
 *   ► KEEP THE DATE WITH THE PAGE. Change the copy on /products, change
 *     the date on its line, in the same commit. A wrong date here is
 *     worse than none: it teaches Google to stop believing the field.
 *
 * Role pages do not need that discipline — they carry the API's own
 * updated_at.
 */

export type SitemapEntry = {
  /** Absolute, as both renderings need it. */
  url: string;
  path: string;
  /** W3C date, YYYY-MM-DD. */
  lastModified: string;
  changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
  priority: number;
  /** Plain-language name, for the human page. Never sent to a crawler. */
  label: string;
  /** What the page is for, for the human page only. */
  note?: string;
  images?: { loc: string; title: string }[];
  /** Grouping on the human page. */
  group: "Main" | "Careers" | "Legal";
};

type StaticPage = Omit<SitemapEntry, "url">;

const STATIC: StaticPage[] = [
  {
    path: "/",
    lastModified: "2026-11-16",
    changeFrequency: "monthly",
    priority: 1.0,
    label: "Home",
    note: "Bringing biochar from niche to normal.",
    group: "Main",
    images: [{ loc: "/bge/scoop.jpg", title: "Nature's Mastermind biochar" }],
  },
  {
    path: "/products",
    lastModified: "2026-11-16",
    changeFrequency: "monthly",
    priority: 0.9,
    label: "Products",
    note: "What we make and who it is for.",
    group: "Main",
  },
  {
    path: "/bge",
    lastModified: "2026-11-16",
    changeFrequency: "monthly",
    priority: 0.9,
    label: "Biochar for growers",
    note: "Nurseries, landscapers and garden centers.",
    group: "Main",
    images: [{ loc: "/bge/application.jpg", title: "Biochar applied in the field" }],
  },
  {
    path: "/longevity",
    lastModified: "2026-11-16",
    changeFrequency: "monthly",
    priority: 0.8,
    label: "Longevity",
    note: "Carbon that stays put.",
    group: "Main",
  },
  {
    path: "/oil-field",
    lastModified: "2026-10-30",
    changeFrequency: "monthly",
    priority: 0.8,
    label: "Oil field",
    note: "Remediation and land reclamation.",
    group: "Main",
  },
  {
    path: "/canopy",
    lastModified: "2026-12-08",
    changeFrequency: "monthly",
    priority: 0.7,
    label: "Canopy",
    note: "The app we are building.",
    group: "Main",
  },
  /* The one fixed page whose content genuinely turns over: roles open
     and close on it. Weekly, and the highest of the secondary pages. */
  {
    path: "/careers",
    lastModified: "2026-12-17",
    changeFrequency: "weekly",
    priority: 0.8,
    label: "Careers",
    note: "Every open seat, and how we hire.",
    group: "Careers",
  },
  {
    path: "/privacy",
    lastModified: "2026-11-16",
    changeFrequency: "yearly",
    priority: 0.3,
    label: "Privacy notice",
    group: "Legal",
  },
  {
    path: "/publisher/privacy",
    lastModified: "2026-12-11",
    changeFrequency: "yearly",
    priority: 0.2,
    label: "Publisher privacy",
    group: "Legal",
  },
  {
    path: "/publisher/terms",
    lastModified: "2026-12-11",
    changeFrequency: "yearly",
    priority: 0.2,
    label: "Publisher terms",
    group: "Legal",
  },
];

/** W3C date. A value the API sends that is not a date is passed through
 *  truncated rather than rendered as "Invalid Date". */
function day(value: string): string {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value.slice(0, 10) : d.toISOString().slice(0, 10);
}

export async function sitemapEntries(): Promise<SitemapEntry[]> {
  const base = SITE_URL.replace(/\/+$/, "");
  const absolute = (p: StaticPage): SitemapEntry => ({
    ...p,
    url: base + p.path,
    lastModified: day(p.lastModified),
    images: p.images?.map((i) => ({ ...i, loc: base + i.loc })),
  });

  /* A posted role is a page worth finding. If nm-api is unreachable the
     sitemap still ships every fixed page: an incomplete sitemap is a
     small loss, a 500 at /sitemap.xml is a crawler error on a file that
     gets fetched over and over. listJobs swallows its own failures and
     answers with an empty list, so the catch is belt and braces. */
  let roles: SitemapEntry[] = [];
  try {
    roles = (await listJobs()).map((job) => ({
      path: `/careers/${job.slug}`,
      url: `${base}/careers/${job.slug}`,
      lastModified: day(job.updated_at),
      /* A role page changes when somebody edits the posting, which is
         rarely; the board above it is what signals a new opening. */
      changeFrequency: "weekly" as const,
      /* A live seat outranks a closed one. Closed roles stay listed:
         the URL still resolves, and dropping it the day a role closes
         turns a good search result into a 404 in somebody's history. */
      priority: job.status === "closed" ? 0.4 : 0.7,
      label: job.title,
      note: `${job.team} · ${job.location}`,
      group: "Careers" as const,
    }));
  } catch (err) {
    console.error("[sitemap] could not list roles; shipping the fixed pages only", err);
  }

  return [...STATIC.map(absolute), ...roles];
}

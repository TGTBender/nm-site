import type { Metadata } from "next";
import Link from "next/link";

import { sitemapEntries, type SitemapEntry } from "@/lib/sitemap";

/**
 * ───────────────────────── /sitemap ─────────────────────────
 *
 * The readable half of the sitemap, built from exactly the same list
 * lib/sitemap.ts hands /sitemap.xml. If a page is here it is offered to
 * crawlers, and the other way round — there is no second list to drift.
 *
 * THIS EXISTS BECAUSE THE XSL TRICK IS OVER. A sitemap was traditionally
 * made readable by pointing the XML at an XSL stylesheet. Chrome removed
 * XSLT in 158 (17 November 2026), so that now renders as a grey "cannot
 * be formatted" banner rather than anything useful. An ordinary HTML
 * page costs the same and cannot be deprecated out from under us.
 *
 * NOINDEX, FOLLOW. It is an index of the index; Google should walk the
 * links and not list the page. `follow` matters — this is a clean set of
 * internal links to everything worth crawling.
 */
export const metadata: Metadata = {
  title: "Sitemap | Nature's Mastermind",
  description: "Every page on naturesmastermind.org, and when each last changed.",
  alternates: { canonical: "/sitemap" },
  robots: { index: false, follow: true },
};

/* Matches /sitemap.xml: the job fetch's own five minutes wins over this,
   and it must stay a literal — see the note in sitemap.xml/route.ts. */
export const revalidate = 3600;

const GOLD = "#c9912a";
const GOLD_LIGHT = "#e2bd72";
const CREME = "#f5efe6";

/** Same order as the tabs below; Careers in the middle because it is the
 *  group that moves. */
const GROUPS = ["Main", "Careers", "Legal"] as const;

function longDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default async function SitemapPage() {
  const entries = await sitemapEntries();

  const newest = entries.reduce(
    (latest, e) => (e.lastModified > latest ? e.lastModified : latest),
    entries[0]?.lastModified ?? "",
  );
  const images = entries.reduce((n, e) => n + (e.images?.length ?? 0), 0);
  const roles = entries.filter((e) => e.path.startsWith("/careers/")).length;

  return (
    <main className="min-h-screen" style={{ background: "var(--ink)", color: CREME }}>
      {/* The green radial the careers hero uses, so this page reads as
          part of the site rather than a utility screen bolted on. */}
      <section
        className="px-6 pt-28 pb-14 sm:px-10 lg:pt-32"
        style={{
          background:
            "radial-gradient(120% 140% at 85% 0%, #0d4a37 0%, #06382b 38%, #0f1410 100%)",
        }}
      >
        <div className="mx-auto max-w-[1040px]">
          <div style={{ width: 56, height: 2, background: GOLD, marginBottom: 20 }} />
          <p
            className="text-[11px] uppercase"
            style={{ letterSpacing: "0.18em", color: GOLD_LIGHT, margin: "0 0 10px" }}
          >
            Nature&rsquo;s Mastermind
          </p>
          <h1
            className="m-0 text-[clamp(32px,6vw,58px)] leading-[1.05]"
            style={{ fontFamily: "var(--font-display)", fontWeight: 400, color: "#fff" }}
          >
            Sitemap
          </h1>
          <p
            className="mt-4 max-w-[62ch] text-[15px] leading-relaxed"
            style={{ color: "rgba(245,239,230,0.78)" }}
          >
            Every page we offer for indexing, and when each last changed. Search
            engines read the same list as{" "}
            <Link href="/sitemap.xml" style={{ color: GOLD_LIGHT }}>
              /sitemap.xml
            </Link>
            .
          </p>

          <dl className="mt-8 flex flex-wrap gap-2.5">
            <Stat n={String(entries.length)} label="Pages" />
            <Stat n={String(roles)} label={roles === 1 ? "Role page" : "Role pages"} />
            <Stat n={String(images)} label="Images" />
            <Stat n={longDate(newest)} label="Newest change" wide />
          </dl>
        </div>
      </section>

      <section className="px-6 pb-24 sm:px-10">
        <div className="mx-auto max-w-[1040px]">
          {GROUPS.map((group) => {
            const inGroup = entries
              .filter((e) => e.group === group)
              /* Priority first, then the path, so the pages that matter
                 sit at the top rather than wherever the list put them. */
              .sort((a, b) => b.priority - a.priority || a.path.localeCompare(b.path));
            if (inGroup.length === 0) return null;
            return (
              <div key={group} className="pt-10">
                <h2
                  className="text-[11px] uppercase"
                  style={{
                    letterSpacing: "0.18em",
                    color: GOLD_LIGHT,
                    fontWeight: 600,
                    paddingBottom: 12,
                    borderBottom: `1px solid ${"rgba(201,145,42,0.26)"}`,
                  }}
                >
                  {group}
                </h2>
                <ul className="m-0 list-none p-0">
                  {inGroup.map((e) => (
                    <Row key={e.path} entry={e} />
                  ))}
                </ul>
              </div>
            );
          })}

          <p
            className="mt-12 pt-5 text-[13px]"
            style={{
              borderTop: "1px solid rgba(201,145,42,0.26)",
              color: "rgba(245,239,230,0.45)",
            }}
          >
            Role pages come from the live job board, so a seat posted in the portal
            appears here within five minutes. Pages marked <em>noindex</em> — the
            founding buyer survey and the application forms — are deliberately left
            off, and this page is one of them.
          </p>
        </div>
      </section>
    </main>
  );
}

function Stat({ n, label, wide }: { n: string; label: string; wide?: boolean }) {
  return (
    <div
      className="rounded-xl px-[18px] py-3"
      style={{
        border: "1px solid rgba(201,145,42,0.26)",
        background: "rgba(255,255,255,0.025)",
        minWidth: wide ? 150 : 112,
      }}
    >
      <dd
        className="m-0 text-[26px] leading-none"
        style={{ fontFamily: "var(--font-display)", color: GOLD_LIGHT }}
      >
        {n}
      </dd>
      <dt
        className="mt-1.5 text-[10.5px] uppercase"
        style={{ letterSpacing: "0.14em", color: "rgba(245,239,230,0.5)" }}
      >
        {label}
      </dt>
    </div>
  );
}

function Row({ entry }: { entry: SitemapEntry }) {
  return (
    <li
      className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3.5"
      style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
    >
      <div className="min-w-[260px] flex-[3_1_320px]">
        <Link
          href={entry.path}
          className="text-[15px] no-underline"
          style={{ color: CREME, borderBottom: "1px solid rgba(201,145,42,0.26)" }}
        >
          {entry.label}
        </Link>
        <span
          className="ml-2.5 text-[12.5px]"
          style={{ color: "rgba(245,239,230,0.38)" }}
        >
          {entry.path}
        </span>
        {entry.note && (
          <span
            className="block text-[12.5px]"
            style={{ color: "rgba(245,239,230,0.5)", marginTop: 3 }}
          >
            {entry.note}
          </span>
        )}
      </div>

      <span
        className="flex-[1_1_112px] text-[13px] tabular-nums"
        style={{ color: "rgba(245,239,230,0.6)" }}
      >
        {longDate(entry.lastModified)}
      </span>

      <span
        className="hidden flex-[1_1_88px] text-[11px] uppercase sm:inline"
        style={{ letterSpacing: "0.08em", color: "rgba(245,239,230,0.42)" }}
      >
        {entry.changeFrequency}
      </span>

      {/* The one place a number reads faster as a shape. */}
      <span className="hidden items-center gap-2.5 sm:flex" title={`Priority ${entry.priority}`}>
        <span
          aria-hidden
          className="inline-block overflow-hidden rounded-sm"
          style={{ width: 64, height: 5, background: "rgba(255,255,255,0.1)" }}
        >
          <span
            className="block h-full"
            style={{ width: `${Math.round(entry.priority * 100)}%`, background: GOLD }}
          />
        </span>
        <span className="text-[12.5px] tabular-nums" style={{ color: "rgba(245,239,230,0.5)" }}>
          {entry.priority.toFixed(1)}
        </span>
      </span>
    </li>
  );
}

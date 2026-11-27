/**
 * Canonical origin and the default share card.
 *
 * THE ORIGIN WAS WRONG UNTIL 2026-11-16. `metadataBase` pointed at
 * https://naturesmastermind.com, which is not attached to the Vercel
 * project and does not resolve at all. Two consequences, both live:
 * every page advertised a dead host as its canonical `og:url`, and the
 * one page that declared an `og:image` resolved it against that host, so
 * the Viridian share card loaded nothing.
 *
 * IT IS NOW AN ENVIRONMENT VARIABLE, because the site is moving to
 * naturesmastermind.org and the canonical host must change at the moment
 * the domain is attached — not at the moment a deploy happens to go out.
 * A hard-coded origin means the two can disagree, and the window where
 * they do is a window where every page advertises the wrong canonical to
 * anything that crawls or shares it.
 *
 * The fallback is now the real domain. It was nm.thegreenestthumb.org
 * while that was where the site lived; leaving it there would mean a
 * deployment with the variable unset — a preview, a fresh clone, somebody
 * running it locally — quietly advertising a subdomain that is being
 * retired.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://naturesmastermind.org";

/**
 * The site-wide share image.
 *
 * Next merges `openGraph` shallowly: a page that declares its own
 * `openGraph` replaces the parent's entirely, images included. So this is
 * not inherited — every page spreads it explicitly, and a page with a
 * better image of its own passes that instead. Before this existed only
 * /products carried an image and every other page shared as a bare text
 * card.
 */
export const OG_IMAGE = {
  url: "/bge/scoop.jpg",
  width: 2000,
  height: 848,
  alt: "A gloved hand holding a scoop of biochar over a raised bed at sunset.",
} as const;

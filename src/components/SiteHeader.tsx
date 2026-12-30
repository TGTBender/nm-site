"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

import { PortalEmblem, PortalLinks } from "./PortalEmblem";
import { CANOPY_APP_ICON } from "@/content/canopy";

/**
 * The site-wide header.
 *
 * Lifted out of the home page when the site went from one page to several.
 * It owns the scroll state and the reveal-on-scroll-up behavior, so every
 * route gets them without repeating the logic.
 *
 * Navigation is route-aware: page links are constant, while in-page anchors
 * and the call to action belong to whichever route is showing. A "Get a
 * Quote" button on the Viridian page would point at the wrong funnel.
 */

type NavItem = { name: string; href: string };

const PAGES: NavItem[] = [
  { name: "The Viridian", href: "/products" },
  { name: "The BGE", href: "/bge" },
  { name: "Canopy", href: "/canopy" },
  { name: "Longevity", href: "/longevity" },
];

/**
 * In the menu, but not in PAGES, and the distinction is the point: the four
 * above are what we sell. A job is not a lane, so it goes after them —
 * somebody still deciding should meet the products before the careers page,
 * the same reasoning that puts the portal links at the foot of the menu.
 *
 * On a role page (/careers/<slug>) this still shows, because the exact-path
 * filter below only drops it on /careers itself. That is wanted: from a
 * single role, "Careers" is the way back to the board.
 */
const SECONDARY: NavItem[] = [{ name: "Careers", href: "/careers" }];

/** Anchors that only make sense while that route is on screen. */
const ANCHORS: Record<string, NavItem[]> = {
  "/bge": [
    { name: "Why it matters", href: "#why" },
    { name: "How it works", href: "#how" },
  ],
};

/**
 * Each lane converts differently, so the button belongs to the route rather
 * than the site. The landing page deliberately has none: its job is to route
 * into the four lanes, not to push one of them.
 */
const CTA: Record<string, NavItem | undefined> = {
  "/products": { name: "Join the waitlist", href: "#waitlist" },
  // The BGE is not selling yet, so its button collects interest rather
  // than asking for a quote it cannot fill.
  "/bge": { name: "Join the early list", href: "#contact" },
};

/* Signing in lives in PortalEmblem, which owns both portals' addresses and
   the rule that an undeployed one is drawn hollow rather than linked. It
   used to be a single "Client login" anchor here; there are two audiences
   now, and the bar shows both rather than guessing between them. */

/* The region claim was pulled at the founder's direction while the
   business moves from one territory to brokerage; it goes back when
   there is a territory to name again. The descriptor now says what the
   business does rather than where, which is also the landing page's
   headline. */
const DESCRIPTOR = "Bringing biochar from niche to normal";

/**
 * Routes that show a product's own mark beside the company's.
 *
 * ONE ROUTE, and the map exists so it stays that way on purpose rather
 * than by nobody having added a second. Canopy is an app with an icon of
 * its own; the other lines are products on this site and have none. A
 * mark here reads as "this page is that product", so it belongs only
 * where the product is a thing you install.
 *
 * It does NOT replace the company mark. The left cluster becomes
 * Nature's Mastermind, then the page's product — the order a breadcrumb
 * would use, because that is the relationship.
 */
const PRODUCT_MARK: Record<string, { src: string; alt: string } | undefined> = {
  "/canopy": { src: CANOPY_APP_ICON.src, alt: CANOPY_APP_ICON.alt },
};

/**
 * Routes that paint a light ground.
 *
 * The header is transparent until you scroll, so on these pages its creme
 * wordmark, gold descriptor, nav links and menu icon all sat on cream —
 * the menu icon was reported as too faint, but the whole header had the
 * same fault and the wordmark beside it was no better.
 *
 * Only the unscrolled state is affected: once the bar paints itself dark
 * the creme ink is correct again, so the ink has to follow the bar rather
 * than the route alone.
 */
const LIGHT_ROUTES = new Set(["/privacy"]);

/** Dark teal-green: 9.7:1 on the cream ground, and on-brand. */
const INK_ON_LIGHT = "#223B37";

export function SiteHeader() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const lastY = useRef(0);

  // Close the menu when the route changes, or it survives the navigation.
  // Adjusted during render rather than in an effect: setState inside an
  // effect body cascades an extra render, and this is the pattern React
  // documents for responding to a changed value.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMobileMenuOpen(false);
  }

  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 50);
      // The 8px gate ignores trackpad jitter that would otherwise make the
      // bar flicker; nothing hides until well past the fold.
      if (Math.abs(y - lastY.current) > 8) {
        setHeaderHidden(y > lastY.current && y > 260);
        lastY.current = y;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // An open menu must never ride away with the header.
  const hideHeader = headerHidden && !mobileMenuOpen;

  // The bar is painted when scrolled, and also whenever the mobile menu is
  // open — an open menu over a transparent bar left the close button on
  // bare cream, which is the same bug in the state people reach by trying
  // to fix the first one.
  const painted = isScrolled || mobileMenuOpen;
  const onLight = LIGHT_ROUTES.has(pathname) && !painted;
  const ink = onLight ? INK_ON_LIGHT : "var(--creme)";
  const inkMuted = onLight ? "var(--gold-on-light)" : "var(--gold-muted)";

  const anchors = ANCHORS[pathname] ?? [];
  const productMark = PRODUCT_MARK[pathname];
  const cta = CTA[pathname];
  const pages = [...PAGES, ...SECONDARY].filter((p) => p.href !== pathname);
  const links = [...anchors, ...pages];

  /**
   * WHY THERE IS NO DESKTOP NAV ROW ANY MORE.
   *
   * Measured on the old bar, the midpoint of the header fell INSIDE the nav
   * at every desktop width: at 1024 the logo ended at 311 and the cluster
   * began at 311, leaving no middle at all, and at 1240 — where the
   * container caps — splitting the links around the centre still left the
   * left flank 7px over while the right had 107px spare, because the logo
   * block is 321px of that flank on its own.
   *
   * A mark cannot be centred in a row that is already full. So the links
   * moved behind the menu at every width instead of being rationed, and
   * `links` now feeds only the drawer.
   */

  const mobileItemStyle = {
    fontSize: "15px",
    fontWeight: 500,
    padding: "13px 0",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
  } as const;

  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        // Constant padding. Animating padding between scroll states is a
        // layout property and forces reflow; the compact feel comes from
        // transform alone.
        padding: "16px 0",
        // Low alpha on purpose. The world background now paints the ground,
        // and a near-opaque bar in the old ink sat on top of it as a separate
        // slab. At this weight the contour field reads through the blur.
        // 0.82, not 0.62: the bar IS the ground for its own text, and over
        // a cream section a thinner scrim let the tagline drop to 3.53:1 and
        // the nav links to 2.87:1. See globals.css .nm-link.
        backgroundColor: painted ? "rgba(11,13,12,0.82)" : "transparent",
        backdropFilter: painted ? "blur(18px) saturate(140%)" : "none",
        WebkitBackdropFilter: painted ? "blur(18px) saturate(140%)" : "none",
        borderBottom: painted
          ? "1px solid rgba(255,255,255,0.07)"
          : "1px solid transparent",
        transform: hideHeader ? "translateY(-100%)" : "translateY(0)",
        transition:
          "transform 0.55s var(--ease-out-quart), background-color 0.45s var(--ease-out-quart), border-color 0.45s var(--ease-out-quart)",
        // A fixed, backdrop-blurred bar over a full-bleed image will smear on
        // some GPUs unless it owns its compositing layer.
        backfaceVisibility: "hidden",
        isolation: "isolate",
        willChange: "transform, background-color",
      }}
    >
      {/* `relative`, so the centred pendant below pins to this bar rather
          than to the fixed header. */}
      <div className="relative mx-auto flex max-w-[1240px] items-center justify-between px-6 sm:px-10">
        {/* nm-tap because the wordmark is hidden below md, leaving the
            link as a bare 32px disc on exactly the screens where it is
            hardest to hit. On a desktop the wordmark already carries it
            past 44 and max() leaves it alone. */}
        {/* ONE FLEX CHILD, not two. The bar is justify-between, so a
            second in-flow child here is not placed beside the first, it
            is spaced away from it — which put the product mark in the
            middle of the bar, on top of the centred pendant. The company
            mark and the product mark are one cluster, so they travel as
            one child. */}
        <div className="flex items-center">
        <Link
          href="/"
          className="nm-tap"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            textDecoration: "none",
          }}
        >
          <Image
            src="/nm-emblem.png"
            alt="Nature's Mastermind"
            width={32}
            height={32}
            priority
            style={{
              width: 32,
              height: 32,
              flexShrink: 0,
              /* A RING ON THE CREAM HEADER ONLY. The emblem is gold line
                 art, which has plenty of contrast on the dark ground but
                 goes faint on cream. The ring gives it an edge there. It
                 is not drawn on dark, where the artwork's own outer
                 circle is the only circle wanted. */
              ...(onLight
                ? {
                    borderRadius: "9999px",
                    border: "1.5px solid rgba(34,59,55,0.25)",
                  }
                : {}),
            }}
          />
          <div className="hidden md:block">
            <p
              style={{
                fontSize: "13px",
                fontWeight: 600,
                color: ink,
                lineHeight: 1.2,
              }}
            >
              Nature&apos;s Mastermind
            </p>
            {/* The tagline is the widest thing on the left, and between md
                and lg the bar is narrow enough that it ran 8px into the
                centred pendant. Below lg the name stays and the tagline
                waits — the mark in the middle is the thing that must not be
                crowded. */}
            {/* STOOD DOWN WHERE THERE IS A PRODUCT MARK. The note above
                is the reason: this line is the widest thing on the left
                and it already ran into the centred pendant between md and
                lg. Adding 28px beside it and keeping this would put it
                straight back there, and the mark in the middle is the
                thing that must not be crowded. */}
            {!productMark && (
              <p
                className="hidden lg:block"
                style={{
                  fontSize: "var(--text-micro)",
                  fontWeight: 500,
                  letterSpacing: "0.14em",
                  color: inkMuted,
                  textTransform: "uppercase",
                }}
              >
                {DESCRIPTOR}
              </p>
            )}
          </div>
        </Link>

        {/* THE PRODUCT'S OWN MARK, after the company's.
            OUTSIDE THE LINK ABOVE, which points at the home page: a
            Canopy icon that navigated to / would be the one destination
            it should not have. It is not a link at all — the visitor is
            already on the page it stands for, so there is nowhere for it
            to go.
            Decorative, and empty alt rather than the icon's own: the
            wordmark beside it already names the company, the page names
            Canopy in its heading, and a screen reader reading a long
            drawing description in the header of every Canopy page would
            be announcing furniture. */}
        {productMark && (
          <Image
            src={productMark.src}
            alt=""
            aria-hidden="true"
            width={28}
            height={28}
            priority
            /* md, not sm: the wordmark beside it is hidden below md, and
               between 640 and 768 this would have been a second bare disc
               next to the first with no text to say which was which. */
            className="ml-3 hidden md:block"
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              flexShrink: 0,
              /* Same hairline the closing band's tile carries, in the
                 header's own ink so it holds on either ground. */
              boxShadow: onLight
                ? "0 0 0 1px rgba(34,59,55,0.25)"
                : "0 0 0 1px rgba(255,255,255,0.15)",
            }}
          />
        )}
        </div>

        {/* THE PENDANT, TRULY CENTRED.
            Absolutely placed rather than sitting in the flex row, because
            flex can only centre it when the two flanks weigh the same, and
            they never do — the logo carries a wordmark and the right side
            carries a button. Absolute placement pins it to the bar's own
            midpoint whatever flanks it.
            It stays visible at every width: a client on a phone should not
            have to open a menu to sign in. */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
          }}
        >
          <PortalEmblem />
        </div>

        <div className="flex items-center gap-5 lg:gap-8">
          {cta && (
            <a
              href={cta.href}
              className="nm-cta hidden lg:inline-flex"
              style={{
                fontSize: "13px",
                fontWeight: 700,
                color: "#1a1a18",
                backgroundColor: "var(--gold)",
                borderRadius: "9999px",
                padding: "9px 22px",
                textDecoration: "none",
              }}
            >
              {cta.name}
            </a>
          )}

          {/* THE MENU IS UNIVERSAL. The page links live behind it at every
              width, desktop included — they were a row of five competing
              with the mark for the middle of the bar, and no arrangement of
              them left the centre free. Behind one button the bar is a
              wordmark, a pendant and a way in. */}
          {/* nm-tap: the icon is 22px in 4px of padding, so the button
              draws 30x30 and is the only way to reach any page on a
              phone. The class gives it a 44x44 target without moving the
              icon. Nothing sits within 44px of it at any width — the CTA
              beside it is gap-5 away and hidden below lg. */}
          <button
            className="nm-tap"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: ink,
              padding: 4,
            }}
          >
            {mobileMenuOpen ? (
              <X style={{ width: 22, height: 22 }} />
            ) : (
              <Menu style={{ width: 22, height: 22 }} />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            /* 0.98, not 0.92. The blur is what makes this read as glass;
               the alpha only decides how much of the page comes through it,
               and at 0.92 the hero headline was legible straight through the
               panel and crossed the menu labels. Six points buys the labels a
               clean ground and the glass still reads. */
            backgroundColor: "rgba(11,13,12,0.98)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            backfaceVisibility: "hidden",
            borderTop: "1px solid rgba(255,255,255,0.07)",
            padding: "1.25rem 1.5rem 1.75rem",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {links.map((link) =>
            link.href.startsWith("#") ? (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="nm-link"
                style={mobileItemStyle}
              >
                {link.name}
              </a>
            ) : (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="nm-link"
                style={mobileItemStyle}
              >
                {link.name}
              </Link>
            ),
          )}
          {/* The call to action still sits in the bar from lg up, so it
              appears in here only where the bar cannot hold it. Listing it
              both places on a desktop would put the same gold button a few
              inches above itself. */}
          {cta && (
            <a
              href={cta.href}
              onClick={() => setMobileMenuOpen(false)}
              className="nm-link lg:hidden"
              style={mobileItemStyle}
            >
              {cta.name}
            </a>
          )}
          {/* Last in the menu, not first. Someone reaching for a portal
              knows what they came for and will find it; someone still
              deciding should meet the lanes before a sign-in box. */}
          <PortalLinks onNavigate={() => setMobileMenuOpen(false)} />
        </div>
      )}
    </header>
  );
}

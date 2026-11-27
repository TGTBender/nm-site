"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Lock } from "lucide-react";

/**
 * The sign-in control: one entry point, two audiences.
 *
 * There are two portals behind this and they are NOT interchangeable.
 * Clients see their own deliveries, batches and locked rate; reps see many
 * accounts' leads. Putting a single "Log in" link in the header and sorting
 * people out afterwards would mean a client meeting a staff sign-in page,
 * which reads as "you are not a customer" to exactly the people who are.
 *
 * So the header asks which one before it sends anyone anywhere.
 */

/**
 * The portals' public addresses.
 *
 * Defaulted rather than env-gated, following lib/og.ts: these are stable
 * public hostnames on a domain the business owns, and an unset variable in
 * one environment should not silently remove the only way a client has to
 * sign in. NEXT_PUBLIC_PORTAL_URL still overrides it for a preview build
 * pointed at a staging portal.
 */
export const CLIENT_PORTAL_URL =
  process.env.NEXT_PUBLIC_PORTAL_URL ?? "https://clients.naturesmastermind.org";

/**
 * The agent portal, which does NOT exist yet.
 *
 * Left unset on purpose. The row still renders — reps are being told the
 * portal is coming, and a header that shows no sign of it invites "where is
 * it?" — but it renders as a disabled row with a Soon badge rather than a
 * link. A live-looking link to a host with no deployment would hand a rep a
 * DNS error and no way to tell whether they or the site is broken.
 *
 * When agents.naturesmastermind.org is deployed AND its DNS CNAME exists,
 * set NEXT_PUBLIC_AGENT_PORTAL_URL to that origin. Nothing else changes:
 * the row becomes a link, the badge disappears, and mobile follows.
 */
export const AGENT_PORTAL_URL: string | undefined =
  process.env.NEXT_PUBLIC_AGENT_PORTAL_URL;

type Destination = {
  name: string;
  blurb: string;
  href: string | undefined;
};

const DESTINATIONS: Destination[] = [
  {
    name: "Client portal",
    blurb: "Deliveries, batches and reorders",
    href: CLIENT_PORTAL_URL,
  },
  {
    name: "Agent portal",
    blurb: "Leads and accounts, for reps",
    href: AGENT_PORTAL_URL,
  },
];

/** One row: a link when there is somewhere to go, and inert when not. */
function PortalRow({
  destination,
  onNavigate,
}: {
  destination: Destination;
  onNavigate?: (() => void) | undefined;
}) {
  const body = (
    <>
      <span style={{ display: "block", minWidth: 0 }}>
        <span
          style={{
            display: "block",
            fontSize: "13.5px",
            fontWeight: 600,
            color: destination.href ? "var(--creme)" : "rgba(245,239,230,0.55)",
            lineHeight: 1.3,
          }}
        >
          {destination.name}
        </span>
        <span
          style={{
            display: "block",
            marginTop: 3,
            fontSize: "11.5px",
            fontWeight: 500,
            // 0.60, not 0.45. At 0.45 this measured 4.08:1 over the
            // popover ground (#161d17) against a 4.5 floor, and it is the
            // line that tells a rep whether a portal is theirs. 0.60 is
            // 6.2:1 and still reads as secondary to the label above it.
            color: "rgba(245,239,230,0.6)",
            lineHeight: 1.35,
          }}
        >
          {destination.blurb}
        </span>
      </span>
      {destination.href ? (
        <ArrowUpRight
          aria-hidden
          style={{
            width: 15,
            height: 15,
            color: "var(--gold-muted)",
            flexShrink: 0,
          }}
        />
      ) : (
        <span
          style={{
            flexShrink: 0,
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            fontSize: "9.5px",
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "var(--gold-muted)",
            border: "1px solid rgba(226,189,114,0.3)",
            borderRadius: "9999px",
            padding: "3px 8px",
          }}
        >
          <Lock aria-hidden style={{ width: 9, height: 9 }} />
          Soon
        </span>
      )}
    </>
  );

  const layout = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: "11px 13px",
    borderRadius: 8,
    textDecoration: "none",
    textAlign: "left",
    width: "100%",
  } as const;

  if (!destination.href) {
    // Not an anchor and not focusable. A link to nowhere is worse than no
    // link, and a keyboard user should not tab into a dead stop. The
    // aria-disabled carries the state to a screen reader, which a purely
    // visual "Soon" badge would not.
    return (
      <div
        role="menuitem"
        aria-disabled="true"
        style={{ ...layout, cursor: "default" }}
      >
        {body}
      </div>
    );
  }

  return (
    <a
      role="menuitem"
      href={destination.href}
      onClick={onNavigate}
      className="nm-portal-row"
      style={layout}
    >
      {body}
    </a>
  );
}

/**
 * The header control. Desktop gets a trigger and a popover; mobile renders
 * the rows inline, because a dropdown inside an already-open drawer is a
 * second layer to dismiss for no gain.
 */
export function LoginMenu({
  variant,
  inkLink,
  onNavigate,
}: {
  variant: "desktop" | "mobile";
  inkLink?: string | undefined;
  onNavigate?: (() => void) | undefined;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // Dismissal. Both paths matter: pointer users click away, keyboard users
  // press Escape — and Escape must put focus back on the trigger, or it
  // lands on <body> and the next Tab restarts from the top of the page.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (variant === "mobile") {
    return (
      <div style={{ paddingTop: 14, marginTop: 4 }}>
        <p
          style={{
            fontSize: "var(--text-micro)",
            fontWeight: 600,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "var(--gold-muted)",
            padding: "0 13px 8px",
          }}
        >
          Sign in
        </p>
        <div
          role="menu"
          aria-label="Sign in"
          style={{ display: "grid", gap: 2 }}
        >
          {DESTINATIONS.map((d) => (
            <PortalRow key={d.name} destination={d} onNavigate={onNavigate} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapRef} style={{ position: "relative" }}>
      {/* A bordered pill, not a gold one. Gold belongs to the lane's call to
          action; someone signing in already converted, and outbidding that
          button for their attention costs a lead to serve a client who was
          going to find this anyway. */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        className="nm-quiet"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          fontSize: "13px",
          fontWeight: 600,
          color: inkLink ?? "var(--creme)",
          background: "transparent",
          border: `1px solid ${
            inkLink ? "rgba(34,59,55,0.28)" : "var(--hairline)"
          }`,
          borderRadius: "9999px",
          padding: "8px 16px",
          cursor: "pointer",
          lineHeight: 1,
        }}
      >
        Log in
        <ChevronDown
          aria-hidden
          style={{
            width: 14,
            height: 14,
            transform: open ? "rotate(180deg)" : "none",
            transition: "transform 0.3s var(--ease-out-quart)",
          }}
        />
      </button>

      {open && (
        <div
          id={panelId}
          role="menu"
          aria-label="Sign in"
          style={{
            position: "absolute",
            top: "calc(100% + 10px)",
            right: 0,
            width: 300,
            padding: 6,
            display: "grid",
            gap: 2,
            backgroundColor: "var(--popover)",
            border: "1px solid var(--border)",
            borderRadius: 12,
            boxShadow: "0 18px 44px rgba(0,0,0,0.5)",
            // The header owns a blurred compositing layer; the panel needs
            // its own or it smears with the bar on some GPUs.
            backfaceVisibility: "hidden",
          }}
        >
          {DESTINATIONS.map((d) => (
            <PortalRow
              key={d.name}
              destination={d}
              onNavigate={() => {
                setOpen(false);
                onNavigate?.();
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

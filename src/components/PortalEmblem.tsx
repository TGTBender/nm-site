"use client";

import { useId, useState } from "react";
import { ArrowUpRight, Lock } from "lucide-react";

/**
 * The portal emblem: one seal, split down the middle.
 *
 * There are two portals and they are NOT interchangeable. Clients see their
 * own deliveries, batches and locked rate; reps see many accounts' leads. A
 * single sign-in link that guessed would sooner or later show a client a
 * staff page, which reads as "you are not a customer" to exactly the people
 * who are. So both halves are on the bar and the visitor picks.
 *
 * THE DUALITY IS CARRIED BY FILL, NOT ONLY BY COLOUR.
 *
 *   left  — clients, SOLID gold. Live, warm, the side being served.
 *   right — agents, HOLLOW. An outline and contour lines over nothing.
 *
 * That is deliberate on two counts. Colour alone cannot be the only thing
 * telling two controls apart, and the hollow half is also the honest picture
 * of the agent portal today: drawn, not yet filled in. When it ships, the
 * right half FILLS with forest green and the seal is whole — one conditional
 * fill below, and the emblem stops looking unfinished at the moment it stops
 * being unfinished.
 *
 * The contour lines on the agent half are the site's own background motif,
 * which is what keeps a second colour from reading as a different brand.
 */

/**
 * The portals' public addresses.
 *
 * Defaulted rather than env-gated, following lib/og.ts: these are stable
 * public hostnames on a domain the business owns, and an unset variable in
 * one environment should not silently remove the only way a client has to
 * sign in — which is exactly what the old NEXT_PUBLIC_PORTAL_URL gate was
 * doing to the live site.
 */
export const CLIENT_PORTAL_URL =
  process.env.NEXT_PUBLIC_PORTAL_URL ?? "https://clients.naturesmastermind.org";

/**
 * The agent portal, which does NOT exist yet, so this stays unset.
 *
 * A live-looking link to a host with no deployment hands a rep a DNS error
 * and no way to tell whether they or the site is broken. Set
 * NEXT_PUBLIC_AGENT_PORTAL_URL once agents.naturesmastermind.org is deployed
 * AND its DNS CNAME exists: the half fills, the lock goes, and the row in
 * the mobile menu becomes a link. Nothing else changes.
 */
export const AGENT_PORTAL_URL: string | undefined =
  process.env.NEXT_PUBLIC_AGENT_PORTAL_URL;

const CLIENT = {
  name: "Client portal",
  blurb: "Deliveries, batches and reorders",
  href: CLIENT_PORTAL_URL as string | undefined,
};
const AGENT = {
  name: "Agent portal",
  blurb: "Leads and accounts, for reps",
  href: AGENT_PORTAL_URL,
};

/* The seal is 34px so the bar keeps the height it already has — the gold
   call-to-action pill beside it is the same. Each half is therefore only
   17px wide, which is under the 24px minimum for a pointer target, so the
   anchors carry 7px of padding on their OUTER edge: 24px of hit area each,
   meeting in the middle, with the drawn seal unchanged at 34px. */
const SEAL = 34;
const HALF = SEAL / 2;
const PAD = 7;

/** Left half of a circle whose centre sits on the right edge of the box. */
const LEFT_DISC = `M${HALF} 1 A16 16 0 0 0 ${HALF} 33 Z`;
const LEFT_ARC = `M${HALF} 1 A16 16 0 0 0 ${HALF} 33`;
/** Right half, centre on the LEFT edge. Open form strokes the arc only, so
    the flat edge is not half-clipped against the seam. */
const RIGHT_DISC = "M0 1 A16 16 0 0 1 0 33 Z";
const RIGHT_ARC = "M0 1 A16 16 0 0 1 0 33";

export function PortalEmblem({ onLight = false }: { onLight?: boolean }) {
  const gradientId = useId();
  const [hovered, setHovered] = useState<"client" | "agent" | null>(null);

  const agentLive = Boolean(AGENT.href);
  const seam = onLight ? "rgba(34,59,55,0.35)" : "rgba(245,239,230,0.38)";
  const outline = onLight ? "rgba(34,59,55,0.55)" : "var(--gold-muted)";
  const contour = onLight ? "rgba(34,59,55,0.4)" : "rgba(226,189,114,0.55)";
  /* A hairline around BOTH halves. Without it the gold half reads as a
     clipped blob rather than half of a seal — the hollow side carries no
     edge of its own, so nothing says the two belong to one circle. */
  const ring = onLight ? "rgba(34,59,55,0.3)" : "rgba(245,239,230,0.26)";
  /* The hollow half needs a ground of its own. Until you scroll, this bar
     is transparent over full-bleed photography, and an unfilled half with
     gold hairlines simply disappeared over a bright sky. A low-alpha ink
     scrim — the same device the logo beside it uses — keeps the outline and
     contours legible on any ground without making the half look filled. */
  const scrim = onLight ? "rgba(34,59,55,0.1)" : "rgba(11,13,12,0.45)";

  const half = {
    display: "inline-flex",
    alignItems: "center",
    background: "none",
    border: "none",
    lineHeight: 0,
    cursor: "pointer",
    transition: "opacity 0.3s var(--ease-out-quart)",
  } as const;

  const tip = hovered === "client" ? CLIENT : hovered === "agent" ? AGENT : null;

  return (
    <div
      style={{ position: "relative", display: "inline-flex", alignItems: "center" }}
      onMouseLeave={() => setHovered(null)}
    >
      {/* CLIENTS — solid gold, and a real link. */}
      <a
        href={CLIENT.href}
        aria-label={`${CLIENT.name} — ${CLIENT.blurb}`}
        onMouseEnter={() => setHovered("client")}
        onFocus={() => setHovered("client")}
        onBlur={() => setHovered(null)}
        style={{
          ...half,
          paddingLeft: PAD,
          opacity: hovered === "client" ? 1 : 0.92,
        }}
      >
        <svg width={HALF} height={SEAL} viewBox={`0 0 ${HALF} ${SEAL}`} aria-hidden>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--gold-muted)" />
              <stop offset="100%" stopColor="var(--gold)" />
            </linearGradient>
          </defs>
          <path d={LEFT_DISC} fill={`url(#${gradientId})`} />
          <path d={LEFT_ARC} fill="none" stroke={ring} strokeWidth={1} />
          {/* The seam, drawn on this side so it sits inside the box rather
              than straddling the join. */}
          <line
            x1={HALF - 0.5}
            y1={1}
            x2={HALF - 0.5}
            y2={33}
            stroke={seam}
            strokeWidth={1}
          />
        </svg>
      </a>

      {/* AGENTS — hollow until the portal exists. Not an anchor and not
          focusable: a keyboard user should not tab into a dead stop. */}
      <span
        role="img"
        aria-label={
          agentLive
            ? `${AGENT.name} — ${AGENT.blurb}`
            : `${AGENT.name} — coming soon`
        }
        onMouseEnter={() => setHovered("agent")}
        style={{
          ...half,
          paddingRight: PAD,
          cursor: agentLive ? "pointer" : "default",
          opacity: agentLive ? (hovered === "agent" ? 1 : 0.92) : 0.55,
        }}
      >
        <svg width={HALF} height={SEAL} viewBox={`0 0 ${HALF} ${SEAL}`} aria-hidden>
          {/* The one conditional fill. This is the line that completes the
              seal when the agent portal ships. */}
          <path d={RIGHT_DISC} fill={agentLive ? "var(--forest)" : scrim} />
          <path d={RIGHT_ARC} fill="none" stroke={outline} strokeWidth={1.2} />
          <path d={RIGHT_ARC} fill="none" stroke={ring} strokeWidth={1} />
          {/* Nested arcs, NOT stacked horizontal lines.
              Three equal-length horizontals inside a small square read as a
              hamburger icon — and this sits inches from the actual burger
              menu, so the first draft had two menu buttons side by side.
              Arcs concentric with the outer edge read as contour lines
              instead, which is the site's own ground texture. */}
          <g fill="none" stroke={contour} strokeWidth={1.1} strokeLinecap="round">
            <path d="M0 6 A11 11 0 0 1 0 28" />
            <path d="M0 10.5 A6.5 6.5 0 0 1 0 23.5" />
          </g>
        </svg>
      </span>

      {/* A 34px seal says nothing on its own, so hovering or focusing either
          half names it. The accessible names above carry the same text for
          anyone not using a pointer. */}
      {tip && (
        <span
          role="tooltip"
          style={{
            position: "absolute",
            top: "calc(100% + 9px)",
            right: 0,
            whiteSpace: "nowrap",
            padding: "7px 11px",
            borderRadius: 8,
            backgroundColor: "var(--popover)",
            border: "1px solid var(--border)",
            boxShadow: "0 12px 30px rgba(0,0,0,0.45)",
            fontSize: "11.5px",
            fontWeight: 600,
            color: "var(--creme)",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            pointerEvents: "none",
          }}
        >
          {tip.name}
          {tip.href ? (
            <ArrowUpRight aria-hidden style={{ width: 12, height: 12, color: "var(--gold-muted)" }} />
          ) : (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "var(--gold-muted)" }}>
              <Lock aria-hidden style={{ width: 10, height: 10 }} />
              Coming soon
            </span>
          )}
        </span>
      )}
    </div>
  );
}

/**
 * The same two destinations as labelled rows, for the mobile drawer.
 *
 * The seal is on the bar at every width, but a 34px split circle is a poor
 * first introduction on a phone, where there is no hover to name it. The
 * drawer keeps the words.
 */
export function PortalLinks({ onNavigate }: { onNavigate?: (() => void) | undefined }) {
  const rowStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: "11px 13px",
    borderRadius: 8,
    textDecoration: "none",
    width: "100%",
  } as const;

  const body = (d: typeof CLIENT) => (
    <>
      <span style={{ display: "block", minWidth: 0 }}>
        <span
          style={{
            display: "block",
            fontSize: "13.5px",
            fontWeight: 600,
            color: d.href ? "var(--creme)" : "rgba(245,239,230,0.55)",
            lineHeight: 1.3,
          }}
        >
          {d.name}
        </span>
        <span
          style={{
            display: "block",
            marginTop: 3,
            fontSize: "11.5px",
            fontWeight: 500,
            // 0.60, not 0.45. At 0.45 this measured 4.08:1 over the popover
            // ground against a 4.5 floor, and it is the line that tells a rep
            // whether a portal is theirs.
            color: "rgba(245,239,230,0.6)",
            lineHeight: 1.35,
          }}
        >
          {d.blurb}
        </span>
      </span>
      {d.href ? (
        <ArrowUpRight
          aria-hidden
          style={{ width: 15, height: 15, color: "var(--gold-muted)", flexShrink: 0 }}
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
      <div style={{ display: "grid", gap: 2 }}>
        <a
          href={CLIENT.href}
          onClick={onNavigate}
          className="nm-portal-row"
          style={rowStyle}
        >
          {body(CLIENT)}
        </a>
        {AGENT.href ? (
          <a
            href={AGENT.href}
            onClick={onNavigate}
            className="nm-portal-row"
            style={rowStyle}
          >
            {body(AGENT)}
          </a>
        ) : (
          <div aria-disabled="true" style={{ ...rowStyle, cursor: "default" }}>
            {body(AGENT)}
          </div>
        )}
      </div>
    </div>
  );
}

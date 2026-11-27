"use client";

import { useId, useState } from "react";
import { ArrowUpRight, Lock } from "lucide-react";

/**
 * The portal emblem: two leaves in one ring.
 *
 * There are two portals and they are NOT interchangeable. Clients see their
 * own deliveries, batches and locked rate; reps see many accounts' leads. A
 * single sign-in link that guessed would sooner or later show a client a
 * staff page, which reads as "you are not a customer" to exactly the people
 * who are. So both halves are on the bar and the visitor picks.
 *
 * THE DUALITY IS THE STATUS, NOT DECORATION.
 *
 *   left  — clients, a SOLID gold leaf. Live.
 *   right — agents, the same leaf as an OUTLINE. Drawn, not yet filled in.
 *
 * The agent portal does not exist yet, and the hollow leaf is the honest
 * picture of that. When it ships, one conditional fill turns that leaf
 * forest green and the pair is whole — so the mark stops looking unfinished
 * at the moment it stops being unfinished. That is the single line marked
 * below; nothing else changes.
 *
 * Carrying the state in FILL rather than colour alone also means the two
 * halves are still distinguishable without colour vision.
 *
 * DRAWN HERE, NOT GENERATED. A 34px mark is a handful of arcs, and holding
 * the geometry means exact brand hex, light/dark theming, the fill-in above,
 * and a hover that moves the leaf itself — none of which survives a flat
 * exported file.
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
 * AND its DNS CNAME exists: the leaf fills, the lock goes, and the row in
 * the mobile menu becomes a link.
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

/* 34px so the bar keeps the height it already has — the gold call-to-action
   pill beside it is the same. Each half is therefore only 17px wide, under
   the 24px minimum for a pointer target, so the anchors carry 7px of padding
   on their OUTER edge: 24px of hit area each, meeting at the centre, with
   the drawn mark unchanged at 34px. */
const SEAL = 34;
const HALF = SEAL / 2;
const PAD = 7;

/**
 * One leaf, as a lens: two arcs springing from a tip and a base 22 apart,
 * bulging 5 either side. Radius 14.6 is what produces that bulge exactly —
 * solved from the chord rather than eyeballed, which is why the two leaves
 * mirror perfectly and why the hover scale does not break the symmetry.
 *
 * Sized to sit INSIDE the ring with air around it. The first draft ran the
 * leaves from y4.5 to y29.5 and they crowded the ring at top and bottom —
 * technically within it, but with no breathing room the pair read as one
 * cramped blob rather than two leaves held in a circle.
 *
 * No midrib. A vein is barely one unit wide here: it reads as grit on the
 * leaf rather than as a vein, and it was the first thing to go.
 */
const LEAF = (cx: number) =>
  `M${cx} 6 A14.6 14.6 0 0 0 ${cx} 28 A14.6 14.6 0 0 0 ${cx} 6 Z`;
/** Each leaf sits 7.5 from the seam, so the pair is symmetric about it. */
const LEFT_LEAF = LEAF(HALF - 7.5);
const RIGHT_LEAF = LEAF(7.5);
/** Half of the enclosing ring, centred on the seam in each box. */
const LEFT_RING = `M${HALF} 1 A16 16 0 0 0 ${HALF} 33`;
const RIGHT_RING = "M0 1 A16 16 0 0 1 0 33";

export function PortalEmblem({ onLight = false }: { onLight?: boolean }) {
  const gradientId = useId();
  const [hovered, setHovered] = useState<"client" | "agent" | null>(null);

  const agentLive = Boolean(AGENT.href);
  /* 0.42, not 0.30. The bar is transparent until you scroll, and at 0.30 the
     ring vanished over bright photography — leaving two leaves floating with
     nothing holding them together, which is the whole idea of the mark. */
  const ring = onLight ? "rgba(34,59,55,0.4)" : "rgba(245,239,230,0.42)";
  const outline = onLight ? "#2d4a2d" : "var(--gold-muted)";

  /**
   * The hover. The leaf GROWS FROM ITS BASE and the other half steps back.
   *
   * transform-origin is the bottom centre of the leaf's own fill-box, so the
   * tip travels and the base stays put — a leaf opening rather than an icon
   * being zoomed. The rotation lives in the same CSS transform as the scale
   * on purpose: a CSS transform overrides the SVG transform attribute
   * outright, so splitting them silently drops the tilt the moment a hover
   * begins.
   */
  const leaf = (side: "client" | "agent", tilt: number) => {
    const active = hovered === side;
    const dimmed = hovered !== null && !active;
    return {
      transformBox: "fill-box",
      transformOrigin: "50% 100%",
      transform: `rotate(${tilt}deg) scale(${active ? 1.07 : 1})`,
      opacity: dimmed ? 0.4 : 1,
      transition:
        "transform 0.45s var(--ease-out-quart), opacity 0.35s var(--ease-out-quart), filter 0.45s var(--ease-out-quart)",
      filter: active && !onLight ? "drop-shadow(0 0 5px rgba(226,189,114,0.4))" : "none",
    } as const;
  };

  /* The ring follows the hover too, so the half you are pointing at is the
     half that lights up — ring and leaf together, rather than a leaf moving
     inside a ring that ignores it. */
  const ringStyle = (side: "client" | "agent") => ({
    opacity: hovered === side ? 1 : hovered ? 0.45 : 0.85,
    transition: "opacity 0.35s var(--ease-out-quart)",
  });

  const half = {
    display: "inline-flex",
    alignItems: "center",
    background: "none",
    border: "none",
    lineHeight: 0,
    cursor: "pointer",
  } as const;

  const tip = hovered === "client" ? CLIENT : hovered === "agent" ? AGENT : null;

  return (
    <div
      style={{ position: "relative", display: "inline-flex", alignItems: "center" }}
      onMouseLeave={() => setHovered(null)}
    >
      {/* CLIENTS — the solid leaf, and a real link. */}
      <a
        href={CLIENT.href}
        aria-label={`${CLIENT.name} — ${CLIENT.blurb}`}
        onMouseEnter={() => setHovered("client")}
        onFocus={() => setHovered("client")}
        onBlur={() => setHovered(null)}
        style={{ ...half, paddingLeft: PAD }}
      >
        <svg width={HALF} height={SEAL} viewBox={`0 0 ${HALF} ${SEAL}`} aria-hidden>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0.3" y2="1">
              <stop offset="0%" stopColor="var(--gold-muted)" />
              <stop offset="100%" stopColor="var(--gold)" />
            </linearGradient>
          </defs>
          <path
            d={LEFT_RING}
            fill="none"
            stroke={ring}
            strokeWidth={1.1}
            style={ringStyle("client")}
          />
          <path d={LEFT_LEAF} fill={`url(#${gradientId})`} style={leaf("client", -9)} />
        </svg>
      </a>

      {/* AGENTS — the same leaf, hollow, until the portal exists. Not an
          anchor and not focusable: a keyboard user should not tab into a
          dead stop. */}
      <span
        role="img"
        aria-label={
          agentLive ? `${AGENT.name} — ${AGENT.blurb}` : `${AGENT.name} — coming soon`
        }
        onMouseEnter={() => setHovered("agent")}
        style={{ ...half, paddingRight: PAD, cursor: agentLive ? "pointer" : "default" }}
      >
        <svg width={HALF} height={SEAL} viewBox={`0 0 ${HALF} ${SEAL}`} aria-hidden>
          <path
            d={RIGHT_RING}
            fill="none"
            stroke={ring}
            strokeWidth={1.1}
            style={ringStyle("agent")}
          />
          <path
            d={RIGHT_LEAF}
            /* THE LINE. Fill this leaf and the pair is whole. */
            fill={agentLive ? "var(--forest)" : "none"}
            stroke={outline}
            strokeWidth={agentLive ? 0 : 1.5}
            style={leaf("agent", 9)}
          />
        </svg>
      </span>

      {/* A 34px mark says nothing on its own, so hovering or focusing either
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
            <ArrowUpRight
              aria-hidden
              style={{ width: 12, height: 12, color: "var(--gold-muted)" }}
            />
          ) : (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                color: "var(--gold-muted)",
              }}
            >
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
 * The mark is on the bar at every width, but a 34px pair of leaves is a poor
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
        <a href={CLIENT.href} onClick={onNavigate} className="nm-portal-row" style={rowStyle}>
          {body(CLIENT)}
        </a>
        {AGENT.href ? (
          <a href={AGENT.href} onClick={onNavigate} className="nm-portal-row" style={rowStyle}>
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

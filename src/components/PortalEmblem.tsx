"use client";

import { useState } from "react";
import { ArrowUpRight, Lock } from "lucide-react";

/**
 * The portal mark: two pendants that become one.
 *
 * There are two portals and they are NOT interchangeable. Clients see their
 * own deliveries, batches and locked rate; reps see many accounts' leads. A
 * single sign-in link that guessed would sooner or later show a client a
 * staff page, which reads as "you are not a customer" to exactly the people
 * who are. So both halves are on the bar and the visitor picks.
 *
 * THE DUALITY IS SUN AND MOON, CANOPY AND ROOT.
 *
 *   left, gold   — a rising sun, fronds unfurling upward. The client side,
 *                  the part of the business that is visible and served.
 *   right, green — a crescent moon and a root system branching down. The
 *                  agents, who work below ground.
 *
 * Pointing at either half cross-fades the pair into the joined amulet. The
 * brand video spells that merge out over five seconds — the two drift
 * together, touch, rotate and resolve into one crest — and this is that
 * idea compressed into a single gesture. It is NOT the video: the real
 * merge multiplies two leaves into six interleaved blades, which no CSS
 * transform can do, so the honest small-scale version is a cross-fade with
 * a turn behind it.
 *
 * THE ARTWORK IS ASSETS, NOT CODE. Three files in public/, downscaled from
 * the founder's masters (1.31MB of PNG became 14.8KB without losing the
 * alpha). Replacing a revision is replacing a file.
 */

const CLIENT_LEAF = "/portal-leaf-client.png";
const AGENT_LEAF = "/portal-leaf-agent.png";
const HARMONY = "/portal-harmony.png";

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
 * AND its DNS CNAME exists: that half becomes a link and the row in the
 * mobile menu follows.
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

/**
 * 34px tall so the bar keeps the height it already has.
 *
 * The pendants are narrow — about 14 and 15 wide at this height — so each
 * half gets a 24px-wide hit area with the slack on its OUTER edge. That
 * keeps both targets at the 24px pointer minimum while the two pendants
 * still meet in the middle, and it is why the box is 48 wide for a mark
 * that only draws across the middle 32.
 */
const H = 34;
const HIT = 24;
const BOX = HIT * 2;
/** The joined amulet is near-square, so it lands in the same 32px of width. */
const MERGE_W = 32;

export function PortalEmblem() {
  const [hovered, setHovered] = useState<"client" | "agent" | null>(null);
  const merged = hovered !== null;
  const agentLive = Boolean(AGENT.href);

  const hit = (side: "left" | "right") =>
    ({
      display: "inline-flex",
      alignItems: "center",
      justifyContent: side === "left" ? "flex-end" : "flex-start",
      width: HIT,
      height: H,
      boxSizing: "border-box",
      paddingLeft: side === "left" ? HIT - 16 : 0,
      paddingRight: side === "right" ? HIT - 16 : 0,
      background: "none",
      border: "none",
      lineHeight: 0,
      cursor: "pointer",
    }) as const;

  /* The pair steps back as the crest arrives; the crest turns in as it
     comes. Both carry .nm-merge, which owns the timing and drops the turn
     under prefers-reduced-motion. */
  const pair = {
    opacity: merged ? 0 : 1,
    transform: merged ? "scale(0.94)" : "scale(1)",
  };

  const tip = hovered === "client" ? CLIENT : hovered === "agent" ? AGENT : null;

  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        width: BOX,
        height: H,
      }}
      onMouseLeave={() => setHovered(null)}
    >
      {/* CLIENTS — sun and canopy, and a real link. */}
      <a
        href={CLIENT.href}
        aria-label={`${CLIENT.name} — ${CLIENT.blurb}`}
        onMouseEnter={() => setHovered("client")}
        onFocus={() => setHovered("client")}
        onBlur={() => setHovered(null)}
        style={hit("left")}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={CLIENT_LEAF}
          alt=""
          aria-hidden
          height={H}
          className="nm-merge"
          style={{ display: "block", height: H, width: "auto", ...pair }}
        />
      </a>

      {/* AGENTS — moon and root. Not an anchor and not focusable while the
          portal does not exist: a keyboard user should not tab into a dead
          stop. */}
      <span
        role="img"
        aria-label={
          agentLive ? `${AGENT.name} — ${AGENT.blurb}` : `${AGENT.name} — coming soon`
        }
        onMouseEnter={() => setHovered("agent")}
        style={{ ...hit("right"), cursor: agentLive ? "pointer" : "default" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={AGENT_LEAF}
          alt=""
          aria-hidden
          height={H}
          className="nm-merge"
          style={{ display: "block", height: H, width: "auto", ...pair }}
        />
      </span>

      {/* The joined crest. Sits over the same 32px the pair draws across, so
          nothing jumps, and takes no pointer events — the two halves
          underneath stay the targets throughout. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={HARMONY}
        alt=""
        aria-hidden
        className="nm-merge"
        style={{
          position: "absolute",
          left: (BOX - MERGE_W) / 2,
          top: 0,
          width: MERGE_W,
          height: H,
          objectFit: "contain",
          pointerEvents: "none",
          opacity: merged ? 1 : 0,
          transform: merged ? "rotate(0deg) scale(1)" : "rotate(-14deg) scale(0.82)",
        }}
      />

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
 * The mark is on the bar at every width, but a 34px pair of pendants is a
 * poor first introduction on a phone, where there is no hover to name it.
 * The drawer keeps the words.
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

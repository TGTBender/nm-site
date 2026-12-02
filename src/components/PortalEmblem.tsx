"use client";

import { useEffect, useRef, useState } from "react";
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
 * AT REST IT IS THE JOINED CREST; POINTING AT IT OPENS THE TWO PENDANTS.
 *
 * The brand video runs the other way — the two drift together, touch,
 * rotate and resolve into one — and the first build followed it, merging on
 * hover. That was wrong twice over. A merge is a flourish, and a flourish
 * that plays whenever a cursor crosses the middle of the bar, which is
 * exactly where this sits, reads as the animation running by itself. And
 * hovering is the moment someone is deciding WHERE TO GO, so the gesture
 * should reveal the choice rather than collapse it.
 *
 * Played in reverse it is still the video's idea — these two are one thing
 * — and it now answers the question being asked. It is NOT a reproduction:
 * the real merge multiplies two leaves into six interleaved blades, which
 * no CSS transform can do.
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
 * The agent portal. LIVE since 2026-12-01.
 *
 * It used to be left unset on purpose: a live-looking link to a host with
 * no deployment hands a rep a DNS error and no way to tell whether they or
 * the site is broken. Both conditions the old note named are now met —
 * agents.naturesmastermind.org is deployed and its CNAME resolves — so the
 * half is a link.
 *
 * Defaulted rather than env-gated, for the reason given above for the
 * client portal: an unset variable in one environment should not silently
 * remove the way a rep signs in, and these are stable public hostnames on
 * a domain the business owns. The variable still overrides, which is what
 * a staging portal would use.
 */
export const AGENT_PORTAL_URL: string | undefined =
  process.env.NEXT_PUBLIC_AGENT_PORTAL_URL ?? "https://agents.naturesmastermind.org";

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
 * 51px tall, up from 44 — 15% larger (founder, 2026-12-02). It does not
 * set the bar's height: the mark is positioned absolutely at the bar's
 * midpoint, so it is out of flow and grows without pushing the header
 * taller or moving anything beside it.
 *
 * ALL THREE SCALE TOGETHER. H alone would stretch the pendants inside a
 * box that had not grown, cropping them at the outer edge — the cell is
 * the width the artwork draws into, not decoration around it.
 *
 * The pendants are narrow even at this height, about 21 and 23 wide, so
 * each half still needs slack to clear the 24px pointer-target minimum.
 * The slack goes on the OUTER edge, which is why the box is 60 wide for a
 * mark that only draws across the middle 47.
 */
const H = 51;
/** Wide enough for the broader of the two pendants at this height. */
const CELL = 23;
const PAD = 7;
const HIT = CELL + PAD;
const BOX = HIT * 2;
/** The joined amulet is near-square: 112 x 120 in the source. */
const MERGE_W = Math.round((112 / 120) * H);

/**
 * How long the pointer must settle before the merge commits.
 *
 * Without this the animation fired on EVERY pass of the cursor. Centring
 * the mark put it directly under the natural path across the page, so
 * merely crossing the header played the whole thing — which reads as the
 * animation running by itself rather than answering anyone.
 *
 * 220ms is long enough that a cursor travelling through does not arm it,
 * and short enough that a deliberate hover feels immediate. Keyboard focus
 * skips the delay entirely: arriving by Tab is already deliberate.
 */
const INTENT_MS = 220;

export function PortalEmblem() {
  const [hovered, setHovered] = useState<"client" | "agent" | null>(null);
  const split = hovered !== null;
  const agentLive = Boolean(AGENT.href);

  /* Hover intent. The timer is armed on enter and cleared on leave, so a
     cursor passing through never reaches the merge. Cleared on unmount too:
     a route change mid-hover would otherwise set state on a gone component. */
  const intent = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clear = () => {
    if (intent.current) {
      clearTimeout(intent.current);
      intent.current = null;
    }
  };
  useEffect(() => clear, []);

  const arm = (side: "client" | "agent") => {
    clear();
    intent.current = setTimeout(() => setHovered(side), INTENT_MS);
  };
  const disarm = () => {
    clear();
    setHovered(null);
  };

  const hit = (side: "left" | "right") =>
    ({
      display: "inline-flex",
      alignItems: "center",
      justifyContent: side === "left" ? "flex-end" : "flex-start",
      width: HIT,
      height: H,
      boxSizing: "border-box",
      paddingLeft: side === "left" ? PAD : 0,
      paddingRight: side === "right" ? PAD : 0,
      background: "none",
      border: "none",
      lineHeight: 0,
      cursor: "pointer",
    }) as const;

  /**
   * THE MARK RESTS JOINED AND OPENS UNDER THE POINTER.
   *
   * It used to rest as two pendants and merge on hover, which was the wrong
   * way round for two reasons. The merge is a flourish, and a flourish that
   * plays every time a cursor crosses the middle of the bar — which is
   * exactly where this now sits — is the animation running by itself rather
   * than answering anyone. And hovering is the moment a visitor is deciding
   * WHERE TO GO, so the hover should reveal the choice, not collapse it.
   *
   * So at rest it is one finished crest, and pointing at it opens the two
   * pendants apart to be chosen between. The drift outward is small on
   * purpose: it says these two came from that one, without moving either
   * target under the cursor.
   */
  const pair = (side: "left" | "right") => ({
    opacity: split ? 1 : 0,
    transform: split
      ? `translateX(${side === "left" ? -2 : 2}px) scale(1)`
      : "translateX(0) scale(0.92)",
  });

  const tip = hovered === "client" ? CLIENT : hovered === "agent" ? AGENT : null;

  /* Written once because the two branches below differ only in their
     wrapper, and a leaf copied into both is a leaf that gets changed in
     one of them. */
  const agentLeaf = (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={AGENT_LEAF}
      alt=""
      aria-hidden
      height={H}
      className="nm-merge"
      style={{ display: "block", height: H, width: "auto", ...pair("right") }}
    />
  );

  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        width: BOX,
        height: H,
      }}
      onMouseLeave={disarm}
    >
      {/* CLIENTS — sun and canopy, and a real link. */}
      <a
        href={CLIENT.href}
        aria-label={`${CLIENT.name} — ${CLIENT.blurb}`}
        onMouseEnter={() => arm("client")}
        onFocus={() => setHovered("client")}
        onBlur={disarm}
        style={hit("left")}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={CLIENT_LEAF}
          alt=""
          aria-hidden
          height={H}
          className="nm-merge"
          style={{ display: "block", height: H, width: "auto", ...pair("left") }}
        />
      </a>

      {/* AGENTS — moon and root.

          THIS HALF WAS NEVER AN ANCHOR, in either state. Only its cursor
          and its label changed with `agentLive`, so setting the URL would
          have made the mobile row a link, left the mark on the bar
          unclickable, and given no sign which of the two was wrong. It
          mirrors the client half now.

          Still a span when there is no address: a keyboard user should not
          tab into a dead stop, and an anchor with no href is exactly that. */}
      {agentLive ? (
        <a
          href={AGENT.href}
          aria-label={`${AGENT.name} — ${AGENT.blurb}`}
          onMouseEnter={() => arm("agent")}
          onFocus={() => setHovered("agent")}
          onBlur={disarm}
          style={hit("right")}
        >
          {agentLeaf}
        </a>
      ) : (
        <span
          role="img"
          aria-label={`${AGENT.name} — coming soon`}
          onMouseEnter={() => arm("agent")}
          style={{ ...hit("right"), cursor: "default" }}
        >
          {agentLeaf}
        </span>
      )}

      {/* The joined crest — what the bar shows at rest. Sits over the same
          width the pair draws across, so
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
          /* The resting face of the mark. It unwinds and steps back as the
             two pendants open out of it. */
          opacity: split ? 0 : 1,
          transform: split ? "rotate(10deg) scale(0.88)" : "rotate(0deg) scale(1)",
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

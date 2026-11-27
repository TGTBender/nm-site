"use client";

import { useState } from "react";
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
 * The left leaf is solid: the client portal, live. The right leaf is an
 * outline: the agent portal, which does not exist yet.
 *
 * THE ARTWORK IS AN ASSET, NOT CODE — public/portal-emblem.svg. It is the
 * founder's file and is replaced by dropping a new one at that path; nothing
 * in here needs editing for a new revision. What this component owns is only
 * the plumbing the artwork cannot carry on its own:
 *
 *   - two separate hit targets, because one picture has to be two links
 *   - 24x34 of hit area per half, over a 34px mark
 *   - the names, for anyone not using a pointer
 *   - the hover
 */

/** Swap this file to change the mark. Keep it square. */
const EMBLEM_SRC = "/portal-emblem.svg";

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
 *
 * The right leaf is drawn hollow IN THE ARTWORK, so when that day comes the
 * mark wants a revision with the leaf filled — a new file at EMBLEM_SRC, not
 * a code change.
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
 * Half the mark, as a window onto the whole picture.
 *
 * One file has to serve two links, so each side renders the FULL emblem
 * inside a 17px-wide clip and slides it so the correct half shows. The two
 * windows sit flush, which is why the seam is invisible and why the halves
 * cannot drift apart: they are the same image twice, not two crops.
 *
 * That is also why hovering changes brightness rather than scale — scaling
 * one window would shear the picture along the seam.
 */
function EmblemHalf({ side, dim }: { side: "left" | "right"; dim: "on" | "off" | "none" }) {
  return (
    <span
      style={{
        display: "block",
        width: HALF,
        height: SEAL,
        overflow: "hidden",
        position: "relative",
        opacity: dim === "off" ? 0.4 : 1,
        filter: dim === "on" ? "brightness(1.18)" : "none",
        transition:
          "opacity 0.35s var(--ease-out-quart), filter 0.35s var(--ease-out-quart)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={EMBLEM_SRC}
        alt=""
        aria-hidden
        width={SEAL}
        height={SEAL}
        style={{
          display: "block",
          width: SEAL,
          height: SEAL,
          position: "absolute",
          top: 0,
          left: side === "left" ? 0 : -HALF,
          maxWidth: "none",
        }}
      />
    </span>
  );
}

export function PortalEmblem() {
  const [hovered, setHovered] = useState<"client" | "agent" | null>(null);
  const agentLive = Boolean(AGENT.href);

  const dim = (side: "client" | "agent") =>
    hovered === side ? "on" : hovered ? "off" : "none";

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
        <EmblemHalf side="left" dim={dim("client")} />
      </a>

      {/* AGENTS — the hollow leaf, until the portal exists. Not an anchor
          and not focusable: a keyboard user should not tab into a dead
          stop. */}
      <span
        role="img"
        aria-label={
          agentLive ? `${AGENT.name} — ${AGENT.blurb}` : `${AGENT.name} — coming soon`
        }
        onMouseEnter={() => setHovered("agent")}
        style={{ ...half, paddingRight: PAD, cursor: agentLive ? "pointer" : "default" }}
      >
        <EmblemHalf side="right" dim={dim("agent")} />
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

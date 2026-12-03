"use client";

import type { ReactNode } from "react";
import Image from "next/image";

/**
 * Faithful recreations of Canopy's own interface pieces, for showing the app
 * on the marketing site.
 *
 * Ported from natures-mastermind/src/components — Card, StatTile and
 * DeliveryTracker — keeping the same geometry, borders, weights and colors.
 * They are recreated rather than imported because the app is a separate
 * codebase and a build-time dependency between the two would be worse than a
 * small amount of duplication.
 *
 * If the app's design moves, these move with it. A marketing page showing a
 * product that no longer looks like this is worse than showing nothing.
 */

export function CanopyCard({
  title,
  children,
  className = "",
  level = 4,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
  /**
   * Heading level for the card title. The card is used at two depths —
   * once inside a section that already has an h3, once directly under
   * an h2 — and a fixed h4 skipped a level in the second case. The
   * caller knows its own depth; the card should not guess it.
   */
  level?: 3 | 4;
}) {
  const Heading = (level === 3 ? "h3" : "h4") as "h3" | "h4";
  return (
    <div
      className={`rounded-md p-5 ${className}`}
      style={{
        backgroundColor: "var(--canopy-card)",
        border: "1px solid var(--canopy-border)",
        boxShadow: "0 1px 2px rgba(26,26,24,0.05)",
      }}
    >
      {title && (
        <Heading
          className="mb-2"
          style={{
            fontSize: "12px",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            color: "var(--canopy-ink)",
          }}
        >
          {title}
        </Heading>
      )}
      {children}
    </div>
  );
}

export function CanopyStatTile({
  label,
  value,
  caption,
}: {
  label: string;
  value: string;
  caption?: string;
}) {
  return (
    <div
      className="rounded-md p-4"
      style={{
        backgroundColor: "var(--canopy-card)",
        border: "1px solid var(--canopy-border)",
      }}
    >
      <div
        style={{
          fontSize: "10.5px",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          color: "var(--canopy-muted)",
        }}
      >
        {label}
      </div>
      <div
        className="mt-1.5"
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "1.5rem",
          fontWeight: 700,
          lineHeight: 1.1,
          color: "var(--forest)",
        }}
      >
        {value}
      </div>
      {caption && (
        <div
          className="mt-1.5"
          style={{
            fontSize: "12px",
            lineHeight: 1.4,
            color: "var(--canopy-muted)",
          }}
        >
          {caption}
        </div>
      )}
    </div>
  );
}

const STAGES = [
  { key: "prepared", label: "Prepared" },
  { key: "in_route", label: "En Route" },
  { key: "delivered", label: "Delivered" },
] as const;

export function CanopyDeliveryTracker({
  stage,
}: {
  stage: (typeof STAGES)[number]["key"];
}) {
  const currentIndex = STAGES.findIndex((s) => s.key === stage);

  return (
    <div className="flex items-center">
      {STAGES.map((s, i) => {
        const reached = i <= currentIndex;
        return (
          <div key={s.key} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-2">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full"
                style={{
                  border: `2px solid ${reached ? "var(--forest)" : "var(--canopy-border)"}`,
                  backgroundColor: reached
                    ? "var(--forest)"
                    : "var(--canopy-surface)",
                  color: reached
                    ? "var(--canopy-button-text)"
                    : "var(--canopy-muted)",
                  fontSize: "12px",
                  fontWeight: 600,
                }}
              >
                {i < currentIndex ? "✓" : i + 1}
              </div>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  color: reached
                    ? "var(--canopy-ink)"
                    : "var(--canopy-muted)",
                }}
              >
                {s.label}
              </span>
            </div>
            {i < STAGES.length - 1 && (
              <div
                className="mx-2 h-0.5 flex-1"
                style={{
                  backgroundColor:
                    i < currentIndex ? "var(--forest)" : "var(--canopy-border)",
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * The frame the app sits in. A light panel on the dark page, lifted off the
 * ground so it reads as a screen rather than a section with a different
 * background color.
 */
export function CanopyScreen({ children }: { children: ReactNode }) {
  return (
    <div
      className="rounded-xl p-5 sm:p-7"
      style={{
        backgroundColor: "var(--canopy-surface)",
        border: "1px solid var(--canopy-border)",
        boxShadow:
          "0 30px 60px -20px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.04)",
      }}
    >
      {children}
    </div>
  );
}

/**
 * A place on the page where preview art goes, whether or not the art
 * exists yet.
 *
 * WHY THIS IS NOT JUST AN <Image>. The six visuals the brief asks for come
 * from a reference set that had not been drawn when this page was built,
 * and a page that cannot be laid out until its pictures arrive cannot be
 * reviewed either. So while PREVIEW_ART_READY is false this prints the
 * brief for the missing picture, at the size and shape that picture will
 * occupy. The layout is reviewable today; dropping the files in and
 * flipping one flag is the whole of the swap.
 *
 * It renders a frame, not a drawn phone chassis. A fake bezel ages badly
 * and competes with the art inside it; the lift and the radius are enough
 * to read as a screen — the same argument CanopyScreen makes.
 */
export function CanopyPreview({
  art,
  ready,
  ratio = "phone",
  className = "",
}: {
  art: { src: string; mobile?: string; alt: string; slot: string };
  /** content/canopy-decisions.ts · PREVIEW_ART_READY. Passed in rather than
   *  imported so this stays a dumb frame and the page keeps one source of
   *  truth for what is held. */
  ready: boolean;
  /** `phone` for a single screen, `wide` for a strip or a row of stages. */
  ratio?: "phone" | "wide";
  className?: string;
}) {
  const aspect = ratio === "phone" ? "9 / 19.5" : "16 / 10";

  if (!ready) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl px-5 py-6 text-center ${className}`}
        style={{
          aspectRatio: aspect,
          /* Dashed, and in the muted gold rather than the brand gold: this
             is scaffolding, and it should never be mistaken at a glance for
             a designed element. */
          border: "1px dashed var(--gold-muted)",
          backgroundColor: "rgba(255,255,255,0.02)",
        }}
      >
        <div>
          <p
            style={{
              fontSize: "var(--text-micro)",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              fontWeight: 600,
              color: "var(--gold-muted)",
              marginBottom: "0.75rem",
            }}
          >
            Art to come
          </p>
          <p
            style={{
              fontSize: "13px",
              lineHeight: 1.7,
              fontWeight: 300,
              color: "var(--on-dark-muted)",
              maxWidth: "32ch",
            }}
          >
            {art.slot}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-xl ${className}`}
      style={{
        aspectRatio: aspect,
        border: "1px solid var(--canopy-border)",
        boxShadow:
          "0 30px 60px -20px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.04)",
      }}
    >
      {/* Art-directed the way the Viridian scenes are: a portrait crop takes
          over below md when one is supplied. Neither variant carries
          `priority` — with it, the hidden one is fetched too. */}
      {art.mobile ? (
        <>
          <Image
            src={art.src}
            alt={art.alt}
            fill
            sizes="(max-width: 768px) 0px, 50vw"
            className="hidden object-cover md:block"
          />
          <Image
            src={art.mobile}
            alt={art.alt}
            fill
            sizes="(max-width: 768px) 100vw, 0px"
            className="object-cover md:hidden"
          />
        </>
      ) : (
        <Image
          src={art.src}
          alt={art.alt}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
      )}
    </div>
  );
}

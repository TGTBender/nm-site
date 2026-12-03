"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { waitlistSchema, type WaitlistInput } from "@/lib/waitlist-schema";
import {
  VIRIDIAN_CANOPY,
  VIRIDIAN_INTRO,
  VIRIDIAN_STATUS,
  VIRIDIAN_HOW,
  VIRIDIAN_LAUNCH,
  type ViridianSection,
} from "@/content/viridian";
import {
  CANOPY_INCLUDED_WITH_BOX,
  PREVIEW_ART_READY,
} from "@/content/canopy-decisions";
import { AGRITECH_CONFIRMED, AGRITECH_PARTNER } from "@/content/viridian-decisions";
import { CanopyPreview } from "@/components/CanopyUI";
import { reveal } from "@/lib/motion";

const eyebrowStyle: CSSProperties = {
  fontSize: "11px",
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  fontWeight: 600,
  color: "var(--gold)",
};

/**
 * One product scene: the render full-bleed, with the headline set as live
 * type over the dark left field the renders were composed to leave empty.
 *
 * Type is live rather than baked into the picture so it stays selectable,
 * translatable, responsive and readable by a screen reader — and so a
 * headline can change without re-rendering the artwork.
 *
 * No scrim. Measured across that field the renders sit at luminance 5–13,
 * giving creme 17:1 and gold 7:1, both clear of WCAG AAA. Adding one would
 * only muddy the product.
 */
function Scene({
  section,
  minHeight,
  primary = false,
}: {
  section: ViridianSection;
  minHeight: string;
  /** The first scene carries the page's h1. Every scene rendered an h2,
   *  which left the route with no level-one heading at all. */
  primary?: boolean;
}) {
  const { eyebrow, headline, subline, body, cta, image } = section;
  const Heading = primary ? motion.h1 : motion.h2;

  return (
    <section
      className="relative flex items-center overflow-hidden px-6 sm:px-10"
      style={{ minHeight, backgroundColor: "var(--ink-deep)" }}
    >
      {/* Art direction: the wide crop would render barely 140px tall on a
          phone, so a portrait render takes over below the md breakpoint.
          Neither carries `priority`: with it, the hidden variant was fetched
          too. Browsers skip hidden images that are not priority, and still
          load a lazy one immediately when it is already in the viewport. */}
      <div className="absolute inset-0 hidden md:block">
        <Image
          src={image.desktop}
          alt={image.alt}
          fill
          sizes="100vw"
          className="object-cover"
        />
      </div>
      <div className="absolute inset-0 md:hidden">
        <Image
          src={image.mobile}
          alt={image.alt}
          fill
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: "center 40%" }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1240px]">
        <div className="max-w-[34rem]">
          <motion.p {...reveal()} style={{ ...eyebrowStyle, marginBottom: "1.5rem" }}>
            {eyebrow}
          </motion.p>

          <Heading
            {...reveal(0.06)}
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(2.25rem, 5.2vw, 4.25rem)",
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-0.025em",
              color: "var(--creme)",
              marginBottom: "1.25rem",
            }}
          >
            {headline}
          </Heading>

          {/* The launch date, under the page title. Only on the primary
              heading — repeating it beside every section headline would
              read as a countdown rather than a fact. */}
          {primary && (
            <motion.p
              {...reveal(0.09)}
              style={{
                ...eyebrowStyle,
                fontSize: "var(--text-micro)",
                color: "var(--gold-muted)",
                marginBottom: "1.25rem",
              }}
            >
              {VIRIDIAN_STATUS}
            </motion.p>
          )}

          <motion.p
            {...reveal(0.12)}
            style={{
              fontSize: "1.0625rem",
              lineHeight: 1.7,
              fontWeight: 300,
              color: "var(--on-dark)",
              maxWidth: "32ch",
            }}
          >
            {subline}
          </motion.p>

          {body && (
            <motion.p
              {...reveal(0.18)}
              style={{
                marginTop: "1.5rem",
                fontSize: "15px",
                lineHeight: 1.8,
                fontWeight: 300,
                color: "var(--on-dark-muted)",
                maxWidth: "38ch",
              }}
            >
              {body}
            </motion.p>
          )}

          {cta && (
            <motion.div {...reveal(0.24)} style={{ marginTop: "2.5rem" }}>
              <a
                href={cta.href}
                className="nm-cta"
                style={{
                  display: "inline-block",
                  backgroundColor: "var(--gold)",
                  color: "#1a1a18",
                  fontWeight: 700,
                  fontSize: "15px",
                  padding: "17px 44px",
                  borderRadius: "9999px",
                  textDecoration: "none",
                  letterSpacing: "0.02em",
                }}
              >
                {cta.label}
              </a>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}

const inputStyle: CSSProperties = {
  backgroundColor: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.12)",
  color: "var(--creme)",
  height: "46px",
  borderRadius: "0.5rem",
  fontSize: "14px",
};

const labelStyle: CSSProperties = {
  color: "var(--on-dark-muted)",
  fontSize: "11px",
  letterSpacing: "0.1em",
  textTransform: "uppercase",
  fontWeight: 600,
};

function WaitlistForm() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [joined, setJoined] = useState(false);

  const form = useForm<WaitlistInput>({
    resolver: zodResolver(waitlistSchema),
    /* Every field listed, phone included. A field left out of the defaults
       starts undefined, so its input mounts uncontrolled and becomes
       controlled on the first keystroke — which React warns about and which
       makes form.reset() leave the old value behind. */
    defaultValues: {
      email: "",
      name: "",
      phone: "",
      zip: "",
      website: "",
      /* FALSE, explicitly. An opt-in that arrives ticked is not an opt-in,
         and leaving it undefined would mount the checkbox uncontrolled —
         the same trap the comment above describes for the text fields. */
      canopy: false,
    },
  });

  async function onSubmit(values: WaitlistInput) {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error("Server error");
      setJoined(true);
      form.reset();
    } catch {
      toast({
        title: "Something went wrong.",
        description: "Please try again or email us at nm@thegreenestthumb.org",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (joined) {
    return (
      <div
        role="status"
        style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}
      >
        <CheckCircle2
          style={{ width: 18, height: 18, color: "var(--gold)", flexShrink: 0, marginTop: 2 }}
        />
        <div>
          <p style={{ fontSize: "15px", color: "var(--creme)", fontWeight: 500 }}>
            You&apos;re on the list.
          </p>
          <p
            style={{
              fontSize: "14px",
              lineHeight: 1.7,
              color: "var(--on-dark-muted)",
              marginTop: "0.35rem",
              maxWidth: "36ch",
            }}
          >
            We&apos;ll be in touch before the Dallas–Fort Worth release.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        style={{ display: "flex", flexDirection: "column", gap: "1.125rem" }}
      >
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel style={labelStyle}>Email</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  {...field}
                  style={inputStyle}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* FULL WIDTH, not squeezed into the row below. A number is the
            longest thing anyone types into this form once brackets, dashes
            and an extension are allowed, and the row below is already two
            fields wide on a phone-sized screen. */}
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel style={labelStyle}>Phone (optional)</FormLabel>
              <FormControl>
                <Input
                  type="tel"
                  autoComplete="tel"
                  placeholder="(318) 555-0147"
                  {...field}
                  style={inputStyle}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Stacks on phones — a fixed two-column split leaves each field
            around 149px at 375px, too tight to type into. */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel style={labelStyle}>Name (optional)</FormLabel>
                <FormControl>
                  <Input
                    autoComplete="name"
                    placeholder="Your name"
                    {...field}
                    style={inputStyle}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="zip"
            render={({ field }) => (
              <FormItem>
                <FormLabel style={labelStyle}>Zip (optional)</FormLabel>
                <FormControl>
                  <Input
                    inputMode="numeric"
                    maxLength={5}
                    autoComplete="postal-code"
                    placeholder="75201"
                    {...field}
                    style={inputStyle}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Honeypot — a spam trap, never a field for a visitor. Positioned
            off-screen rather than display:none, which more bots skip, and
            skipped in the tab order. /api/waitlist answers a filled one
            exactly as it answers a success. */}
        <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}>
          <FormField
            control={form.control}
            name="website"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Website</FormLabel>
                <FormControl>
                  <Input
                    tabIndex={-1}
                    aria-hidden="true"
                    autoComplete="off"
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {/* THE CANOPY OPT-IN (brief, 2026-12-03): one signup covers both
            products. Deliberately the last field before the button, and
            deliberately not pre-ticked.

            A hand-rolled input rather than a new ui/checkbox component:
            this is the only checkbox on the site, and the file styles
            every other control inline. The label wraps the input so the
            words are part of the hit target — a 13px line of text beside
            a 16px box is otherwise a very small thing to tap. */}
        <FormField
          control={form.control}
          name="canopy"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <label
                  htmlFor="canopy-optin"
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "0.65rem",
                    cursor: "pointer",
                    padding: "0.35rem 0",
                  }}
                >
                  <input
                    id="canopy-optin"
                    type="checkbox"
                    /* checked/onChange rather than {...field}: react-hook-form
                       hands a checkbox its state through `value`, which React
                       puts in the value attribute and ignores. */
                    checked={field.value ?? false}
                    onChange={(e) => field.onChange(e.target.checked)}
                    onBlur={field.onBlur}
                    name={field.name}
                    ref={field.ref}
                    style={{
                      width: 16,
                      height: 16,
                      marginTop: 2,
                      flexShrink: 0,
                      accentColor: "var(--gold)",
                      cursor: "pointer",
                    }}
                  />
                  <span
                    style={{
                      fontSize: "13.5px",
                      lineHeight: 1.65,
                      fontWeight: 300,
                      color: "var(--on-dark)",
                    }}
                  >
                    Also tell me when Canopy opens — the garden companion
                    app.
                  </span>
                </label>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="nm-cta"
          style={{
            width: "100%",
            height: "52px",
            backgroundColor: "var(--gold)",
            color: "#1a1a18",
            fontWeight: 700,
            fontSize: "15px",
            borderRadius: "9999px",
            border: "none",
            cursor: isSubmitting ? "not-allowed" : "pointer",
            letterSpacing: "0.025em",
            marginTop: "0.5rem",
          }}
        >
          {isSubmitting ? "Adding you…" : "Join the waitlist"}
        </button>

        <p
          style={{
            marginTop: "1.25rem",
            fontSize: "12px",
            lineHeight: 1.7,
            fontWeight: 300,
            color: "var(--on-dark-muted)",
          }}
        >
          We will email you about The Viridian launch. You can unsubscribe at
          any time.{" "}
          <Link href="/privacy" className="nm-link" style={{ color: "var(--gold)" }}>
            See our Privacy Notice
          </Link>
          .
        </p>
      </form>
    </Form>
  );
}

/**
 * The Canopy tie-in (brief, 2026-12-03).
 *
 * Placed after the tubes section, where someone has just watched the
 * biochar draw the nutrient in and is at the point of wondering what they
 * do with it next.
 *
 * Not a Scene. The Scenes are full-bleed product renders with type set
 * over the empty left field of the artwork, and this has a phone screen in
 * it rather than a box — so it keeps the Scenes' ground and their measure,
 * takes the mirrored layout, and separates itself with a hairline instead
 * of pretending to be one of them.
 *
 * WHAT IT DOES NOT SAY. "Comes with" is a bundling claim; nothing in the
 * v1 plan settles it. CANOPY_INCLUDED_WITH_BOX chooses, and the weaker
 * sentence is the default.
 */
function CanopyBand() {
  return (
    <section
      className="px-6 py-40 sm:px-10"
      style={{
        backgroundColor: "var(--ink-deep)",
        borderTop: "1px solid var(--hairline)",
      }}
    >
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-14 md:grid-cols-12 md:gap-12">
        <motion.div {...reveal()} className="md:col-span-4">
          <div className="mx-auto w-full max-w-[16rem]">
            <CanopyPreview art={VIRIDIAN_CANOPY.art} ready={PREVIEW_ART_READY} />
          </div>
        </motion.div>

        <div className="md:col-span-8">
          <motion.p {...reveal(0.06)} style={{ ...eyebrowStyle, marginBottom: "1.5rem" }}>
            {VIRIDIAN_CANOPY.eyebrow}
          </motion.p>
          <motion.h2
            {...reveal(0.1)}
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(2rem, 4.2vw, 3.25rem)",
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.025em",
              color: "var(--creme)",
              marginBottom: "1.25rem",
            }}
          >
            {VIRIDIAN_CANOPY.headline}
          </motion.h2>
          <motion.p
            {...reveal(0.14)}
            style={{
              fontSize: "1.0625rem",
              lineHeight: 1.7,
              fontWeight: 300,
              color: "var(--on-dark)",
              maxWidth: "44ch",
            }}
          >
            {CANOPY_INCLUDED_WITH_BOX
              ? VIRIDIAN_CANOPY.included
              : VIRIDIAN_CANOPY.together}
          </motion.p>
          <motion.div {...reveal(0.2)} style={{ marginTop: "2rem" }}>
            <Link
              href={VIRIDIAN_CANOPY.cta.href}
              className="nm-cta"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.6rem",
                padding: "0.9rem 1.6rem",
                borderRadius: "9999px",
                border: "1px solid var(--gold-muted)",
                color: "var(--gold)",
                fontSize: "14px",
                fontWeight: 600,
                letterSpacing: "0.02em",
                textDecoration: "none",
              }}
            >
              {VIRIDIAN_CANOPY.cta.label}
              <span aria-hidden="true">→</span>
            </Link>
          </motion.div>
          {/* Under the screen, because it is a screen of software in
              development and the page should say so where it is shown. */}
          <motion.p
            {...reveal(0.24)}
            style={{
              marginTop: "1.5rem",
              fontSize: "12px",
              lineHeight: 1.7,
              fontWeight: 300,
              color: "var(--on-dark-muted)",
              maxWidth: "44ch",
            }}
          >
            Canopy preview. The app is in development and what ships may
            differ.
          </motion.p>
        </div>
      </div>
    </section>
  );
}

/**
 * [AGRITECH SHOUT-OUT: HOLD UNTIL BRANDING IS CONFIRMED]
 *
 * The held slot from the brief, above the footer. It renders NOTHING until
 * AgriTech has confirmed — not a greyed logo, not a "partner coming soon",
 * nothing a screenshot could get out with. Four things are needed first
 * and all four are theirs to give; content/viridian-decisions.ts lists
 * them.
 *
 * The strip below is the shape it takes once they do, and it draws every
 * word and every file from AGRITECH_PARTNER rather than from this file, so
 * there is no wording here for anyone to approve by accident.
 */
function AgritechStrip() {
  if (!AGRITECH_CONFIRMED || !AGRITECH_PARTNER) return null;

  const { name, relationship, logo, href } = AGRITECH_PARTNER;
  const mark = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- their file,
          at whatever intrinsic size they supply; next/image wants
          dimensions we will not have until it arrives. */}
      <img src={logo} alt={name} style={{ height: 28, width: "auto" }} />
    </>
  );

  return (
    <section
      className="px-6 py-16 sm:px-10"
      style={{
        backgroundColor: "var(--ink-deep)",
        borderTop: "1px solid var(--hairline)",
      }}
    >
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-center gap-5">
        <p style={{ ...eyebrowStyle, color: "var(--gold-muted)" }}>
          {relationship}
        </p>
        {href ? (
          <a href={href} rel="noopener noreferrer" target="_blank">
            {mark}
          </a>
        ) : (
          mark
        )}
      </div>
    </section>
  );
}

export function ViridianPage() {
  return (
    <>
      <Scene section={VIRIDIAN_INTRO} minHeight="88vh" primary />
      <Scene section={VIRIDIAN_HOW} minHeight="76vh" />
      {/* After the tubes, before the closed box: the brief's placement. */}
      <CanopyBand />
      <Scene section={VIRIDIAN_LAUNCH} minHeight="76vh" />

      <section
        id="waitlist"
        className="sec px-6 py-56 sm:px-10"
        data-bg="black"
      >
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-14 md:grid-cols-12 md:gap-12">
          <motion.div {...reveal()} className="md:col-span-5">
            <div className="md:sticky md:top-28">
              <p style={{ ...eyebrowStyle, marginBottom: "1.5rem" }}>
                The waitlist
              </p>
              <h2
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(2rem, 4.2vw, 3.25rem)",
                  fontWeight: 700,
                  lineHeight: 1.08,
                  letterSpacing: "-0.025em",
                  color: "var(--creme)",
                  marginBottom: "1.25rem",
                }}
              >
                Be first in line.
              </h2>
              <p
                style={{
                  fontSize: "15px",
                  lineHeight: 1.7,
                  fontWeight: 300,
                  color: "var(--on-dark-muted)",
                  maxWidth: "34ch",
                }}
              >
                The first release is Dallas–Fort Worth only. Leave your email and
                we&apos;ll tell you when it opens.
              </p>
            </div>
          </motion.div>

          <motion.div {...reveal(0.1)} className="md:col-span-7">
            <WaitlistForm />
          </motion.div>
        </div>
      </section>

      <AgritechStrip />
    </>
  );
}

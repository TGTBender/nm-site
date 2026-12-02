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
  VIRIDIAN_INTRO,
  VIRIDIAN_STATUS,
  VIRIDIAN_HOW,
  VIRIDIAN_LAUNCH,
  type ViridianSection,
} from "@/content/viridian";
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
    defaultValues: { email: "", name: "", phone: "", zip: "", website: "" },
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

export function ViridianPage() {
  return (
    <>
      <Scene section={VIRIDIAN_INTRO} minHeight="88vh" primary />
      <Scene section={VIRIDIAN_HOW} minHeight="76vh" />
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
    </>
  );
}

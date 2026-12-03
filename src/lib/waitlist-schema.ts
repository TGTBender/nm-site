import { z } from "zod";

import { phoneOptional } from "./phone";

/**
 * Shared between the form and the route handler, so the server validates the
 * same shape the client does rather than trusting it. Client-side validation
 * is only a convenience — anyone can POST here directly.
 */
export const waitlistSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  name: z.string().max(120).optional().or(z.literal("")),
  /* Optional: this is a consumer waitlist, and the whole point of it is a
     low barrier. A number is useful when supply opens and is not worth
     losing a signup over — unlike the BGE early list, where the first step
     of the process is a phone call. */
  phone: phoneOptional,
  zip: z
    .string()
    .regex(/^\d{5}$/, "Enter a 5-digit zip code")
    .optional()
    .or(z.literal("")),
  /**
   * "Also tell me when Canopy opens."
   *
   * One signup covering both products, per the brief of 2026-12-03. It is
   * an opt-in and it defaults to false: a box that arrives ticked is not
   * consent, and this form is the only place on the site that asks.
   *
   * OPTIONAL IN THE SCHEMA, not just in the UI. A POST from an older
   * cached copy of the form will not carry the key at all, and rejecting
   * those would lose real signups during the deploy window.
   */
  canopy: z.boolean().optional(),

  /**
   * Honeypot. Real people leave it empty; naive bots fill every field.
   *
   * NAMED `website`, matching the other three forms. It was `company`
   * until 2026-11-16, which was a real hazard: browsers autofill
   * organization fields from a saved profile even with autocomplete="off",
   * and a honeypot filled by autofill silently discards a genuine signup.
   * Nothing in a browser's profile fills a bare `website`.
   *
   * Deliberately NOT constrained to empty here. An earlier version used
   * .max(0), which meant a filled honeypot failed validation and came back
   * as a 400 naming the field — handing a bot the exact signal the trap is
   * meant to withhold. It is accepted silently and judged in the handler,
   * which answers as though the signup succeeded.
   */
  website: z.string().max(200).optional().or(z.literal("")),
});

export type WaitlistInput = z.infer<typeof waitlistSchema>;

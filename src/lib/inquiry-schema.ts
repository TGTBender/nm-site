import * as z from "zod";

import { phoneOptional, phoneRequired } from "./phone";

/**
 * Every non-waitlist form on the site, as one discriminated union.
 *
 * Three forms now take submissions — the oil field briefing, The BGE early
 * list and The Longevity Project interest form — and they differ only in
 * their fields. One union and one route handler means the rate limit, the
 * honeypot and the mail path are written once rather than three times, and
 * a fourth form later is a branch here rather than another endpoint.
 *
 * Shared between the browser and the route handler. Validating only in the
 * browser would leave the endpoint open: anyone can POST straight past a
 * client-side form, so the server parses the same schema.
 */

/**
 * Honeypot, on every variant.
 *
 * Deliberately NOT constrained to empty. Rejecting a filled honeypot in
 * validation returns a 400 naming the field, which hands a bot the exact
 * signal the trap exists to withhold. It is accepted here and judged in the
 * handler, which then answers exactly as it would on success.
 */
const honeypot = z.string().max(200).optional().or(z.literal(""));

const name = z.string().min(2, "Name is required").max(100);
const email = z.string().email("Enter a valid email address").max(200);
const message = z.string().max(4000).optional().or(z.literal(""));

export const INVOLVEMENT = [
  "Volunteer",
  "Educator",
  "Site host",
  "Partner",
  "Supporter",
] as const;

export const oilFieldSchema = z.object({
  kind: z.literal("oil-field"),
  name,
  company: z.string().min(2, "Company is required").max(160),
  email,
  phone: phoneOptional,
  site: z.string().min(2, "Site location is required").max(200),
  volume: z.string().min(1, "Estimated volume is required").max(80),
  message,
  website: honeypot,
});

export const bgeSchema = z.object({
  kind: z.literal("bge"),
  name,
  email,
  /**
   * REQUIRED HERE, unlike everywhere else on the site.
   *
   * This is the form that feeds the agent portal's lead desk, and SOP-02
   * is "First call and DM1 booking" — the first thing an agent does with a
   * BGE lead is ring them. Every lead this form has produced so far has
   * arrived without a number and therefore unworkable by the process the
   * business actually runs.
   *
   * It sits at odds with the company field directly below, which is
   * optional for good reasons about not costing an enquiry. The difference
   * is what each field is for: a missing business name makes the research
   * harder, a missing phone number makes the next step impossible.
   */
  phone: phoneRequired,
  /**
   * OPTIONAL, unlike the oil field form's.
   *
   * SOP-01 asks an agent to build the account file before the first call,
   * and the business name is the single most useful thing on it — without
   * one, research starts from a person's name and a town.
   *
   * It is not required because of what this form is. The oil field form
   * says "Send my request" and is a direct supply enquiry, so demanding a
   * company is reasonable there. This one says "Join the early list": a
   * low-barrier signup, and lib/leads.ts is right that a lead is the most
   * expensive thing on this site to lose. Asking costs nothing; insisting
   * could cost the enquiry.
   */
  company: z.string().max(160).optional().or(z.literal("")),
  location: z.string().min(2, "Location is required").max(200),
  message,
  website: honeypot,
});

export const longevitySchema = z.object({
  kind: z.literal("longevity"),
  name,
  email,
  /* Optional: this is an interest form for volunteers, educators and site
     hosts, not a supply enquiry. Email is enough to answer it, and a
     required field on a "count me in" form costs the people it is meant
     to gather. */
  phone: phoneOptional,
  involvement: z.enum(INVOLVEMENT, {
    errorMap: () => ({ message: "Choose how you would like to be involved" }),
  }),
  message,
  website: honeypot,
});

export const inquirySchema = z.discriminatedUnion("kind", [
  oilFieldSchema,
  bgeSchema,
  longevitySchema,
]);

export type InquiryInput = z.infer<typeof inquirySchema>;
export type OilFieldInput = z.infer<typeof oilFieldSchema>;
export type BgeInput = z.infer<typeof bgeSchema>;
export type LongevityInput = z.infer<typeof longevitySchema>;

/** Subject line and mail body per kind, so the handler stays shapeless. */
export function describeInquiry(data: InquiryInput): {
  subject: string;
  body: string;
} {
  switch (data.kind) {
    case "oil-field":
      return {
        subject: `Oil Field briefing — ${data.name}, ${data.company}`,
        body: [
          "New oil field briefing request from the Nature's Mastermind website",
          "",
          `Name:      ${data.name}`,
          `Company:   ${data.company}`,
          `Email:     ${data.email}`,
          `Phone:     ${data.phone || "(not provided)"}`,
          `Site:      ${data.site}`,
          `Volume:    ${data.volume}`,
          `Message:   ${data.message || "(none)"}`,
        ].join("\n"),
      };
    case "bge":
      return {
        /* The business leads the subject line when there is one — it is
           what a rep scanning the inbox recognises, and what they will
           search for later. The name alone rarely means anything yet. */
        subject: data.company
          ? `BGE early list — ${data.company} (${data.location})`
          : `BGE early list — ${data.name} (${data.location})`,
        body: [
          "New BGE early-list signup from the Nature's Mastermind website",
          "",
          `Name:     ${data.name}`,
          `Business: ${data.company || "(not given)"}`,
          `Email:    ${data.email}`,
          /* Above Location, because it is the next thing a rep acts on:
             SOP-02 is a phone call, and this form now requires one. */
          `Phone:    ${data.phone}`,
          `Location: ${data.location}`,
          `Message:  ${data.message || "(none)"}`,
        ].join("\n"),
      };
    case "longevity":
      return {
        subject: `Longevity Project — ${data.name} (${data.involvement})`,
        body: [
          "New Longevity Project interest from the Nature's Mastermind website",
          "",
          `Name:        ${data.name}`,
          `Email:       ${data.email}`,
          `Phone:       ${data.phone || "(not provided)"}`,
          `Involvement: ${data.involvement}`,
          `Message:     ${data.message || "(none)"}`,
        ].join("\n"),
      };
  }
}

import { z } from "zod";

/**
 * One definition of a phone number, for every form on the site.
 *
 * It lives in its own file because the two schema modules are independent
 * — inquiry-schema.ts covers the three lead forms, waitlist-schema.ts the
 * Viridian signup — and a rule written twice is a rule that drifts. The
 * oil field form had the only phone field on the site and spelled it
 * inline; it now uses this.
 *
 * DELIBERATELY NOT A FORMAT. No pattern for brackets, dashes, dots,
 * spaces, +1 or an extension, because people type all of those and a form
 * that rejects a real number to enforce a house style costs a lead to save
 * a tidy column. The only question asked is whether there are enough
 * digits to BE a number, which is what catches a typo or a half-filled
 * field. Normalising for display and dialling belongs downstream, in one
 * place, not in four forms.
 */

/** Digits only, ignoring everything a person might type around them. */
export const digitsIn = (value: string) => (value.match(/[0-9]/g) ?? []).length;

/**
 * Ten digits, the length of a North American number without the country
 * code. Fifteen is E.164's ceiling, so an international number with its
 * prefix still fits inside the 40-character limit.
 */
const LONG_ENOUGH = 10;

/**
 * For a form where the number is how the work gets done.
 *
 * THE BGE EARLY LIST IS THIS CASE. SOP-02 is "First call and DM1 booking":
 * the first thing an agent does with a BGE lead is ring them. A lead with
 * no number cannot enter the process at all, and the portal already shows
 * what that costs — it computes `may_text` as `isBusiness && Boolean(phone)`,
 * so the contact buttons on the lead desk arrive dead.
 */
export const phoneRequired = z
  .string()
  .min(1, "Phone number is required")
  .max(40)
  .refine((v) => digitsIn(v) >= LONG_ENOUGH, {
    message: "Enter a phone number with at least 10 digits",
  });

/**
 * For a form where email is enough and insisting would cost signups.
 *
 * The reasoning is bgeSchema's own, about its optional company field: a
 * lead is the most expensive thing on this site to lose, so asking costs
 * nothing and insisting could cost the enquiry. That is right for a
 * waitlist and a volunteer form, and wrong for a supply enquiry.
 *
 * An empty string is accepted and must be turned into `undefined` before
 * it reaches `leads` — "" in a text column reads as answered-with-nothing,
 * and every "do we have a number" check downstream then tests for both.
 */
export const phoneOptional = z
  .string()
  .max(40)
  .refine((v) => v === "" || digitsIn(v) >= LONG_ENOUGH, {
    message: "Enter a phone number with at least 10 digits, or leave it blank",
  })
  .optional()
  .or(z.literal(""));

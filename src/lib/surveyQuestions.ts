/**
 * What the founding buyer survey asks, and the only place it is written.
 *
 * READ BY BOTH SIDES ON PURPOSE. The form renders from this list, and
 * /api/survey validates against the same list — which questions exist,
 * which are required, and which answer keys are even allowed through.
 * Two copies would drift, and the drift would show up as a question
 * somebody answered being silently dropped.
 *
 * ANSWER VALUES ARE DERIVED FROM LABELS, not typed twice. `o()` turns
 * "Wholesale or container nursery" into wholesale_or_container_nursery.
 * That means the five BUSINESS_TYPES values below are exactly the five
 * the database's check constraint accepts (migration 059) — if a label
 * here is reworded, the stored value changes with it, so change the
 * constraint in the same breath.
 */

export type Option = { value: string; label: string };

export type Question =
  | { id: string; kind: "single"; label: string; options: Option[]; required?: boolean; otherText?: boolean }
  | { id: string; kind: "multi"; label: string; options: Option[]; required?: boolean; otherText?: boolean }
  | { id: string; kind: "number"; label: string; required?: boolean; min?: number; max?: number; unitOptions?: Option[] }
  | { id: string; kind: "text"; label: string; required?: boolean; placeholder?: string }
  | { id: string; kind: "textarea"; label: string; required?: boolean; placeholder?: string }
  | { id: string; kind: "yesno"; label: string; required?: boolean };

export type Section = {
  id: string;
  title: string;
  intro?: string;
  showIf?: (answers: Record<string, unknown>) => boolean;
  questions: Question[];
};

const o = (...labels: string[]): Option[] =>
  labels.map((label) => ({
    value: label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, ""),
    label,
  }));

export const MONTHS = o("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec");

export const BUSINESS_TYPES = o(
  "Wholesale or container nursery",
  "Retail garden center",
  "Commercial landscaper",
  "Arborist or tree care",
  "Other",
);

export const SECTIONS: Section[] = [
  {
    id: "operation",
    title: "Your operation",
    questions: [
      {
        id: "business_type",
        kind: "single",
        label: "What kind of business are you?",
        options: BUSINESS_TYPES,
        required: true,
        otherText: true,
      },
      {
        id: "grows_installs",
        kind: "multi",
        label: "What do you grow or install? Pick all that apply.",
        options: o(
          "Container plants",
          "Field-grown trees and shrubs",
          "Bedding plants and annuals",
          "Perennials",
          "Turf or sod",
          "Landscape installs",
          "Tree planting and root-zone care",
          "Other",
        ),
        required: true,
        otherText: true,
      },
      {
        id: "monthly_volume",
        kind: "number",
        label: "In a typical month, how much mix, soil and amendments do you use?",
        min: 0,
        max: 100000,
        unitOptions: o("Tons", "Cubic yards", "Bags"),
        required: true,
      },
      { id: "busiest_months", kind: "multi", label: "Your busiest months", options: MONTHS },
      { id: "slowest_months", kind: "multi", label: "Your slowest months", options: MONTHS },
      {
        id: "top_problem",
        kind: "single",
        label: "Which one soil or plant problem costs you the most money?",
        options: o(
          "Water use or drought stress",
          "Plant loss or transplant shock",
          "Mix quality or drainage",
          "Compost or amendment supply",
          "Feeding costs or nutrient loss",
          "Compacted soil",
          "Other",
        ),
        required: true,
        otherText: true,
      },
    ],
  },
  {
    id: "nursery",
    title: "For nurseries",
    intro: "A few extra questions for growers.",
    showIf: (a) => a.business_type === "wholesale_or_container_nursery",
    questions: [
      {
        id: "growing_media",
        kind: "multi",
        label: "What goes into your growing media?",
        options: o("Pine bark", "Peat", "Coir", "Compost", "Sand", "Perlite or vermiculite", "Other"),
        otherText: true,
      },
      {
        id: "irrigation",
        kind: "single",
        label: "How do you water?",
        options: o("Overhead", "Drip", "Hand watering", "Mixed"),
      },
      {
        id: "feeding",
        kind: "single",
        label: "How do you feed?",
        options: o("Slow-release granular", "Liquid feed", "Both", "Neither"),
      },
    ],
  },
  {
    id: "buying",
    title: "What you buy now",
    questions: [
      {
        id: "products",
        kind: "multi",
        label: "Which products do you use for mixes, amendments and fertilizer?",
        options: o(
          "Compost",
          "Peat moss",
          "Pine bark",
          "Coir",
          "Perlite or vermiculite",
          "Bagged potting mix",
          "Granular fertilizer",
          "Liquid fertilizer",
          "Biochar",
          "Other",
        ),
        required: true,
        otherText: true,
      },
      {
        id: "suppliers",
        kind: "textarea",
        label: "Who do you buy them from? The supplier's name for each.",
        placeholder: "Compost: ... Bark: ...",
      },
      { id: "buy_format", kind: "multi", label: "How do you buy them?", options: o("Bulk", "Bags", "Supersacks") },
    ],
  },
  {
    id: "decides",
    title: "Who decides",
    questions: [
      { id: "picker_name", kind: "text", label: "Who picks the products? (name)", required: true },
      { id: "picker_title", kind: "text", label: "Their title" },
      { id: "signer_name", kind: "text", label: 'Who signs for purchases? (name, or "same")' },
      { id: "signer_title", kind: "text", label: "Their title" },
      { id: "others_approve", kind: "yesno", label: "Does anyone else have to say yes?" },
    ],
  },
  {
    id: "win",
    title: "What would win you over",
    questions: [
      { id: "tried_biochar", kind: "yesno", label: "Have you tried biochar?", required: true },
      {
        id: "biochar_result",
        kind: "single",
        label: "If yes, how did it go?",
        options: o("Good results", "No real difference", "Had problems", "Too early to tell"),
      },
      {
        id: "stoppers",
        kind: "multi",
        label: "What would stop you from trying a new supplier?",
        options: o(
          "Price",
          "Current contract or switching costs",
          "Unproven results",
          "Supply reliability",
          "Delivery logistics",
          "Someone else has to approve",
          "Happy with current supplier",
          "Other",
        ),
        otherText: true,
      },
      {
        id: "proof_needed",
        kind: "multi",
        label: "What proof would you need first?",
        options: o("Lab analysis", "A trial on our own beds or benches", "References from businesses like ours", "Other"),
        otherText: true,
      },
      {
        id: "trial_weeks",
        kind: "number",
        label: "How many weeks would a trial need to convince you?",
        min: 0,
        max: 104,
      },
    ],
  },
  {
    id: "close",
    title: "Last few",
    questions: [
      {
        id: "referrals",
        kind: "textarea",
        label: "Anyone else we should talk to? Business and contact name.",
        placeholder: "Optional",
      },
      { id: "site_visit_ok", kind: "yesno", label: "Would you welcome a short site visit?" },
    ],
  },
];

export const CONTACT_FIELDS = [
  { id: "business_name", label: "Business name", required: true, type: "text" },
  { id: "contact_name", label: "Your name", required: true, type: "text" },
  { id: "contact_role", label: "Your role", required: false, type: "text" },
  { id: "email", label: "Email", required: true, type: "email" },
  { id: "phone", label: "Phone (optional)", required: false, type: "tel" },
  { id: "city", label: "City", required: true, type: "text" },
] as const;

export const STATES: Option[] = [
  { value: "TX", label: "Texas" },
  { value: "LA", label: "Louisiana" },
  { value: "other", label: "Other" },
];

/**
 * Which sections apply, given what has been answered so far.
 *
 * Called on every keystroke by the form and once per request by the API,
 * which is why showIf reads answers rather than taking an argument per
 * question: the nursery section appears the moment somebody picks
 * "Wholesale or container nursery" and disappears if they change it, and
 * the API must agree about which questions were asked before it decides
 * which were required.
 */
export function visibleSections(answers: Record<string, unknown>): Section[] {
  return SECTIONS.filter((s) => !s.showIf || s.showIf(answers));
}

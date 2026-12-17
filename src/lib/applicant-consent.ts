/**
 * What an applicant agrees to when they tick the box.
 *
 * VERSIONED, NEVER EDITED. Changing this wording is changing the
 * permission somebody gave, so a new sentence belongs in a new constant
 * with a new id — the same rule the BGE consent disclosure follows.
 * nm-api stores `consent_at` as a timestamp rather than a boolean for
 * exactly this reason: the version they saw is the one with a date
 * before theirs.
 *
 * THE RETENTION PERIOD IS NOT DECIDED. The founder's design carries
 * "[retention period]" in this sentence, and a bracketed placeholder is
 * how this codebase marks a thing nobody has chosen yet. So v1 does not
 * claim one. It says what is true today — that we keep the application
 * to consider them — and says nothing about how long, because any number
 * written here would be invented.
 *
 * When a period IS chosen, it does not get edited into this string. Add
 * APPLICANT_CONSENT_V2 beside it, point the form at that, and leave v1
 * where it is so the rows that reference it still mean something.
 */
export const APPLICANT_CONSENT_V1 = {
  id: "applicant-consent-v1",
  /* Split so the form can put the privacy notice link between them
     without parsing the sentence apart. */
  before: "I have read the ",
  linkText: "applicant privacy notice",
  after:
    ". Nature's Mastermind may keep my application to consider me for this and future roles.",
} as const;

/** The one in use. Change this line, not the sentence above. */
export const APPLICANT_CONSENT = APPLICANT_CONSENT_V1;

/**
 * Where they heard about us.
 *
 * Free text in the database on purpose — the useful answer is nearly
 * always the one the list did not have — but a short list here, because
 * most people pick rather than type and an unprompted box returns
 * nothing legible.
 */
export const HEARD_ABOUT_US = [
  "Someone at NM",
  "Job site",
  "Social media",
  "Event or school",
  "Other",
] as const;

/** The one that asks a follow-up: a name is worth having. */
export const REFERRAL_SOURCE = "Someone at NM";

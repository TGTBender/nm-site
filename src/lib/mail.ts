import { Resend } from "resend";

/**
 * One Resend client and one pair of addresses for the whole site.
 *
 * `resend` is null when RESEND_API_KEY is absent. Locally that is normal and
 * callers log instead of sending, so forms stay exercisable end to end
 * without credentials.
 *
 * IN A DEPLOYED ENVIRONMENT IT IS NOT NORMAL, IT IS AN OUTAGE. The first
 * version of this treated the two cases the same: a missing key meant the
 * route returned `{ ok: true, delivered: false }` and the form rendered a
 * success message. Production ran that way — every submission on every page
 * reported "Thank you" to the sender and reached nobody, with nothing in the
 * response to say so. A form that fails must fail visibly.
 *
 * `MAIL_CONFIGURED` is false only when mail genuinely cannot be sent;
 * `MAIL_REQUIRED` says whether that should be treated as an error.
 *
 * NOTE: sending also requires the FROM domain to be DNS-verified in Resend.
 * Without that a valid key still produces rejected sends, which surface as
 * an error from the send call rather than here.
 *
 * WHY THE APEX AND NOT nm. — the subdomain holds a CNAME to Vercel, which
 * is what serves the website. A name carrying a CNAME should hold nothing
 * else, and records placed under it are occluded: some resolvers return
 * them and some refuse to, so Resend could not validate a domain whose
 * records resolved perfectly well from elsewhere. The apex has no CNAME.
 *
 * MAIL_TO is unrelated and stays on the apex mailbox: inbound mail is
 * governed by the apex MX, which points at ProtonMail and is untouched
 * by any of this.
 */
export const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

/** True anywhere Vercel is running this — production or preview. */
export const MAIL_REQUIRED = Boolean(process.env.VERCEL_ENV);

export const MAIL_CONFIGURED = resend !== null;

export const MAIL_FROM = "Nature's Mastermind <hello@thegreenestthumb.org>";
export const MAIL_TO = "nm@thegreenestthumb.org";

/** The response for a deployed environment with no mail credentials. */
export function mailMisconfigured(route: string): Response {
  console.error(
    `[${route}] RESEND_API_KEY is not set in a deployed environment — ` +
      `the submission was NOT delivered and the sender was told so.`,
  );
  return Response.json(
    {
      error:
        "We could not send that right now. Please email nm@thegreenestthumb.org and we will pick it up.",
    },
    { status: 503 },
  );
}

/* ───────────────────────────── careers ──────────────────────────────
 *
 * TWO ADDRESSES, AND THEY ARE NOT THE SAME THING.
 *
 * CAREERS_PUBLIC is what a candidate reads on the page. It is on our own
 * domain because the careers copy says "every claim we make has a
 * source", and a gmail.com address under that sentence costs more than it
 * saves. naturesmastermind.org's MX already points at Namecheap's
 * forwarding (eforward*.registrar-servers.com), so this is an alias to
 * add, not a mail system to build.
 *
 * CAREERS_TO is where the mail actually lands — the founder's own inbox,
 * at their direction (2026-12-16). Kept separate so the address on the
 * page can stay constant while the person reading it changes.
 *
 * NOT MAIL_TO. The site's other forms go to nm@thegreenestthumb.org,
 * which is the sales desk. An application is not a lead and must not
 * arrive in the same pile as one.
 */
export const CAREERS_PUBLIC = "careers@naturesmastermind.org";
export const CAREERS_TO = "naturesmastermind@gmail.com";

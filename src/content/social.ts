/**
 * Social links.
 *
 * Every platform listed renders its mark. A platform with a `url` renders as
 * a real link; one without renders as a non-interactive mark instead, so the
 * footer is visually complete before the accounts are connected and nothing
 * on the page is a dead link.
 *
 * Adding a URL upgrades that mark to a link with no other change.
 *
 * IT ALSO GOES INTO THE STRUCTURED DATA. lib/org-schema.ts reads this
 * list for the Organization record's sameAs, which is what tells a search
 * engine these accounts and this website are the same organization. So a
 * URL added here is a public claim about identity as well as a footer
 * link — worth being sure an account is the real, final one before
 * pasting it, because the association takes a while to unwind.
 */

export type Social = { name: string; url: string };

export const SOCIALS: Social[] = [
  { name: "Instagram", url: "https://www.instagram.com/natures.mastermind/" },
  { name: "TikTok", url: "https://www.tiktok.com/@naturesmastermind" },
  /* The numeric profile.php form, which is what a Page has before
     anyone claims a username for it. It is not the prettier URL but it is
     the durable one: the id never changes, and it keeps resolving after a
     vanity handle is set. Swap it for the handle if you want, do not feel
     you have to. */
  {
    name: "Facebook",
    url: "https://www.facebook.com/profile.php?id=61597527473226",
  },
  { name: "LinkedIn", url: "" },
  { name: "YouTube", url: "https://www.youtube.com/@naturesmastermind" },
];

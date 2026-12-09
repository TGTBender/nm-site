import { SOCIALS } from "@/content/social";
import { SITE_URL } from "@/lib/og";

/**
 * The site's Organization record, as schema.org JSON-LD.
 *
 * WHAT sameAs IS FOR. It is the list of profiles a search engine should
 * treat as the same organization as this site. Without it, a brand search
 * can surface someone else's account, or none, because nothing connects
 * naturesmastermind.org to the accounts that post as Nature's Mastermind.
 * With it, the site and its profiles are one entity.
 *
 * IT IS DERIVED FROM content/social.ts, NOT LISTED AGAIN HERE. That file
 * already decides which platforms exist and which are connected, and it
 * drives the footer marks. A second hand-written list would be a second
 * place to update and the obvious one to forget — and the failure is
 * silent, because a stale sameAs still validates. Adding a URL there now
 * lights up the footer link and the structured data together.
 *
 * AN EMPTY sameAs IS OMITTED RATHER THAN EMITTED. `"sameAs": []` is not a
 * statement that the organization has no profiles; it is noise, and a
 * crawler reading it learns nothing it did not already know. The key
 * appears only once there is something true to put in it.
 */
export function organizationSchema() {
  const sameAs = SOCIALS.map((s) => s.url.trim()).filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Nature's Mastermind",
    url: SITE_URL,
    /* Absolute, because structured data is read away from the page it
       was served on — a root-relative path has nothing to resolve
       against by the time a crawler stores it. */
    logo: `${SITE_URL}/icon.png`,
    description:
      "Bringing biochar from niche to normal. We source, document and deliver biochar and the inputs that go with it.",
    ...(sameAs.length ? { sameAs } : {}),
  };
}

/**
 * The record as a string ready for a <script> tag.
 *
 * THE ESCAPED `<` IS NOT SUPERSTITION. JSON goes inside a script element,
 * and the HTML parser ends that element at the first `</script>` in the
 * text whether or not it sits inside a JSON string. Everything here comes
 * from files in this repository so nothing hostile is expected, but a URL
 * pasted into content/social.ts is the kind of value that changes without
 * anyone thinking about this file, and the failure mode is a broken page
 * rather than a wrong one.
 */
export function organizationSchemaJson() {
  return JSON.stringify(organizationSchema()).replace(/</g, "\\u003c");
}

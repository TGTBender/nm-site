import type { LegalDoc } from "@/content/publisher-legal";

/**
 * A legal document rendered as a page.
 *
 * SET ON CREAM, AND OFF THE WORLD, for the reasons the Privacy Notice
 * page records at length: the background engine centres a ground
 * transition on the boundary between two `.sec` elements, so half of one
 * always lands below that boundary. A document page ends on its own body
 * rather than a black section, so the zone would have nowhere to go but
 * through the footer. Nothing here carries the `.sec` class, so the
 * engine finds no boundary to paint and the footer keeps its black.
 *
 * Long prose on a dark ground is also the wrong trade for a document
 * somebody actually has to read, which is why these are the pages set on
 * cream.
 *
 * SHARED BY THE TWO PUBLISHER DOCUMENTS rather than copied. They are the
 * same page with different words, and the thing that would drift between
 * two copies is the typography of a legal document — which is precisely
 * what makes one readable or not.
 */
export function LegalDocument({ doc }: { doc: LegalDoc }) {
  return (
    <article
      data-bg="cream"
      className="px-6 pb-28 pt-40 sm:px-10"
      style={{ backgroundColor: "var(--nm-cream)" }}
    >
      <div className="mx-auto w-full max-w-[72ch]">
        <p
          style={{
            fontSize: "var(--text-micro)",
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            fontWeight: 600,
            color: "var(--gold-on-light)",
          }}
        >
          Nature&apos;s Mastermind Publisher
        </p>

        <h1
          style={{
            marginTop: "1.5rem",
            fontFamily: "var(--font-display)",
            fontSize: "clamp(2.25rem, 5vw, 3.5rem)",
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
            color: "var(--nm-black)",
          }}
        >
          {doc.title}
        </h1>

        <p
          style={{
            marginTop: "1.25rem",
            fontSize: "0.875rem",
            color: "var(--ink-faint)",
          }}
        >
          Effective date: {doc.effective}
        </p>

        {doc.sections.map((section) => (
          <section key={section.heading} style={{ marginTop: "3rem" }}>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "1.375rem",
                fontWeight: 700,
                color: "var(--nm-black)",
              }}
            >
              {section.heading}
            </h2>

            {section.body.map((block, i) =>
              Array.isArray(block) ? (
                /* A real <ul>. The source lists these as bullets, and a
                   list typed as sentences loses the thing a list is for:
                   that each item stands on its own. */
                <ul
                  key={`${section.heading}-${i}`}
                  style={{
                    marginTop: "1rem",
                    paddingLeft: "1.25rem",
                    listStyleType: "disc",
                  }}
                >
                  {block.map((item) => (
                    <li
                      key={item}
                      style={{
                        marginTop: "0.5rem",
                        fontSize: "1rem",
                        lineHeight: 1.8,
                        fontWeight: 300,
                        color: "var(--ink-soft)",
                      }}
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p
                  key={`${section.heading}-${i}`}
                  style={{
                    marginTop: "1rem",
                    fontSize: "1rem",
                    lineHeight: 1.8,
                    fontWeight: 300,
                    color: "var(--ink-soft)",
                  }}
                >
                  {block}
                </p>
              ),
            )}
          </section>
        ))}

        <p
          style={{
            marginTop: "4rem",
            paddingTop: "2rem",
            borderTop: "1px solid var(--hairline-ink)",
            fontSize: "0.875rem",
            lineHeight: 1.8,
            fontWeight: 300,
            color: "var(--ink-faint)",
          }}
        >
          Bringing biochar from niche to normal.
        </p>
      </div>
    </article>
  );
}

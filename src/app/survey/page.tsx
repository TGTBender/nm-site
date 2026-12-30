import type { Metadata } from "next";

import SurveyForm from "./SurveyForm";

/**
 * The founding buyer survey.
 *
 * NOINDEX ON PURPOSE. This is a page agents send to named prospects with
 * their own ?ref= on it, not something to be found by searching. Indexing
 * it would fill the table with answers from nobody in particular and make
 * the founding buyer list worth less than the promise printed on it.
 * `follow: true` so a link out of it still counts.
 *
 * DYNAMIC BY NATURE, no revalidate needed: reading searchParams opts this
 * page out of static rendering on its own.
 */
export const metadata: Metadata = {
  title: "Founding buyer survey | Nature's Mastermind",
  description:
    "Five minutes on how you buy soil, mixes and amendments. Finish it and you're first in line when Nature's Mastermind opens.",
  robots: { index: false, follow: true },
};

export default async function SurveyPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string | string[]; agent?: string | string[] }>;
}) {
  const { ref, agent } = await searchParams;
  /* ?agent= IS A SPELLING OF ?ref=, per the employee ID spec: an agent
     sending naturesmastermind.org/survey?agent=NM0005 must be credited
     the same as ?ref=NM0005. ?ref wins if somebody sends both, because
     it is the spelling on the printed cards.

     An array arrives when somebody puts ?ref= twice. Take the first
     rather than rendering "a,b" into a code that will never match. */
  const given = ref ?? agent;
  const raw = Array.isArray(given) ? given[0] : given;
  const refCode = typeof raw === "string" ? raw.trim().slice(0, 32) : "";

  return <SurveyForm refCode={refCode} />;
}

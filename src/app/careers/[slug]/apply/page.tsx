import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import ApplyForm from "@/components/ApplyForm";
import { getJob } from "@/lib/jobs";
import { CAREERS_PUBLIC } from "@/lib/mail";

/**
 * Applying, on its own screen — as the design has it.
 *
 * WHY NOT INLINE ON THE ROLE PAGE. Two reasons, and the second is the
 * real one. A form under the description makes the description
 * something to scroll past. And a candidate who has clicked "Start
 * application" has decided; the page should then show them the form and
 * nothing else to weigh up, rather than the arguments they just accepted.
 *
 * NOT CACHED. The role page is revalidated every five minutes because it
 * is a document. This is a form whose fields come from the role, so it
 * reads the current questions every time — a cached copy could collect
 * answers to a question that is no longer asked.
 */
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJob(slug);
  if (!job) return { title: "Role not found" };
  return {
    title: `Apply — ${job.title}`,
    description: `Apply for ${job.title}. About ten minutes, no cover letter.`,
    alternates: { canonical: `/careers/${job.slug}/apply` },
    /* Not a page to be found in search: the role page is the one worth
       ranking, and an application form in results is a dead end. */
    robots: { index: false, follow: true },
  };
}

export default async function ApplyPage({ params }: Props) {
  const { slug } = await params;
  const job = await getJob(slug);
  if (!job) notFound();

  /* A closed role keeps its page so a link in somebody's inbox does not
     rot — but it must not keep its form. Sent here from an old link,
     somebody is told plainly rather than filling in ten minutes of
     answers nobody is reading. */
  const closed = job.status === "closed";

  return (
    <div style={{ background: "#0f1410", color: "#f5efe6" }}>
      <section
        style={{
          background:
            "radial-gradient(120% 140% at 85% 0%, #0d4a37 0%, #06382b 38%, #0f1410 100%)",
          borderBottom: "1px solid rgba(201,145,42,0.35)",
        }}
      >
        <div className="mx-auto max-w-[840px] px-6 pt-24 pb-14 sm:px-10 sm:pt-28">
          <Link
            href={`/careers/${job.slug}`}
            className="text-[13px]"
            style={{ color: "rgba(245,239,230,0.72)" }}
          >
            ← Back to the role
          </Link>

          <div
            className="mt-10 text-[11px] font-semibold uppercase"
            style={{ letterSpacing: "0.26em", color: "#e2bd72" }}
          >
            Application
          </div>
          <h1 className="font-display mt-4 text-[34px] leading-[1.08] sm:text-5xl">
            {job.title}
          </h1>
          <p
            className="mt-5 text-[16px] leading-relaxed"
            style={{ color: "rgba(245,239,230,0.85)" }}
          >
            {closed
              ? "This role has closed."
              : "About ten minutes. A person reads every application."}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[840px] px-6 pt-10 pb-24 sm:px-10">
        {closed ? (
          <div
            className="rounded-[3px] p-8"
            style={{ border: "1px solid rgba(245,239,230,0.18)" }}
          >
            <p
              className="text-[15px] leading-relaxed"
              style={{ color: "rgba(245,239,230,0.82)" }}
            >
              New seats open in waves, as supply contracts are signed. The{" "}
              <Link
                href="/careers"
                className="underline underline-offset-4"
                style={{ color: "#e2bd72" }}
              >
                careers page
              </Link>{" "}
              carries whatever is current, and{" "}
              <a
                href={`mailto:${CAREERS_PUBLIC}`}
                className="underline underline-offset-4"
                style={{ color: "#e2bd72" }}
              >
                {CAREERS_PUBLIC}
              </a>{" "}
              reaches us directly.
            </p>
          </div>
        ) : (
          <ApplyForm job={job} publicAddress={CAREERS_PUBLIC} />
        )}
      </div>
    </div>
  );
}

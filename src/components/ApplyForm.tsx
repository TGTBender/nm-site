"use client";

import { useState } from "react";
import Link from "next/link";

import {
  APPLICANT_CONSENT,
  HEARD_ABOUT_US,
  REFERRAL_SOURCE,
} from "@/lib/applicant-consent";
import type { Job } from "@/lib/jobs";

/**
 * Applying for one role, in three steps — the founder's design.
 *
 * ITS OWN COMPONENT RATHER THAN InquiryForm. That one is driven by a
 * fixed field spec and a zod schema per lane; this form's questions come
 * from the role and change per posting. Making one control do both would
 * put a runtime-built schema inside a component whose whole value is
 * that its fields are known in advance.
 *
 * ITS OWN STYLES RATHER THAN form-styles.ts, for the same reason the
 * role page uses literal hex: the careers screens are a green-and-cream
 * design of their own, and the shared input vocabulary belongs to the
 * near-black marketing pages. Borrowing it here made the form look like
 * it had been pasted in from another site, which is what it was.
 *
 * THE QUESTIONS ARE THE ROLE'S. knockouts and questions are imported
 * from the description file and stored on the job, so writing a new
 * question is editing a document, not editing this file.
 *
 * THE CHECKS ARE BUTTONS, NOT CHECKBOXES, and that is from the design.
 * It matters beyond looks: an unticked box and a deliberate "No" are
 * identical in the data, and on a knockout that difference decides the
 * application. Two buttons cannot be left ambiguous — either one is
 * pressed or the answer is missing, and a missing one is named below
 * rather than submitted as a silent No. A "No" never rejects anybody; it
 * flags the application for a person to read.
 *
 * NO FILE UPLOAD YET. The design has an optional resume box; it needs a
 * private bucket and signed links, which is its own piece of work. The
 * page does not pretend otherwise — it promises ten minutes and no cover
 * letter, and the written answers are what we said we would read.
 */

type Props = { job: Job; publicAddress: string };

type State =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "already" }
  | { kind: "error"; message: string };

const FIELD: React.CSSProperties = {
  background: "#161d17",
  color: "#f5efe6",
  border: "1px solid rgba(255,255,255,0.2)",
  borderRadius: "2px",
  padding: "13px 14px",
  font: "inherit",
  fontSize: "15px",
  width: "100%",
};

const LABEL: React.CSSProperties = {
  fontSize: "14px",
  color: "rgba(245,239,230,0.85)",
  display: "block",
  marginBottom: "8px",
};

function Step({
  n,
  title,
  note,
  children,
}: {
  n: number;
  title: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className="py-9 sm:py-10"
      style={{ borderTop: "1px solid rgba(255,255,255,0.12)" }}
    >
      <h2 className="font-display text-[24px] leading-tight sm:text-[28px]">
        {n}. {title}
      </h2>
      {note && (
        <p
          className="mt-2.5 text-[14px] leading-relaxed"
          style={{ color: "rgba(245,239,230,0.7)" }}
        >
          {note}
        </p>
      )}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span style={LABEL}>{label}</span>
      {children}
    </label>
  );
}

export default function ApplyForm({ job, publicAddress }: Props) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [knockouts, setKnockouts] = useState<string[]>(
    job.knockouts.map(() => ""),
  );
  const [source, setSource] = useState("");
  const [counts, setCounts] = useState<number[]>(job.questions.map(() => 0));
  const [missing, setMissing] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    /* Checked here because the buttons are not inputs the browser can
       validate for us. Reported as a count rather than a generic "please
       complete the form", so somebody knows what to look for. */
    if (knockouts.some((a) => !a)) {
      setMissing(true);
      setState({ kind: "idle" });
      return;
    }
    setMissing(false);
    setState({ kind: "sending" });

    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          slug: job.slug,
          full_name: String(fd.get("full_name") ?? ""),
          email: String(fd.get("email") ?? ""),
          phone: String(fd.get("phone") ?? ""),
          city: String(fd.get("city") ?? ""),
          linkedin: String(fd.get("linkedin") ?? ""),
          source,
          referred_by: String(fd.get("referred_by") ?? ""),
          consent: fd.get("consent") === "on",
          website: String(fd.get("website") ?? ""),
          knockout_answers: knockouts,
          answers: job.questions.map((_, i) =>
            String(fd.get(`answer-${i}`) ?? ""),
          ),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        duplicate?: boolean;
      };

      if (res.ok) {
        setState({ kind: "sent" });
        return;
      }
      if (body.duplicate) {
        setState({ kind: "already" });
        return;
      }
      setState({
        kind: "error",
        message:
          body.error ??
          `We could not send that. Please email ${publicAddress} and we will pick it up.`,
      });
    } catch {
      setState({
        kind: "error",
        message: `We could not send that. Please email ${publicAddress} and we will pick it up.`,
      });
    }
  }

  if (state.kind === "sent" || state.kind === "already") {
    return (
      <div
        role="status"
        className="rounded-[3px] p-8 sm:p-10"
        style={{ background: "#06382b", border: "1px solid rgba(201,145,42,0.45)" }}
      >
        <div
          className="text-[11px] font-semibold uppercase"
          style={{ letterSpacing: "0.24em", color: "#e2bd72" }}
        >
          {state.kind === "sent" ? "Application received" : "Already with us"}
        </div>
        <p className="font-display mt-4 text-[26px] leading-[1.25] sm:text-[32px]">
          {state.kind === "sent"
            ? "That reached us."
            : "We already have your application."}
        </p>
        <p
          className="mt-4 text-[15px] leading-relaxed"
          style={{ color: "rgba(245,239,230,0.85)" }}
        >
          {state.kind === "sent" ? (
            <>
              You will hear from us within seven days — yes or no, either way. A
              copy is on its way to your inbox. If you hear nothing, write to{" "}
              <a
                href={`mailto:${publicAddress}`}
                className="underline underline-offset-4"
                style={{ color: "#e2bd72" }}
              >
                {publicAddress}
              </a>{" "}
              and chase us on it.
            </>
          ) : (
            <>
              There is one application per person per role, so there is nothing
              more to send. We will be in touch.
            </>
          )}
        </p>
        <Link
          href="/careers"
          className="mt-7 inline-block rounded-[2px] px-6 py-4 text-[11px] font-semibold uppercase"
          style={{
            letterSpacing: "0.22em",
            border: "1px solid rgba(245,239,230,0.35)",
          }}
        >
          See other roles
        </Link>
      </div>
    );
  }

  const sending = state.kind === "sending";

  return (
    <form onSubmit={onSubmit}>
      <Step n={1} title="About you">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Full name">
            <input name="full_name" required autoComplete="name" style={FIELD} />
          </Field>
          <Field label="Email">
            <input name="email" type="email" required autoComplete="email" style={FIELD} />
          </Field>
          <Field label="Phone (optional)">
            <input name="phone" type="tel" autoComplete="tel" style={FIELD} />
          </Field>
          {/* Asked because a territory role is sold on where somebody
              already is — and optional, because somebody moving here next
              month is exactly who we would want to hear from. */}
          <Field label="City and state">
            <input name="city" autoComplete="address-level2" style={FIELD} />
          </Field>
          <Field label="LinkedIn (optional)">
            <input
              name="linkedin"
              type="url"
              inputMode="url"
              placeholder="linkedin.com/in/…"
              style={FIELD}
            />
          </Field>
          <Field label="How did you hear about us?">
            <select
              name="source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              style={FIELD}
            >
              <option value="">Choose one</option>
              {HEARD_ABOUT_US.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </Field>
          {source === REFERRAL_SOURCE && (
            <Field label="Who?">
              <input name="referred_by" style={FIELD} />
            </Field>
          )}
        </div>
      </Step>

      {job.knockouts.length > 0 && (
        <Step
          n={2}
          title="Quick checks"
          note="Each role sets its own checks. These are for this role, and a no is not a no from us — it only means a person reads your application before anything is decided."
        >
          <div>
            {job.knockouts.map((k, i) => (
              <div
                key={k.prompt}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
              >
                <span className="flex-1 text-[15px] leading-relaxed">{k.prompt}</span>
                <span className="flex gap-3">
                  {["Yes", "No"].map((opt) => {
                    const on = knockouts[i] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={on}
                        onClick={() =>
                          setKnockouts((prev) =>
                            prev.map((v, j) => (j === i ? opt : v)),
                          )
                        }
                        style={{
                          font: "inherit",
                          fontSize: "13px",
                          minWidth: "72px",
                          minHeight: "44px",
                          padding: "10px 16px",
                          borderRadius: "2px",
                          cursor: "pointer",
                          background: on ? "#f5efe6" : "transparent",
                          color: on ? "#0b0d0c" : "#f5efe6",
                          border: on
                            ? "1px solid #f5efe6"
                            : "1px solid rgba(245,239,230,0.3)",
                        }}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </span>
              </div>
            ))}
          </div>
          {missing && (
            <p role="alert" className="mt-4 text-[14px]" style={{ color: "#e2bd72" }}>
              {knockouts.filter((a) => !a).length === 1
                ? "One check still needs a yes or a no."
                : `${knockouts.filter((a) => !a).length} checks still need a yes or a no.`}
            </p>
          )}
        </Step>
      )}

      {job.questions.length > 0 && (
        <Step
          n={job.knockouts.length > 0 ? 3 : 2}
          title={job.questions.length === 1 ? "One short answer" : "Two short answers"}
          note="Plain words are perfect. We care about what you did, not how it sounds."
        >
          <div className="flex flex-col gap-8">
            {job.questions.map((q, i) => (
              <label key={q.prompt} className="block">
                <span className="text-[15px] leading-relaxed">{q.prompt}</span>
                <textarea
                  name={`answer-${i}`}
                  required
                  rows={5}
                  maxLength={1200}
                  onChange={(e) =>
                    setCounts((prev) =>
                      prev.map((c, j) => (j === i ? e.target.value.length : c)),
                    )
                  }
                  style={{ ...FIELD, marginTop: "12px", lineHeight: 1.7 }}
                />
                {/* A ceiling, shown, so nobody writes nine hundred words
                    and watches the end of them vanish on submit. */}
                <span
                  className="mt-1.5 block text-right text-[12px]"
                  style={{ color: "rgba(245,239,230,0.45)" }}
                >
                  {(counts[i] ?? 0).toLocaleString()} / 1,200
                </span>
              </label>
            ))}
          </div>
        </Step>
      )}

      {/* Honeypot: hidden, off the tab order, judged on the server. */}
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        style={{
          position: "absolute",
          width: "1px",
          height: "1px",
          overflow: "hidden",
          clip: "rect(0 0 0 0)",
          whiteSpace: "nowrap",
        }}
      />

      <div className="pt-9" style={{ borderTop: "1px solid rgba(255,255,255,0.12)" }}>
        <label
          className="flex items-start gap-3 text-[15px] leading-relaxed"
          style={{ minHeight: "44px", color: "rgba(245,239,230,0.85)" }}
        >
          <input
            type="checkbox"
            name="consent"
            required
            style={{ width: "18px", height: "18px", marginTop: "4px", flexShrink: 0 }}
          />
          <span>
            {APPLICANT_CONSENT.before}
            <Link
              href="/privacy"
              className="underline underline-offset-4"
              style={{ color: "#e2bd72" }}
            >
              {APPLICANT_CONSENT.linkText}
            </Link>
            {APPLICANT_CONSENT.after}
          </span>
        </label>

        {state.kind === "error" && (
          <p
            role="alert"
            className="mt-5 rounded-[2px] px-4 py-3 text-[15px] leading-relaxed"
            style={{
              border: "1px solid rgba(201,145,42,0.45)",
              color: "rgba(245,239,230,0.9)",
            }}
          >
            {state.message}
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-5">
          <button
            type="submit"
            disabled={sending}
            style={{
              font: "inherit",
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              background: "#e8c87a",
              color: "#0b0d0c",
              padding: "18px 32px",
              borderRadius: "2px",
              border: "none",
              cursor: sending ? "default" : "pointer",
              opacity: sending ? 0.7 : 1,
            }}
          >
            {sending ? "Sending…" : "Send application"}
          </button>
          <span className="text-[13px]" style={{ color: "rgba(245,239,230,0.6)" }}>
            Or write to{" "}
            <a
              href={`mailto:${publicAddress}`}
              className="underline underline-offset-4"
              style={{ color: "#e2bd72" }}
            >
              {publicAddress}
            </a>
          </span>
        </div>

        {/* Said plainly because applicants are a standing target for fee
            scams run in a real company's name. We never ask for these, so
            saying so makes the message that does ask obviously not us. */}
        <p
          className="mt-6 text-[13px] leading-relaxed"
          style={{ color: "rgba(245,239,230,0.55)" }}
        >
          A person reads every application. We never ask for your date of birth,
          an ID number or a fee.
        </p>
      </div>
    </form>
  );
}

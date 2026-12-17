"use client";

import { useState } from "react";
import Link from "next/link";

import {
  APPLICANT_CONSENT,
  HEARD_ABOUT_US,
  REFERRAL_SOURCE,
} from "@/lib/applicant-consent";
import { ctaStyle, inputStyle, labelStyle } from "@/lib/form-styles";
import type { Job } from "@/lib/jobs";

/**
 * Applying for one role.
 *
 * ITS OWN COMPONENT RATHER THAN InquiryForm. That one is driven by a fixed
 * field spec and a zod schema per lane; this form's questions come from the
 * role and change per posting. Trying to make one control do both would put
 * a runtime-built schema inside a component whose whole value is that its
 * fields are known in advance.
 *
 * THE QUESTIONS ARE THE ROLE'S. knockouts and questions are imported from
 * the description file and stored on the job, so writing a new question is
 * editing a document, not editing this file.
 *
 * NO FILE UPLOAD, ON PURPOSE. The page promises ten minutes and no cover
 * letter. A CV box turns that into an hour of formatting for the applicant
 * and a pile of attachments for us, and the written answers are the thing
 * we actually said we would read.
 */

type Props = { job: Job; publicAddress: string };

type State =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "already" }
  | { kind: "error"; message: string };

export default function ApplyForm({ job, publicAddress }: Props) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [knockouts, setKnockouts] = useState<string[]>(
    job.knockouts.map(() => ""),
  );
  const [source, setSource] = useState("");
  const [counts, setCounts] = useState<number[]>(job.questions.map(() => 0));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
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
          answers: job.questions.map((_, i) => String(fd.get(`answer-${i}`) ?? "")),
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
        className="mt-6 rounded-xl border border-[var(--hairline)] p-6"
      >
        <p className="font-display text-xl text-[var(--creme)]">
          {state.kind === "sent"
            ? "That reached us."
            : "We already have your application."}
        </p>
        <p className="mt-3 text-[var(--creme)]/75">
          {state.kind === "sent"
            ? "You will hear from us within seven days — yes or no, either way. If you do not, write to " +
              publicAddress +
              " and chase us on it."
            : "There is one application per person per role, so there is nothing more to send. We will be in touch."}
        </p>
      </div>
    );
  }

  const sending = state.kind === "sending";

  return (
    <form onSubmit={onSubmit} noValidate className="mt-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <label className="block">
          <span style={labelStyle}>Your name</span>
          <input
            name="full_name"
            required
            autoComplete="name"
            style={{ ...inputStyle, marginTop: "0.5rem" }}
          />
        </label>

        <label className="block">
          <span style={labelStyle}>Email</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            style={{ ...inputStyle, marginTop: "0.5rem" }}
          />
        </label>

        <label className="block">
          <span style={labelStyle}>Phone (optional)</span>
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            style={{ ...inputStyle, marginTop: "0.5rem" }}
          />
        </label>

        {/* Asked because a territory role is sold on where somebody
            already is. Optional, because somebody moving here next month
            is exactly who we would want to hear from. */}
        <label className="block">
          <span style={labelStyle}>City and state</span>
          <input
            name="city"
            autoComplete="address-level2"
            style={{ ...inputStyle, marginTop: "0.5rem" }}
          />
        </label>

        <label className="block sm:col-span-2">
          <span style={labelStyle}>LinkedIn (optional)</span>
          <input
            name="linkedin"
            type="url"
            inputMode="url"
            placeholder="linkedin.com/in/…"
            style={{ ...inputStyle, marginTop: "0.5rem" }}
          />
        </label>

        <label className="block sm:col-span-2">
          <span style={labelStyle}>How did you hear about us?</span>
          <select
            name="source"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            style={{ ...inputStyle, marginTop: "0.5rem" }}
          >
            <option value="">Choose one</option>
            {HEARD_ABOUT_US.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </label>

        {source === REFERRAL_SOURCE && (
          <label className="block sm:col-span-2">
            <span style={labelStyle}>Who?</span>
            <input
              name="referred_by"
              style={{ ...inputStyle, marginTop: "0.5rem" }}
            />
          </label>
        )}

        {/* Yes/no checks, as radio pairs rather than a checkbox: an
            unticked box and "no" look identical in the data, and on a
            knockout the difference decides the application. */}
        {job.knockouts.map((k, i) => (
          <fieldset key={k.prompt} className="sm:col-span-2">
            <legend className="text-[15px] leading-relaxed text-[var(--creme)]/85">
              {k.prompt}
            </legend>
            <div className="mt-3 flex gap-5">
              {["Yes", "No"].map((opt) => (
                <label
                  key={opt}
                  className="nm-tap flex items-center gap-2 text-[15px] text-[var(--creme)]/85"
                  style={{ minHeight: "44px" }}
                >
                  <input
                    type="radio"
                    name={`knockout-${i}`}
                    value={opt}
                    required
                    checked={knockouts[i] === opt}
                    onChange={() =>
                      setKnockouts((prev) =>
                        prev.map((v, j) => (j === i ? opt : v)),
                      )
                    }
                    style={{ width: "18px", height: "18px" }}
                  />
                  {opt}
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        {job.questions.map((q, i) => (
          <label key={q.prompt} className="block sm:col-span-2">
            <span className="text-[15px] leading-relaxed text-[var(--creme)]/85">
              {q.prompt}
            </span>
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
              style={{
                ...inputStyle,
                height: "auto",
                padding: "0.75rem 1rem",
                marginTop: "0.75rem",
                lineHeight: 1.7,
              }}
            />
            {/* A ceiling, shown, so nobody writes nine hundred words and
                watches the end of them vanish on submit. */}
            <span className="mt-1 block text-right text-xs text-[var(--creme)]/45">
              {(counts[i] ?? 0).toLocaleString()} / 1,200
            </span>
          </label>
        ))}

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
      </div>

      <label
        className="mt-7 flex items-start gap-3 text-[15px] leading-relaxed text-[var(--creme)]/85"
        style={{ minHeight: "44px" }}
      >
        <input
          type="checkbox"
          name="consent"
          required
          style={{ width: "18px", height: "18px", marginTop: "4px", flexShrink: 0 }}
        />
        <span>
          {APPLICANT_CONSENT.before}
          <Link href="/privacy" className="nm-link underline underline-offset-4">
            {APPLICANT_CONSENT.linkText}
          </Link>
          {APPLICANT_CONSENT.after}
        </span>
      </label>

      {state.kind === "error" && (
        <p
          role="alert"
          className="mt-5 rounded-lg border border-[var(--gold)]/30 px-4 py-3 text-[15px] leading-relaxed text-[var(--creme)]/85"
        >
          {state.message}
        </p>
      )}

      <div className="mt-7 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={sending} style={ctaStyle}>
          {sending ? "Sending…" : "Send my application"}
        </button>
        <span className="text-sm text-[var(--creme)]/55">
          Or write to{" "}
          <a href={`mailto:${publicAddress}`} className="nm-link underline underline-offset-4">
            {publicAddress}
          </a>
        </span>
      </div>

      {/* Said plainly because applicants are a target for fee scams run
          in a real company's name. We never ask for these, so saying so
          here makes the message that does ask obviously not us. */}
      <p className="mt-5 text-sm text-[var(--creme)]/55">
        A person reads every application. We never ask for your date of birth,
        an ID number or a fee.
      </p>
    </form>
  );
}

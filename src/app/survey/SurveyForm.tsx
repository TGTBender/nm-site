"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

import { CONTACT_FIELDS, STATES, visibleSections, type Question } from "@/lib/surveyQuestions";

import styles from "./survey.module.css";

type Answers = Record<string, unknown>;

/**
 * The form itself.
 *
 * SECTIONS ARE DERIVED, NOT PAGED. Everything is on one screen and the
 * nursery section appears the moment somebody says they are a wholesale
 * or container nursery. A grower answering three extra questions they can
 * see coming is a better five minutes than a wizard that hides how much
 * is left.
 *
 * VALIDATION HAPPENS TWICE, deliberately. missing() runs here so nobody
 * waits on a round trip to be told they skipped question four, and
 * /api/survey checks the same list again because a client can send
 * anything. Both read lib/surveyQuestions.ts, so they cannot disagree
 * about which questions were asked.
 */
export default function SurveyForm({ refCode }: { refCode: string }) {
  const [answers, setAnswers] = useState<Answers>({});
  const [contact, setContact] = useState<Record<string, string>>({ state: "" });
  const [firstInLine, setFirstInLine] = useState(false);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  const sections = useMemo(() => visibleSections(answers), [answers]);

  const set = (id: string, v: unknown) => setAnswers((a) => ({ ...a, [id]: v }));

  /** The first thing still unanswered, by its own label. */
  function missing(): string | null {
    for (const s of sections) {
      for (const q of s.questions) {
        if (!q.required) continue;
        const v = answers[q.id];
        if (v === undefined || v === "" || (Array.isArray(v) && v.length === 0)) return q.label;
      }
    }
    for (const f of CONTACT_FIELDS) {
      if (f.required && !contact[f.id]?.trim()) return f.label;
    }
    if (!contact.state) return "State";
    if (!consent) return "Permission to contact you";
    return null;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const m = missing();
    if (m) {
      setError(`Please answer: ${m}`);
      return;
    }
    setStatus("sending");
    setError("");

    /* THE UNIT THE SELECT WAS ALREADY SHOWING.
       A unit dropdown renders its first option as selected but writes
       nothing to state until somebody changes it, so a respondent who
       accepts the default sent a bare "40" with no unit at all — and
       tons, cubic yards and bags are a hundredfold apart in the one
       number this survey exists to collect. Filled in here rather than
       during render, because what the screen showed is only knowable
       at the point of sending, and writing state while rendering is
       the other kind of bug. */
    const withUnits: Answers = { ...answers };
    for (const s of sections) {
      for (const q of s.questions) {
        if (q.kind !== "number" || !q.unitOptions?.length) continue;
        const v = withUnits[q.id];
        if (v === undefined || v === "") continue;
        const unitId = `${q.id}_unit`;
        if (!withUnits[unitId]) withUnits[unitId] = q.unitOptions[0]?.value ?? "";
      }
    }

    try {
      const res = await fetch("/api/survey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: withUnits,
          contact,
          firstInLine,
          consent,
          refCode,
          website,
        }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || "Something went wrong.");
      }
      setStatus("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  if (status === "done") {
    return (
      <main className={styles.page}>
        <div className={styles.card}>
          <Header />
          <h1 className={styles.title}>Thank you.</h1>
          <p className={styles.lead}>
            {firstInLine
              ? "You're on our founding buyer list. When we open, you get first pick of supply and a Founding Buyer label on your account, and you're first in line for a sample bag when they're ready, with stickers, business cards and a founding customer window decal for your shop."
              : "Your answers are in. They help us build supply around businesses like yours."}
          </p>
          <p className={styles.muted}>We&rsquo;ll be in touch before we open in early 2027.</p>
          <Link className={styles.button} href="/">
            See what we&rsquo;re building
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <form className={styles.card} onSubmit={submit} noValidate>
        <Header />
        <h1 className={styles.title}>Founding buyer survey</h1>
        <p className={styles.lead}>
          Before we open, we&rsquo;re asking nurseries, landscapers, garden centers and arborists in
          Texas and Louisiana how they buy soil, mixes and amendments today. It takes about five
          minutes.
        </p>
        <ul className={styles.perks}>
          <li>Finish it and you get first pick of supply when we open.</li>
          <li>A Founding Buyer label on your account.</li>
          <li>
            First in line for a Nature&rsquo;s Mastermind sample bag when they&rsquo;re ready, with
            stickers, business cards and a founding customer window decal for your shop.
          </li>
          <li>No cost and no commitment. We don&rsquo;t ask about price.</li>
        </ul>

        {sections.map((s, i) => (
          <fieldset key={s.id} className={styles.section}>
            <legend className={styles.sectionTitle}>
              <span className={styles.step}>{i + 1}</span>
              {s.title}
            </legend>
            {s.intro && <p className={styles.muted}>{s.intro}</p>}
            {s.questions.map((q) => (
              <Field key={q.id} q={q} answers={answers} set={set} />
            ))}
          </fieldset>
        ))}

        <fieldset className={styles.section}>
          <legend className={styles.sectionTitle}>
            <span className={styles.step}>{sections.length + 1}</span>
            How we reach you
          </legend>
          <div className={styles.grid}>
            {CONTACT_FIELDS.map((f) => (
              <label key={f.id} className={styles.label}>
                {f.label}
                {f.required && <span className={styles.req}> *</span>}
                <input
                  className={styles.input}
                  type={f.type}
                  autoComplete={
                    f.id === "email"
                      ? "email"
                      : f.id === "phone"
                        ? "tel"
                        : f.id === "business_name"
                          ? "organization"
                          : f.id === "contact_name"
                            ? "name"
                            : f.id === "city"
                              ? "address-level2"
                              : "on"
                  }
                  value={contact[f.id] ?? ""}
                  onChange={(e) => setContact((c) => ({ ...c, [f.id]: e.target.value }))}
                />
              </label>
            ))}
            <label className={styles.label}>
              State<span className={styles.req}> *</span>
              <select
                className={styles.input}
                value={contact.state}
                onChange={(e) => setContact((c) => ({ ...c, state: e.target.value }))}
              >
                <option value="">Choose one</option>
                {STATES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* THE WORDING IS THE PROMISE. It says what they get and, in the
              same sentence, what is not promised — no price, no supply
              amount, no sample date. Changing it is changing what somebody
              agreed to, so a new version belongs in a new paragraph rather
              than an edit to this one. */}
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={firstInLine}
              onChange={(e) => setFirstInLine(e.target.checked)}
            />
            <span>
              Yes, put me on the founding buyer list: first pick of supply when Nature&rsquo;s
              Mastermind opens, a Founding Buyer label, and first in line for a sample bag (with
              stickers, business cards and a founding customer window decal) when they&rsquo;re
              ready. I understand this isn&rsquo;t an order, and no price, supply amount or sample
              date is promised.
            </span>
          </label>

          <label className={styles.check}>
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            <span>
              Nature&rsquo;s Mastermind may contact me about my answers and when it opens.
              <span className={styles.req}> *</span>
            </span>
          </label>

          <p className={styles.fine}>
            We use your answers to plan our supply and keep them with your business record. We
            don&rsquo;t sell them or share them outside Nature&rsquo;s Mastermind. Ask us any time to
            stop contacting you or to delete your answers: nm@thegreenestthumb.org.
          </p>
        </fieldset>

        {/* Honeypot. A real person never sees it; a bot that fills every
            field tells us so, and the API answers them exactly as it
            answers a success. */}
        <input
          className={styles.hp}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <button className={styles.button} type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending..." : "Send my answers"}
        </button>
      </form>
    </main>
  );
}

function Header() {
  return (
    <div className={styles.brand}>
      {/* The site's own seal, the one the header and footer already use.
          The brief named nm-logo.png, which this repo does not have. */}
      <Image
        src="/logo.jpg"
        alt="Nature's Mastermind"
        width={56}
        height={56}
        priority
        className={styles.logo}
      />
      <span className={styles.wordmark}>Nature&rsquo;s Mastermind</span>
    </div>
  );
}

function Field({
  q,
  answers,
  set,
}: {
  q: Question;
  answers: Answers;
  set: (id: string, v: unknown) => void;
}) {
  const v = answers[q.id];
  const otherId = `${q.id}_other`;
  const req = "required" in q && q.required ? <span className={styles.req}> *</span> : null;

  switch (q.kind) {
    case "single":
      return (
        <div className={styles.q}>
          <p className={styles.qLabel}>
            {q.label}
            {req}
          </p>
          <div className={styles.chips}>
            {q.options.map((op) => (
              <label
                key={op.value}
                className={`${styles.chip} ${v === op.value ? styles.chipOn : ""}`}
              >
                <input
                  type="radio"
                  name={q.id}
                  value={op.value}
                  checked={v === op.value}
                  onChange={() => set(q.id, op.value)}
                />
                {op.label}
              </label>
            ))}
          </div>
          {q.otherText && v === "other" && (
            <input
              className={styles.input}
              placeholder="Tell us more"
              value={(answers[otherId] as string) ?? ""}
              onChange={(e) => set(otherId, e.target.value)}
            />
          )}
        </div>
      );

    case "multi": {
      const arr = Array.isArray(v) ? (v as string[]) : [];
      const toggle = (val: string) =>
        set(q.id, arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
      return (
        <div className={styles.q}>
          <p className={styles.qLabel}>
            {q.label}
            {req}
          </p>
          <div className={styles.chips}>
            {q.options.map((op) => (
              <label
                key={op.value}
                className={`${styles.chip} ${arr.includes(op.value) ? styles.chipOn : ""}`}
              >
                <input
                  type="checkbox"
                  checked={arr.includes(op.value)}
                  onChange={() => toggle(op.value)}
                />
                {op.label}
              </label>
            ))}
          </div>
          {q.otherText && arr.includes("other") && (
            <input
              className={styles.input}
              placeholder="Tell us more"
              value={(answers[otherId] as string) ?? ""}
              onChange={(e) => set(otherId, e.target.value)}
            />
          )}
        </div>
      );
    }

    case "number": {
      const unitId = `${q.id}_unit`;
      return (
        <div className={styles.q}>
          <p className={styles.qLabel}>
            {q.label}
            {req}
          </p>
          <div className={styles.row}>
            <input
              className={styles.input}
              type="number"
              inputMode="decimal"
              min={q.min}
              max={q.max}
              value={(v as string) ?? ""}
              onChange={(e) => set(q.id, e.target.value)}
            />
            {q.unitOptions && (
              <select
                className={styles.input}
                value={(answers[unitId] as string) ?? q.unitOptions[0]?.value ?? ""}
                onChange={(e) => set(unitId, e.target.value)}
              >
                {q.unitOptions.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      );
    }

    case "yesno":
      return (
        <div className={styles.q}>
          <p className={styles.qLabel}>
            {q.label}
            {req}
          </p>
          <div className={styles.chips}>
            {(["yes", "no"] as const).map((val) => (
              <label key={val} className={`${styles.chip} ${v === val ? styles.chipOn : ""}`}>
                <input
                  type="radio"
                  name={q.id}
                  value={val}
                  checked={v === val}
                  onChange={() => set(q.id, val)}
                />
                {val === "yes" ? "Yes" : "No"}
              </label>
            ))}
          </div>
        </div>
      );

    case "textarea":
      return (
        <label className={styles.q}>
          <span className={styles.qLabel}>
            {q.label}
            {req}
          </span>
          <textarea
            className={styles.input}
            rows={3}
            placeholder={q.placeholder}
            value={(v as string) ?? ""}
            onChange={(e) => set(q.id, e.target.value)}
          />
        </label>
      );

    default:
      return (
        <label className={styles.q}>
          <span className={styles.qLabel}>
            {q.label}
            {req}
          </span>
          <input
            className={styles.input}
            placeholder={"placeholder" in q ? q.placeholder : undefined}
            value={(v as string) ?? ""}
            onChange={(e) => set(q.id, e.target.value)}
          />
        </label>
      );
  }
}

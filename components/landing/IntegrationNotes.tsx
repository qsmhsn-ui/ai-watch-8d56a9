"use client";

import { motion } from "motion/react";
import { BlurFade } from "@/components/registry/magicui/blur-fade";
import { NOTES } from "@/lib/landing/dict";

/**
 * Engineering notes — the part of the docs/terminal archetype that wins
 * trust by being explicit. Five concrete facts: latency, deduping, auth,
 * export, rate limits. Each renders as a key/value row, mono, hard-edged.
 */
export function IntegrationNotes() {
  return (
    <section
      id={NOTES.id}
      aria-labelledby="notes-heading"
      className="relative border-b border-border bg-card"
    >
      <div className="mx-auto max-w-[var(--design-container)] px-6 py-[var(--design-section-y)] lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-14">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              {NOTES.eyebrow}
            </p>
            <h2
              id="notes-heading"
              className="mt-4 font-display text-[clamp(1.875rem,3.5vw,2.75rem)] font-bold leading-[1.05] tracking-[-0.02em] text-foreground"
            >
              {NOTES.title}
            </h2>
          </div>
          <p className="self-end font-mono text-sm leading-7 text-muted-foreground lg:text-[15px]">
            {NOTES.sub}
          </p>
        </div>

        <div className="mt-12 grid gap-px border border-border bg-border lg:grid-cols-[1.1fr_0.9fr]">
          {/* LEFT — the five notes as a stack of key/value rows. */}
          <dl className="flex flex-col gap-px bg-border">
            {NOTES.items.map((it, i) => (
              <motion.div
                key={it.k}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3, margin: "0px 0px -8% 0px" }}
                transition={{
                  duration: 0.45,
                  ease: [0.16, 1, 0.3, 1],
                  delay: i * 0.05}}
                className="grid grid-cols-[160px_1fr] gap-6 bg-background px-6 py-5"
              >
                <dt className="flex items-start gap-2 font-mono text-[11.5px] uppercase tracking-[0.16em] text-muted-foreground">
                  <span
                    aria-hidden
                    className="mt-2 inline-block h-px w-4 bg-[color:var(--design-accent)]"
                  />
                  <span>{it.k}</span>
                </dt>
                <dd className="font-mono text-[13px] leading-6 text-foreground">
                  {it.v}
                </dd>
              </motion.div>
            ))}
          </dl>

          {/* RIGHT — a "request shape" preview. Stays as a code-flavored
              panel so the section reads as docs, not as testimonials. */}
          <BlurFade inView inViewMargin="-10%" delay={0.15}>
            <div className="flex h-full flex-col bg-background">
              <div className="flex items-center justify-between border-b border-white/10 bg-[#0A0A0B] px-4 py-2.5 text-[#FAFAF9]">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em]">
                  example · POST /api/notify/scan
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FAFAF9]/60">
                  json
                </span>
              </div>
              <pre className="flex-1 overflow-x-auto bg-background p-5 font-mono text-[12.5px] leading-6 text-foreground">
                <code>{`{
  "source": "openrouter",
  "scanned_at": "2025-01-14T12:04:33Z",
  "matches": [
    {
      "id": "rel_8f3a",
      "title": "gpt-image-1.5",
      "kind": "AI model",
      "watch_id": "w_2k19",
      "matched_keyword": "openai",
      "notify": ["email"]
    },
    {
      "id": "rel_8f41",
      "title": "Kling 2.1",
      "kind": "AI model",
      "watch_id": "w_9d02",
      "matched_keyword": "video-gen",
      "notify": ["email", "webhook"]
    }
  ],
  "queued": 12,
  "deduped": 4
}`}</code>
              </pre>
            </div>
          </BlurFade>
        </div>
      </div>
    </section>
  );
}
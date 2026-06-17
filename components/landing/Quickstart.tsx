"use client";

import { motion } from "motion/react";
import { BlurFade } from "@/components/registry/magicui/blur-fade";
import { QUICKSTART } from "@/lib/landing/dict";

/**
 * Quickstart — three command-style steps. The docs/terminal archetype
 * wants users to feel they're pasting into a shell, not reading a feature
 * grid. We keep the visual register (mono code, $ prompt, // comment) but
 * the prose around each step stays product-literate.
 */
export function Quickstart() {
  return (
    <section
      id={QUICKSTART.id}
      aria-labelledby="quickstart-heading"
      className="relative border-b border-border bg-background"
    >
      <div className="mx-auto max-w-[var(--design-container)] px-6 py-[var(--design-section-y)] lg:px-10">
        <SectionHead
          id="quickstart-heading"
          eyebrow={QUICKSTART.eyebrow}
          title={QUICKSTART.title}
          sub={QUICKSTART.sub}
        />

        <ol className="mt-14 grid gap-px border border-border bg-border lg:grid-cols-3">
          {QUICKSTART.steps.map((step, i) => (
            <motion.li
              key={step.n}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25, margin: "0px 0px -10% 0px" }}
              transition={{
                duration: 0.5,
                ease: [0.16, 1, 0.3, 1],
                delay: i * 0.08}}
              className="flex flex-col gap-4 bg-background p-7"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                  step
                </span>
                <span className="font-mono text-[12px] tabular-nums text-[color:var(--design-accent)]">
                  {step.n}
                </span>
              </div>

              <h3 className="font-display text-2xl font-semibold tracking-[-0.01em] text-foreground">
                {step.title}
              </h3>

              <div className="border border-border bg-card p-3.5 font-mono text-[12.5px] leading-6 text-card-foreground">
                <div className="flex items-start gap-2">
                  <span aria-hidden className="select-none text-[color:var(--design-accent)]">
                    $
                  </span>
                  <code className="break-all text-foreground">{step.cmd}</code>
                </div>
              </div>

              <p className="font-mono text-[12px] leading-6 text-muted-foreground">
                <span aria-hidden className="mr-1 select-none text-muted-foreground/60">
                  //
                </span>
                {step.note}
              </p>
            </motion.li>
          ))}
        </ol>

        <BlurFade inView inViewMargin="-10%" delay={0.1}>
          <p className="mt-8 font-mono text-[12px] uppercase tracking-[0.16em] text-muted-foreground">
            <span aria-hidden className="mr-2 text-[color:var(--design-accent)]">
              ✓
            </span>
            works with any HTTP client · curl · bash · postman · insomnia
          </p>
        </BlurFade>
      </div>
    </section>
  );
}

function SectionHead({
  id,
  eyebrow,
  title,
  sub}: {
  id: string;
  eyebrow: string;
  title: string;
  sub: string;
}) {
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-14">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
          {eyebrow}
        </p>
        <h2
          id={id}
          className="mt-4 font-display text-[clamp(1.875rem,3.5vw,2.75rem)] font-bold leading-[1.05] tracking-[-0.02em] text-foreground"
        >
          {title}
        </h2>
      </div>
      <p className="self-end font-mono text-sm leading-7 text-muted-foreground lg:text-[15px]">
        {sub}
      </p>
    </div>
  );
}
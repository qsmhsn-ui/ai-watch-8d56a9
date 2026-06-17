"use client";

import { motion } from "motion/react";
import { AnimatedList } from "@/components/registry/magicui/animated-list";
import { BorderBeam } from "@/components/registry/magicui/border-beam";
import { TRACE } from "@/lib/landing/dict";

/**
 * Live trace — the product's signature moment.
 *
 * - A panel that mimics the in-app /app/feed view: a stack of release
 *   cards, each with a pulse dot (recent) or static dot (older).
 * - The topmost card wears a BorderBeam so the eye locks onto "this one
 *   just landed".
 * - The whole list cycles via AnimatedList — items arrive from the top,
 *   pulse on entry, settle. It's the docs/terminal version of a live ticker.
 */
export function LiveTrace() {
  return (
    <section
      id={TRACE.id}
      aria-labelledby="trace-heading"
      className="relative border-b border-border bg-background"
    >
      <div className="mx-auto grid max-w-[var(--design-container)] gap-12 px-6 py-[var(--design-section-y)] lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:px-10">
        {/* LEFT — copy column. */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3, margin: "0px 0px -10% 0px" }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="self-start"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
            {TRACE.eyebrow}
          </p>
          <h2
            id="trace-heading"
            className="mt-4 font-display text-[clamp(1.875rem,3.5vw,2.75rem)] font-bold leading-[1.05] tracking-[-0.02em] text-foreground"
          >
            {TRACE.title}
          </h2>
          <p className="mt-5 max-w-md text-sm leading-7 text-muted-foreground lg:text-[15px]">
            {TRACE.sub}
          </p>

          <ul className="mt-8 flex flex-col gap-3 font-mono text-[12px] text-muted-foreground">
            <li className="flex items-start gap-3">
              <span aria-hidden className="mt-1.5 h-1.5 w-1.5 bg-[color:var(--design-accent)]" />
              <span>
                <span className="font-bold text-foreground">matched</span> — release
                scored against your active watchlist, notification fired.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span aria-hidden className="mt-1.5 h-1.5 w-1.5 bg-muted-foreground" />
              <span>
                <span className="font-bold text-foreground">queued</span> — visible
                in the feed, no match against your watches, no alert.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span aria-hidden className="mt-1.5 h-1.5 w-1.5 border border-muted-foreground" />
              <span>
                <span className="font-bold text-foreground">deduped</span> — same
                release seen via a second source inside the 24h window.
              </span>
            </li>
          </ul>

          <p className="mt-10 max-w-md font-mono text-[11.5px] leading-6 text-muted-foreground">
            {TRACE.footnote}
          </p>
        </motion.div>

        {/* RIGHT — the feed panel itself. */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2, margin: "0px 0px -10% 0px" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
          className="relative self-stretch"
        >
          <div className="relative overflow-hidden border border-border bg-card">
            {/* BorderBeam on the topmost card to mark "this just arrived" */}
            <BorderBeam
              size={48}
              duration={5}
              colorFrom="var(--design-accent)"
              colorTo="var(--design-accent)"
              borderWidth={1}
            />

            <FeedHeader />

            <div className="relative bg-card">
              {/* Two static cards at the bottom — they show older items the
                  user has already seen. They're NOT inside the AnimatedList
                  so they remain visible at all times and the section always
                  reads as a populated feed (not a list slowly growing from
                  zero — the "dead product" anti-pattern). */}
              <ul className="flex flex-col">
                {TRACE.events.slice(2).map((ev, i) => (
                  <ReleaseCard key={`old-${i}`} ev={ev} faded />
                ))}
              </ul>

              {/* The animated top — new arrivals cycle in. */}
              <AnimatedList delay={2200} className="gap-0">
                {[TRACE.events[1]!, TRACE.events[0]!].map((ev, i) => (
                  <ReleaseCard key={`new-${i}`} ev={ev} highlight />
                ))}
              </AnimatedList>
            </div>

            <FeedFooter />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function FeedHeader() {
  // Intentionally dark in both modes — matches the terminal metaphor from
  // the hero. Per rule: fixed dark bg + fixed light text + fixed subtle
  // border (white/10) so it stays a "console" surface in both modes.
  return (
    <div className="flex items-center justify-between border-b border-white/10 bg-[#0A0A0B] px-4 py-2.5 text-[#FAFAF9]">
      <div className="flex items-center gap-3">
        <span aria-hidden className="relative inline-flex h-2 w-2">
          <span className="absolute inline-block h-full w-full animate-ping bg-[color:var(--design-accent)] opacity-75" />
          <span className="relative inline-block h-2 w-2 bg-[color:var(--design-accent)]" />
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.2em]">
          /app/feed · live
        </span>
      </div>
      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FAFAF9]/70">
        ↻ 30s
      </span>
    </div>
  );
}

function FeedFooter() {
  return (
    <div className="flex items-center justify-between border-t border-border bg-background/60 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted-foreground">
      <span>showing 6 of 1,284</span>
      <span className="text-[color:var(--design-accent)]">view all →</span>
    </div>
  );
}

function ReleaseCard({
  ev,
  faded,
  highlight}: {
  ev: (typeof TRACE.events)[number];
  faded?: boolean;
  highlight?: boolean;
}) {
  return (
    <article
      className={[
        "relative grid grid-cols-[auto_1fr_auto] items-start gap-x-4 gap-y-2 border-b border-border px-4 py-3.5",
        "transition-colors",
        highlight ? "bg-card" : "bg-card/80",
        faded ? "opacity-90" : ""].join(" ")}
    >
      {/* Top row: dot + title + timestamp */}
      <div className="row-span-2 pt-1.5">
        {ev.matched ? <PulseDot /> : <StaticDot />}
      </div>
      <div className="min-w-0">
        <h3 className="truncate font-mono text-[13.5px] font-medium leading-snug text-foreground">
          {ev.title}
        </h3>
      </div>
      <time className="font-mono text-[11px] tabular-nums text-muted-foreground">
        {ev.t}
      </time>

      {/* Bottom row: meta + tag */}
      <span aria-hidden className="select-none" />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-1 w-1 bg-muted-foreground" />
          {ev.kind}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-1 w-1 bg-muted-foreground" />
          {ev.source}
        </span>
        <span
          className={[
            "px-1.5 py-px",
            ev.matched
              ? "bg-[color-mix(in_srgb,var(--design-accent)_15%,transparent)] text-[color:var(--design-accent)]"
              : "bg-secondary text-secondary-foreground"].join(" ")}
        >
          {ev.tag}
        </span>
      </div>
      <a
        href="#"
        className="self-end font-mono text-[11px] uppercase tracking-[0.14em] text-foreground hover:text-[color:var(--design-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        onClick={(e) => e.preventDefault()}
      >
        open ↗
      </a>
    </article>
  );
}

function PulseDot() {
  return (
    <span aria-hidden className="relative inline-flex h-2.5 w-2.5 items-center justify-center">
      <span className="absolute inline-block h-full w-full animate-ping bg-[color:var(--design-accent)] opacity-70" />
      <span className="relative inline-block h-2.5 w-2.5 bg-[color:var(--design-accent)]" />
    </span>
  );
}

function StaticDot() {
  return <span aria-hidden className="inline-block h-2 w-2 bg-muted-foreground/70" />;
}
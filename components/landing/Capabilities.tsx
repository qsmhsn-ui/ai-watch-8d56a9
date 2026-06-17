"use client";

import { motion } from "motion/react";
import { NumberTicker } from "@/components/registry/magicui/number-ticker";
import { Marquee } from "@/components/registry/magicui/marquee";
import { OrbitingCircles } from "@/components/registry/magicui/orbiting-circles";
import { CAPABILITIES } from "@/lib/landing/dict";

/**
 * Capabilities — the four upstream sources, shown as a scannable row table
 * with a NumberTicker stats band beneath. The Marquee up top is a low-key
 * "what we watch" strip of source names, kept tight so it reads as a label
 * not a logo wall (we don't ship fake source logos).
 */
export function Capabilities() {
  return (
    <section
      id={CAPABILITIES.id}
      aria-labelledby="sources-heading"
      className="relative border-b border-border bg-card"
    >
      <div className="mx-auto max-w-[var(--design-container)] px-6 py-[var(--design-section-y)] lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-14">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              {CAPABILITIES.eyebrow}
            </p>
            <h2
              id="sources-heading"
              className="mt-4 font-display text-[clamp(1.875rem,3.5vw,2.75rem)] font-bold leading-[1.05] tracking-[-0.02em] text-foreground"
            >
              {CAPABILITIES.title}
            </h2>
          </div>
          <p className="self-end font-mono text-sm leading-7 text-muted-foreground lg:text-[15px]">
            {CAPABILITIES.sub}
          </p>
        </div>

        {/* Orbital hub — the four upstream sources literally orbiting a
            central radar dot. Plays the design-law's "broadcast" word
            visually: signals arrive from four directions, the radar sits
            at the center, the eye reads rotation. Kept modest in size so
            it reads as a diagram, not a hero. */}
        <div className="relative mt-14 grid grid-cols-1 items-center gap-6 border border-border bg-background px-6 py-10 sm:py-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10 lg:px-10">
          <div className="flex flex-col gap-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              radar hub · 4 sources online
            </p>
            <p className="font-display text-2xl font-semibold leading-tight tracking-[-0.01em] text-foreground sm:text-3xl">
              Every upstream feeds the same timeline.
            </p>
            <p className="max-w-md font-mono text-[12.5px] leading-6 text-muted-foreground">
              Product Hunt, Hacker News, OpenRouter, and GitHub Releases each
              get their own poll cadence. The radar normalizes the cadence and
              writes a single feed.
            </p>
          </div>

          <div
            aria-hidden
            className="relative mx-auto flex h-[260px] w-[260px] items-center justify-center"
          >
            <OrbitingCircles radius={105} duration={28} path iconSize={42}>
              <OrbitChip label="PH" />
              <OrbitChip label="HN" reverse />
              <OrbitChip label="OR" />
              <OrbitChip label="GH" reverse />
            </OrbitingCircles>
            <OrbitingCircles radius={60} duration={18} path iconSize={28}>
              <OrbitChip label="AI" small />
              <OrbitChip label="↗" small reverse />
              <OrbitChip label="✦" small />
            </OrbitingCircles>
            {/* Central radar hub: a hard square with the accent dot. */}
            <span className="relative inline-flex h-12 w-12 items-center justify-center border border-border bg-card">
              <span className="relative inline-flex h-2.5 w-2.5">
                <span className="absolute inline-block h-full w-full animate-ping bg-[color:var(--design-accent)] opacity-70" />
                <span className="relative inline-block h-2.5 w-2.5 bg-[color:var(--design-accent)]" />
              </span>
            </span>
          </div>
        </div>

        {/* Marquee: source name strip — no logos, just the names. Quiet
            decoration that hints at the breadth of what we watch. */}
        <div className="relative mt-12 overflow-hidden border border-border bg-background">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-background to-transparent"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-background to-transparent"
          />
          <Marquee className="py-4 [--duration:32s] [--gap:3rem]" pauseOnHover>
            {[
              "Product Hunt",
              "Hacker News",
              "OpenRouter",
              "GitHub Releases",
              "RSS · custom",
              "Webhook · custom"].map((name) => (
              <span
                key={name}
                className="font-mono text-[13px] uppercase tracking-[0.22em] text-muted-foreground"
              >
                <span aria-hidden className="mr-3 text-[color:var(--design-accent)]">
                  ●
                </span>
                {name}
              </span>
            ))}
          </Marquee>
        </div>

        {/* Source rows */}
        <div className="mt-10 border border-border bg-background">
          <div className="grid grid-cols-[1.4fr_0.6fr_1.2fr_0.5fr] items-center gap-4 border-b border-border bg-card px-5 py-3 font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted-foreground">
            <span>source</span>
            <span>poll</span>
            <span>what we pull</span>
            <span className="text-right">status</span>
          </div>
          <ul role="list">
            {CAPABILITIES.rows.map((row, i) => (
              <motion.li
                key={row.key}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3, margin: "0px 0px -8% 0px" }}
                transition={{
                  duration: 0.45,
                  ease: [0.16, 1, 0.3, 1],
                  delay: i * 0.06}}
                className="grid grid-cols-[1.4fr_0.6fr_1.2fr_0.5fr] items-center gap-4 border-b border-border px-5 py-4 last:border-b-0 hover:bg-card/60"
              >
                <span className="flex items-center gap-3">
                  <SourceGlyph label={row.label} />
                  <span className="font-mono text-sm font-medium text-foreground">
                    {row.label}
                  </span>
                </span>
                <span className="font-mono text-[12.5px] tabular-nums text-muted-foreground">
                  {row.cadence}
                </span>
                <span className="font-mono text-[12.5px] text-muted-foreground">
                  {row.kind}
                </span>
                <span className="flex items-center justify-end gap-2 font-mono text-[11px] uppercase tracking-[0.14em]">
                  <span
                    aria-hidden
                    className="inline-block h-1.5 w-1.5 bg-[color:var(--design-accent)]"
                  />
                  <span className="text-[color:var(--design-accent)]">on</span>
                </span>
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Stats band — three NumberTicker counters. Start values are zero
            so SSR + first-paint match, then springs to the real value when
            the row enters the viewport. */}
        <dl className="mt-10 grid gap-px border border-border bg-border sm:grid-cols-3">
          {CAPABILITIES.stats.map((s, i) => (
            <div key={s.label} className="flex flex-col gap-2 bg-background p-6">
              <dt className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted-foreground">
                {s.label}
              </dt>
              <dd className="flex items-baseline gap-1">
                <NumberTicker
                  value={s.value}
                  className="font-display text-4xl font-bold tabular-nums text-foreground"
                />
                {s.suffix ? (
                  <span className="font-mono text-base font-medium text-muted-foreground">
                    {s.suffix}
                  </span>
                ) : null}
              </dd>
              <span
                aria-hidden
                className="mt-1 h-px w-10 bg-[color-mix(in_srgb,var(--design-accent)_50%,transparent)]"
              />
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** Small monospaced chip used inside OrbitingCircles. Two sizes so the
 *  inner orbit reads smaller than the outer one. */
function OrbitChip({
  label,
  small,
  reverse}: {
  label: string;
  small?: boolean;
  reverse?: boolean;
}) {
  return (
    <span
      className={[
        "flex items-center justify-center border border-border bg-card font-mono font-bold tracking-[0.06em] text-foreground",
        small ? "h-7 w-7 text-[10px]" : "h-10 w-10 text-[12px]",
        reverse ? "[animation-direction:reverse]" : ""].join(" ")}
    >
      {label}
    </span>
  );
}

/** A 2-letter monospace glyph rendered in a hard square. Acts as a visual
 *  stand-in for a source logo without inventing one. 2-letter caps are
 *  enough to tell the four sources apart at a glance. */
function SourceGlyph({ label }: { label: string }) {
  const map: Record<string, string> = {
    "Product Hunt": "PH",
    "Hacker News": "HN",
    "OpenRouter": "OR",
    "GitHub Releases": "GH"};
  const letters = map[label] ?? (label.slice(0, 2) ?? "").toUpperCase();
  return (
    <span
      aria-hidden
      className="inline-flex h-7 w-7 items-center justify-center border border-border bg-card font-mono text-[11px] font-bold tracking-[0.06em] text-foreground"
    >
      {letters}
    </span>
  );
}
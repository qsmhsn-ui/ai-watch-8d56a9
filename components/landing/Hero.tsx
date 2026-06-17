"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { BlurFade } from "@/components/registry/magicui/blur-fade";
import { WordRotate } from "@/components/registry/magicui/word-rotate";
import { HERO } from "@/lib/landing/dict";

/**
 * Terminal-hero. The doc/terminal archetype's lead surface.
 *
 * Layout: two-column on lg+. Left = headline + sub + CTAs. Right = a
 * live-looking terminal panel that previews the radar's stdout.
 *
 * Hero is the ONLY section that animates on mount (the rest of the page
 * uses whileInView so reveals don't fire off-screen).
 */
export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden border-b border-border bg-background"
    >
      {/* Subtle grid backdrop — kept very low so it never competes with text. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.05] dark:opacity-[0.08]"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          color: "var(--design-ink)"}}
      />

      <div className="relative mx-auto grid max-w-[var(--design-container)] gap-12 px-6 py-[var(--design-section-y)] lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:px-10">
        {/* LEFT — copy column. No eyebrow (per design.md). */}
        <div className="flex flex-col">
          <BlurFade delay={0.05}>
            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted-foreground">
              radar · live · {HERO.terminal.statusLine.split("·")[0]?.trim()}
            </p>
          </BlurFade>

          <BlurFade delay={0.12}>
            <h1
              id="hero-heading"
              className="mt-6 font-display text-[clamp(2.75rem,6.4vw,5.25rem)] font-bold leading-[0.96] tracking-[-0.025em] text-foreground"
            >
              {HERO.headline}
            </h1>
          </BlurFade>

          <BlurFade delay={0.22}>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              {HERO.subhead}
            </p>
          </BlurFade>

          {/* Live watchlist rotation — a single WordRotate slot that swaps
              through real keywords the product is built to track. Reads as
              the hero's "what are we watching right now" pulse. */}
          <BlurFade delay={0.28}>
            <div
              aria-label="currently watching"
              className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 border border-border bg-card/40 px-3.5 py-2 font-mono text-[11.5px] uppercase tracking-[0.2em]"
            >
              <span className="inline-flex items-center gap-2 text-muted-foreground">
                <span
                  aria-hidden
                  className="relative inline-flex h-1.5 w-1.5"
                >
                  <span className="absolute inline-block h-full w-full animate-ping bg-[color:var(--design-accent)] opacity-70" />
                  <span className="relative inline-block h-1.5 w-1.5 bg-[color:var(--design-accent)]" />
                </span>
                watching
              </span>
              <span
                aria-hidden
                className="inline-block h-3 w-px bg-border"
              />
              <WordRotate
                words={[
                  "openai",
                  "video-gen",
                  "kling",
                  "sora",
                  "claude-4",
                  "agents",
                  "gemini",
                  "deepseek"]}
                duration={2200}
                motionProps={{
                  initial: { opacity: 0, y: -12 },
                  animate: { opacity: 1, y: 0 },
                  exit: { opacity: 0, y: 12 },
                  transition: { duration: 0.22, ease: "easeOut" }}}
                className="font-mono text-[12.5px] font-bold tracking-[0.18em] text-[color:var(--design-accent)]"
              />
              <span className="text-muted-foreground">+ 2 hidden</span>
            </div>
          </BlurFade>

          <BlurFade delay={0.32}>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/app"
                className="group inline-flex h-11 items-center gap-2 bg-primary px-5 font-mono text-[13px] uppercase tracking-[0.14em] text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {HERO.primary}
                <span
                  aria-hidden
                  className="inline-block transition-transform group-hover:translate-x-0.5"
                >
                  →
                </span>
              </Link>
              <a
                href="#trace"
                className="inline-flex h-11 items-center gap-2 border border-border bg-transparent px-5 font-mono text-[13px] uppercase tracking-[0.14em] text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {HERO.secondary}
              </a>
            </div>
          </BlurFade>

          <BlurFade delay={0.42}>
            <dl className="mt-12 grid grid-cols-3 gap-px border border-border bg-border">
              <HeroStat label="sources online" value="04" />
              <HeroStat label="P50 notify" value="47s" />
              <HeroStat label="week's volume" value="18.4k" />
            </dl>
          </BlurFade>
        </div>

        {/* RIGHT — terminal panel. The docs/terminal archetype's signature. */}
        <BlurFade delay={0.2} className="self-stretch">
          <TerminalPanel />
        </BlurFade>
      </div>
    </section>
  );
}

function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 bg-background p-4">
      <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </dt>
      <dd className="font-mono text-2xl font-semibold tabular-nums text-foreground">
        {value}
      </dd>
    </div>
  );
}

function TerminalPanel() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
      className="relative flex h-full min-h-[420px] flex-col border border-border bg-card text-card-foreground"
    >
      {/* Window chrome */}
      <div className="flex items-center justify-between border-b border-border bg-foreground px-4 py-2.5 text-background">
        <div className="flex items-center gap-2">
          <span aria-hidden className="h-2.5 w-2.5 bg-[#FF5F57]" />
          <span aria-hidden className="h-2.5 w-2.5 bg-[#FEBC2E]" />
          <span aria-hidden className="h-2.5 w-2.5 bg-[#28C840]" />
        </div>
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-background/70">
          {HERO?.terminal?.title}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-background/50">
          ⌘1
        </span>
      </div>

      {/* Status strip — sits over the card; theme-aware is fine. */}
      <div className="flex items-center gap-2 border-b border-border bg-secondary px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-secondary-foreground">
        <PulseDot />
        <span className="text-[color:var(--design-accent)]">live</span>
        <span aria-hidden>·</span>
        <span>{HERO.terminal.statusLine.replace(/^●\s*LIVE\s*·\s*/, "")}</span>
      </div>

      {/* Body — typed lines. We render the lines statically (no setInterval)
       * so SSR and client output match exactly, no hydration mismatch.
       * The cursor blink is pure CSS. */}
      <div className="relative flex-1 overflow-hidden bg-card p-4 font-mono text-[12.5px] leading-6">
        <div className="flex flex-col gap-1">
          {HERO.terminal.lines.map((line, i) => (
            <TerminalLine key={i} kind={line.kind} text={line.text} />
          ))}
        </div>

        {/* The signature horizontal sweep line. Travels top → bottom across
         * the body every few seconds. Sits BELOW text (z-10), above the bg. */}
        <SweepLine />
      </div>
    </motion.div>
  );
}

function TerminalLine({
  kind,
  text}: {
  kind: "prompt" | "out" | "match" | "cursor";
  text: string;
}) {
  if (kind === "prompt") {
    return (
      <div className="flex gap-2">
        <span className="select-none text-[color:var(--design-accent)]">$</span>
        <span className="text-foreground">{text.replace(/^\$\s*/, "")}</span>
      </div>
    );
  }
  if (kind === "out") {
    return (
      <div className="text-muted-foreground">
        <span aria-hidden className="select-none text-muted-foreground/60">
          {" "}
        </span>
        {text}
      </div>
    );
  }
  if (kind === "match") {
    // Color the timestamp + tag green to mirror the in-app "matched" pill.
    const [ts, ...rest] = text.split(" ");
    const body = rest.join(" ");
    return (
      <div className="flex flex-wrap items-center gap-x-2">
        <span className="text-muted-foreground/70">{ts}</span>
        <span className="bg-[color-mix(in_srgb,var(--design-accent)_15%,transparent)] px-1.5 py-px text-[color:var(--design-accent)]">
          MATCH
        </span>
        <span className="text-foreground">{body}</span>
      </div>
    );
  }
  // cursor
  return (
    <div className="flex items-center gap-2 text-foreground">
      <span aria-hidden className="select-none text-[color:var(--design-accent)]">$</span>
      <span
        aria-hidden
        className="inline-block h-3.5 w-2 animate-pulse bg-foreground"
      />
    </div>
  );
}

function PulseDot() {
  // Two stacked elements: a hard inner dot + a softer outer ring that
  // pulses via Tailwind's animate-pulse (no JS, no hydration risk).
  return (
    <span aria-hidden className="relative inline-flex h-2 w-2 items-center justify-center">
      <span className="absolute inline-block h-full w-full animate-ping bg-[color:var(--design-accent)] opacity-75" />
      <span className="relative inline-block h-2 w-2 bg-[color:var(--design-accent)]" />
    </span>
  );
}

function SweepLine() {
  // A horizontal hairline that crosses the panel from top to bottom. Pure
  // CSS translateY animation — runs forever, no JS state, no hydration risk.
  // Kept at very low opacity so it reads as ambient atmosphere, not noise.
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-px overflow-hidden"
    >
      <div
        className="h-px w-full bg-[color-mix(in_srgb,var(--design-accent)_40%,transparent)] dark:bg-[color-mix(in_srgb,var(--design-accent)_30%,transparent)]"
        style={{
          animation: "aiw-sweep 6s linear infinite"}}
      />
      <style>{`
        @keyframes aiw-sweep {
          0%   { transform: translateY(0); opacity: 0; }
          8%   { opacity: 1; }
          90%  { opacity: 1; }
          100% { transform: translateY(360px); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          [aria-hidden][style*="aiw-sweep"] { animation: none; }
        }
      `}</style>
    </div>
  );
}
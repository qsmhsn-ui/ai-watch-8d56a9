---
version: alpha
name: AI Watch
description: "Real-time radar for every newly released web app and AI model — get notified the moment something ships."
colors:
  primary: "#0A0A0A"
  secondary: "#A1A1AA"
  tertiary: "#10B981"
  neutral: "#1C1917"
  ink: "#FAFAF9"
typography:
  h1:
    fontFamily: Instrument Serif
    fontSize: 3rem
    fontWeight: 700
  h2:
    fontFamily: Instrument Serif
    fontSize: 2rem
    fontWeight: 700
  h3:
    fontFamily: Instrument Serif
    fontSize: 1.5rem
    fontWeight: 600
  body-md:
    fontFamily: Manrope
    fontSize: 1rem
    fontWeight: 400
  body-sm:
    fontFamily: Manrope
    fontSize: 0.875rem
    fontWeight: 400
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 0.75rem
    fontWeight: 500
rounded:
  none: 0px
  sm: 4px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
---

## Overview

AI Watch - Real-time radar for every newly released web app and AI model — get notified the moment something ships.. Aesthetic: **neo-noir** (palette variant: **black-emerald**). Typography pairing: **sophisticated-serif** (art-direction serif over neutral sans - gallery confidence). Mood: alert, focused, broadcast. Signature: A pulsing radar-green dot on every newly-arrived release card, with a thin horizontal sweep line crossing the feed when fresh data lands..

Per-project axes: shape language **angular** · motion intensity **balanced** · voice tone **playful**. Voice references named by planner: Datadog, Tailscale, Linear.

## Colors

- **Primary (#0A0A0A):** Core ink - headlines, hard borders, primary CTAs.
- **Secondary (#A1A1AA):** Slate - borders, captions, metadata.
- **Tertiary (#10B981):** Accent - the SOLE driver for interaction. Use for the primary CTA, the streak counter, the signature element. Do not overuse.
- **Neutral (#1C1917):** Surface foundation - page background, card surface in light mode.
- **Ink (#FAFAF9):** Text on neutral surface.

All text-on-surface pairs MUST pass WCAG AA (≥4.5:1 body, ≥3:1 large). Use the paired token set defined in globals.css for guaranteed contrast in both light and dark modes.

## Typography

- **Instrument Serif** for display (h1-h3). art-direction serif over neutral sans - gallery confidence
- **Manrope** for body. Readable at 16-18px with 1.5-1.7 line-height.
- **JetBrains Mono** for numerals, code, tags. Use `font-variant-numeric: tabular-nums` on streak counters.

## Layout - standard

Content container: **1200px** max width - use `max-w-[var(--design-container)]`, NOT a hardcoded `max-w-[1200px]` / `max-w-7xl`. Section vertical rhythm: use `py-[var(--design-section-y)]` (it carries a responsive clamp tuned for this density), NOT a hardcoded `py-24 lg:py-32`. These tokens vary per project ON PURPOSE - copying a fixed width/padding is what makes every generated site feel the same. 8-point spacing scale (4, 8, 16, 24, 32, 48, 64). Balanced rhythm - generous but not sprawling. Never pad cards below 16px; full-bleed is fine for the hero.

EVERY page and route - the landing (`app/page.tsx`) AND every other route (`app/app/page.tsx`, `app/<section>/page.tsx`, contact/privacy/terms, dashboards) - MUST constrain its top-level content. The single most common defect: a non-landing page whose root is `<div className="space-y-16">` with no width cap, so on a wide screen the content runs edge-to-edge with zero horizontal padding. Wrap the content of every page in `<div className="mx-auto max-w-[var(--design-container)] px-6">` (or `<section>` with the same classes per band). A `max-w-xl` on a single inner paragraph is NOT a page container - the OUTER content wrapper is what carries `mx-auto max-w-[var(--design-container)]`. When a section needs a full-width tinted/image background, put the background on an OUTER full-width element and the constrained container INSIDE it - never drop the container to get a full-width background.

Links must resolve: only `href` to a route you actually create (a real `page.tsx`) or an in-page anchor (`#section`). Do NOT link to assets you never generate (e.g. a `/resume.pdf` "Download" button when no PDF exists) or to auth routes (`/login`, `/signup`) on a site with no auth system - those 404. If you want a download/auth CTA but have no real target, omit the CTA.

Type scale: **1.250 major-third** - h1 3rem, h2 2rem, h3 1.5rem. Eyebrow / kicker treatment for this project: no eyebrow - lead straight with the H1, skip the kicker label entirely.

## Shape language - angular

- **Radius vocabulary:** 0-2px.
- **Chips / pills:** 0px.
- **Cards / panels:** card 0-2px · panel 0px.
- **Notes:** Hard corners. No radius on cards. Dividers are 1px hairlines, never rounded. Buttons are rectangles. This is Swiss/brutalist territory - let the grid do the talking.

The scaffold's `--radius` token is set to **0px** for this run to match the **angular** shape language, so `rounded-sm` / `rounded-md` / `rounded-lg` / `rounded-xl` utilities already resolve to it. Use those utilities; do NOT hardcode `rounded-[12px]` or `rounded-2xl` (that overrides the per-run radius and flattens the shape personality).

## Motion intensity - balanced

- **Duration:** 240-420ms
- **Easing:** ease-out / spring
- **Animated properties:** opacity, translate-y(4-8px), scale(0.98→1.0)
- **Notes:** Subtle stagger on lists (40-60ms delay). Hero entrance: opacity + translate-y. Buttons get scale-95 on press. One BlurFade per section maximum.

Always pair with `@media (prefers-reduced-motion: reduce)` overrides that drop transforms to identity. Use Framer Motion's `useReducedMotion()` for any scroll-linked sequence.

## Voice - playful

- **Hero headline:** Surprise the reader. Lateral metaphor or wink.
- **Subhead / dek:** Earn the wink with a concrete payoff.
- **Primary CTA:** Verb you don't expect. "Spark it". "Make a mess".
- **Microcopy (placeholders, labels, empty states):** Light wit in placeholders + empty states. Never in errors.
- **Bad smells (avoid):** Forced jokes. Pop-culture references that age in 6 months.
- **Reference brands:** Mailchimp, Slack pre-2020, Cards Against Humanity. · Planner adds: Datadog, Tailscale, Linear

Apply this voice consistently across the landing page AND the in-app empty states, error messages, success toasts, and onboarding microcopy. Voice ladder: lead with the strongest claim that's true; reduce hedging language by 80%; cut "we" sentences unless the voice is explicitly warm.

## Components

`button-primary` uses `#0A0A0A` background with `#1C1917` text in light mode; flips in dark mode. `button-tertiary` uses `#10B981` background - reserved for THE primary CTA on a page (max one per surface).

## Do's and Don'ts

**Do:**
- Reach for the paired token set in globals.css (bg-X + text-X-foreground) for AA contrast automatically.
- Use `#10B981` accent sparingly - one surface element, not three.
- Pair the display font with measured spacing; let typography do the heavy lifting.
- Hold the line on the voice tone - copy is part of the design system, not decoration.

**Don't:**
- Hard-code hex values in className (breaks dark mode).
- Mix more than one accent color.
- Skip the paired foreground token (`bg-primary` without `text-primary-foreground` = invisible text in one mode).
- Animate beyond the stated motion intensity ceiling.

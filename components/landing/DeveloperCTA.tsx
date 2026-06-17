import Link from "next/link";
import { Meteors } from "@/components/registry/magicui/meteors";
import { BRAND, FOOTER, PRODUCT } from "@/lib/landing/dict";

/**
 * Final developer CTA + footer.
 *
 * The CTA band is a deliberately quiet panel — one big prompt, two buttons.
 * The footer is the hard, mono register that the docs/terminal archetype
 * ends with: build hash, version, legal, nav.
 */
export function DeveloperCTA() {
  return (
    <>
      <section
        aria-labelledby="cta-heading"
        className="relative overflow-hidden border-b border-border bg-background"
      >
        {/* Meteor backdrop — the final CTA is the section most worth
            spending visual energy on. Meteors streak across the upper
            third of the band, color-keyed to the radar-green accent so
            they read as "incoming signals" rather than ambient noise. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <Meteors
            number={14}
            minDelay={0.1}
            maxDelay={1.4}
            minDuration={3}
            maxDuration={7}
            angle={215}
            className="!bg-[color:var(--design-accent)] !shadow-[0_0_0_1px_color-mix(in_oklab,var(--design-accent)_25%,transparent)] [&_div]:opacity-20 [&_div]:!from-[color:var(--design-accent)]"
          />
          {/* Top + bottom fade so the meteors feel like atmosphere, not
              a hard overlay. */}
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-background to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />
        </div>

        <div className="relative mx-auto max-w-[var(--design-container)] px-6 py-[var(--design-section-y)] lg:px-10">
          <div className="grid gap-10 border border-border bg-card p-8 lg:grid-cols-[1.4fr_1fr] lg:gap-14 lg:p-12">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
                {FOOTER.ctaEyebrow}
              </p>
              <h2
                id="cta-heading"
                className="mt-4 font-display text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-[1.02] tracking-[-0.025em] text-foreground"
              >
                {FOOTER.ctaTitle}
              </h2>
              <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">
                {FOOTER.ctaSub}
              </p>
            </div>

            <div className="flex flex-col items-stretch justify-end gap-3 lg:items-end">
              <Link
                href="/app"
                className="group inline-flex h-12 items-center justify-center gap-2 bg-primary px-6 font-mono text-[13px] uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                {FOOTER.ctaPrimary}
                <span
                  aria-hidden
                  className="inline-block transition-transform group-hover:translate-x-0.5"
                >
                  →
                </span>
              </Link>
              <a
                href="#notes"
                className="inline-flex h-12 items-center justify-center gap-2 border border-border bg-transparent px-6 font-mono text-[13px] uppercase tracking-[0.16em] text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                {FOOTER.ctaSecondary}
              </a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}

function Footer() {
  return (
    <footer
      aria-labelledby="footer-heading"
      className="border-t border-white/10 bg-[#0A0A0B] text-[#FAFAF9]"
    >
      <h2 id="footer-heading" className="sr-only">
        {PRODUCT.name} footer
      </h2>
      <div className="mx-auto max-w-[var(--design-container)] px-6 py-14 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr_1fr] lg:gap-14">
          <div>
            <Link
              href={BRAND.href}
              className="flex items-center gap-2 font-mono text-[13px] uppercase tracking-[0.18em] text-[#FAFAF9] hover:text-[#FAFAF9]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0B]"
            >
              <span aria-hidden className="inline-block h-2 w-2 bg-[color:var(--design-accent)]" />
              <span>{BRAND.mark}</span>
              <span className="font-bold">{BRAND.markStrong}</span>
            </Link>
            <p className="mt-4 max-w-xs font-display text-lg leading-7 text-[#FAFAF9]/85">
              {FOOTER.legal}
            </p>
          </div>

          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FAFAF9]/55">
              product
            </h3>
            <ul className="mt-4 flex flex-col gap-2.5 font-mono text-[12.5px] text-[#FAFAF9]/85">
              <li>
                <a href="#quickstart" className="hover:text-[#FAFAF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0B]">
                  Quickstart
                </a>
              </li>
              <li>
                <a href="#sources" className="hover:text-[#FAFAF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0B]">
                  Sources
                </a>
              </li>
              <li>
                <a href="#trace" className="hover:text-[#FAFAF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0B]">
                  Live trace
                </a>
              </li>
              <li>
                <a href="#notes" className="hover:text-[#FAFAF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0B]">
                  Engineering notes
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FAFAF9]/55">
              resources
            </h3>
            <ul className="mt-4 flex flex-col gap-2.5 font-mono text-[12.5px] text-[#FAFAF9]/85">
              <li>
                <a href={FOOTER?.links?.changelog} className="hover:text-[#FAFAF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0B]">
                  Changelog
                </a>
              </li>
              <li>
                <a href={FOOTER?.links?.contact} className="hover:text-[#FAFAF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0B]">
                  Contact
                </a>
              </li>
              <li>
                <a href={FOOTER?.links?.privacy} className="hover:text-[#FAFAF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0B]">
                  Privacy
                </a>
              </li>
              <li>
                <a href={FOOTER?.links?.terms} className="hover:text-[#FAFAF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0B]">
                  Terms
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 sm:flex-row sm:items-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FAFAF9]/55">
            © 2025 {PRODUCT.name} · {FOOTER.build}
          </p>
          <ul className="flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#FAFAF9]/70">
            {FOOTER.social.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:text-[#FAFAF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0B]"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
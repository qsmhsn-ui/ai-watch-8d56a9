import Link from "next/link";
import { BRAND, FOOTER, PRODUCT } from "@/lib/landing/dict";

/**
 * Shared landing footer.
 *
 * The footer is the hard, mono register that the docs/terminal archetype
 * ends with: build hash, version, legal, nav. Extracted from DeveloperCTA so
 * standalone marketing pages (privacy, terms, contact) can render it without
 * pulling in the CTA band's meteors + product strings.
 */
export function Footer() {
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

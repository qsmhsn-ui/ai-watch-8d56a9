import Link from "next/link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { NAV, PRODUCT, BRAND } from "@/lib/landing/dict";

export function Header() {
  return (
    <header
      className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur"
      aria-label="Primary"
    >
      <div className="mx-auto flex h-14 max-w-[var(--design-container)] items-center justify-between gap-6 px-6 lg:px-10">
        <Link
          href={BRAND.href}
          className="flex items-center gap-2 font-mono text-[13px] uppercase tracking-[0.18em] text-foreground hover:text-foreground/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          aria-label={`${PRODUCT.name} home`}
        >
          <span aria-hidden className="inline-block h-2 w-2 bg-[color:var(--design-accent)]" />
          <span>{BRAND.mark}</span>
          <span className="font-bold">{BRAND.markStrong}</span>
          <span aria-hidden className="hidden text-muted-foreground sm:inline">
            · {PRODUCT.version}
          </span>
        </Link>

        <nav
          className="hidden items-center gap-7 font-mono text-[12px] uppercase tracking-[0.14em] text-muted-foreground md:flex"
          aria-label="Sections"
        >
          {NAV.links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden font-mono text-[12px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground sm:inline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {NAV.signIn}
          </Link>
          <ThemeToggle variant="icon" />
          <Link
            href="/app"
            className="inline-flex h-9 items-center gap-2 border border-foreground bg-foreground px-3 font-mono text-[12px] uppercase tracking-[0.14em] text-background transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {NAV.cta}
            <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
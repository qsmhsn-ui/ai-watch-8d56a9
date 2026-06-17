import type { Metadata } from "next";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { PRODUCT } from "@/lib/landing/dict";

export const metadata: Metadata = {
  title: `Privacy — ${PRODUCT.name}`,
  description:
    `How ${PRODUCT.name} handles your data: what's collected, where it lives, your rights, and cookies.`,
};

export default function Page() {
  return (
    <>
      <Header />
      <main id="main" className="bg-background text-foreground">
        <section className="border-b border-border">
          <div className="mx-auto max-w-[var(--design-container)] px-6 py-[var(--design-section-y)]">
            <div className="max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Legal
              </p>
              <h1 className="mt-4 font-display text-5xl leading-[1.05] tracking-tight text-foreground md:text-6xl">
                Privacy
              </h1>
              <p className="mt-6 max-w-2xl font-body text-base leading-relaxed text-muted-foreground">
                How we handle your data. Plain language, no dark patterns — just
                what {PRODUCT.name} stores, where it sits, and how to take it
                back.
              </p>
              <p className="mt-4 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Last updated · 2026
              </p>
            </div>
          </div>
        </section>

        <section>
          <div className="mx-auto max-w-[var(--design-container)] px-6 py-[var(--design-section-y)]">
            <div className="grid gap-12 md:grid-cols-[200px_1fr] md:gap-16">
              <aside className="md:sticky md:top-24 md:self-start">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  Contents
                </p>
                <ul className="mt-4 space-y-2 font-mono text-sm text-foreground">
                  <li>
                    <a
                      href="#collect"
                      className="hover:text-primary"
                    >
                      What we collect
                    </a>
                  </li>
                  <li>
                    <a
                      href="#storage"
                      className="hover:text-primary"
                    >
                      Where it lives
                    </a>
                  </li>
                  <li>
                    <a
                      href="#rights"
                      className="hover:text-primary"
                    >
                      Your rights
                    </a>
                  </li>
                  <li>
                    <a
                      href="#cookies"
                      className="hover:text-primary"
                    >
                      Cookies
                    </a>
                  </li>
                  <li>
                    <a
                      href="#changes"
                      className="hover:text-primary"
                    >
                      Changes
                    </a>
                  </li>
                </ul>
              </aside>

              <div className="max-w-2xl space-y-16">
                <article id="collect" className="scroll-mt-24">
                  <h2 className="font-display text-3xl text-foreground md:text-4xl">
                    What we collect
                  </h2>
                  <p className="mt-5 font-body text-base leading-relaxed text-muted-foreground">
                    {PRODUCT.name} stores only what&apos;s required to operate
                    your account: your email address, a hashed password, and
                    the entries you create. We don&apos;t run third-party
                    analytics in the browser and we don&apos;t sell data.
                  </p>
                </article>

                <article id="storage" className="scroll-mt-24">
                  <h2 className="font-display text-3xl text-foreground md:text-4xl">
                    Where it lives
                  </h2>
                  <p className="mt-5 font-body text-base leading-relaxed text-muted-foreground">
                    Account data sits in a managed Turso (libSQL) database; the
                    app runs on Vercel. Backups are retained for 30 days. Stock
                    imagery on the marketing site is sourced from Pexels and
                    served from this domain.
                  </p>
                </article>

                <article id="rights" className="scroll-mt-24">
                  <h2 className="font-display text-3xl text-foreground md:text-4xl">
                    Your rights
                  </h2>
                  <p className="mt-5 font-body text-base leading-relaxed text-muted-foreground">
                    Email{" "}
                    <a
                      href="mailto:hello@aiwatch.app"
                      className="font-mono text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:text-primary"
                    >
                      hello@aiwatch.app
                    </a>{" "}
                    to export your data or delete your account. We&apos;ll act
                    within 14 days.
                  </p>
                </article>

                <article id="cookies" className="scroll-mt-24">
                  <h2 className="font-display text-3xl text-foreground md:text-4xl">
                    Cookies
                  </h2>
                  <p className="mt-5 font-body text-base leading-relaxed text-muted-foreground">
                    A single session cookie is used to keep you signed in. No
                    tracking cookies, no third-party trackers.
                  </p>
                </article>

                <article id="changes" className="scroll-mt-24">
                  <h2 className="font-display text-3xl text-foreground md:text-4xl">
                    Changes
                  </h2>
                  <p className="mt-5 font-body text-base leading-relaxed text-muted-foreground">
                    If the policy changes materially, we&apos;ll surface a
                    notice in the app before the new policy takes effect.
                  </p>
                </article>

                <div className="border-t border-border pt-10">
                  <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Questions
                  </p>
                  <p className="mt-3 font-body text-base text-muted-foreground">
                    Reach us at{" "}
                    <a
                      href="mailto:hello@aiwatch.app"
                      className="font-mono text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:text-primary"
                    >
                      hello@aiwatch.app
                    </a>
                    .
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
import type { Metadata } from "next";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { PRODUCT } from "@/lib/landing/dict";

export const metadata: Metadata = {
  title: `Terms — ${PRODUCT.name}`,
  description:
    "The basic agreement for using AI Watch. Use it for personal or commercial work, don't abuse it, your data is yours.",
  openGraph: {
    title: `Terms — ${PRODUCT.name}`,
    description:
      "The basic agreement for using AI Watch.",
    type: "website"},
  twitter: {
    card: "summary_large_image",
    title: `Terms — ${PRODUCT.name}`,
    description: "The basic agreement for using AI Watch."}};

export default function Page() {
  return (
    <>
      <Header />
      <main
        id="main"
        className="bg-background text-foreground"
      >
        <section className="mx-auto max-w-[var(--design-container)] px-6 py-[var(--design-section-y)]">
          <div className="mb-12 max-w-2xl">
            <h1 className="font-display text-5xl leading-[1.05] tracking-tight md:text-6xl">
              Terms
            </h1>
            <p className="mt-6 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Last updated · 2026
            </p>
          </div>

          <div className="grid gap-16 md:grid-cols-[200px_1fr]">
            <aside className="md:sticky md:top-24 md:self-start">
              <ul className="space-y-3 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
                <li>
                  <a
                    href="#use"
                    className="text-foreground hover:text-primary"
                  >
                    01 — Use
                  </a>
                </li>
                <li>
                  <a
                    href="#account"
                    className="hover:text-foreground"
                  >
                    02 — Account
                  </a>
                </li>
                <li>
                  <a
                    href="#content"
                    className="hover:text-foreground"
                  >
                    03 — Content
                  </a>
                </li>
                <li>
                  <a
                    href="#termination"
                    className="hover:text-foreground"
                  >
                    04 — Termination
                  </a>
                </li>
                <li>
                  <a
                    href="#warranty"
                    className="hover:text-foreground"
                  >
                    05 — No warranty
                  </a>
                </li>
                <li>
                  <a
                    href="#contact"
                    className="hover:text-foreground"
                  >
                    06 — Contact
                  </a>
                </li>
              </ul>
            </aside>

            <article className="max-w-2xl space-y-14 text-foreground/90">
              <section id="use" className="space-y-4">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
                    01
                  </span>
                  <h2 className="font-display text-3xl tracking-tight">
                    Use
                  </h2>
                </div>
                <p className="text-base leading-relaxed text-foreground/80">
                  {PRODUCT.name} is provided as-is. You can use it for personal
                  or commercial work.
                </p>
                <p className="text-base leading-relaxed text-foreground/80">
                  Don't abuse the service — no automated scraping, no
                  attempting to break the system, no using it to harm others.
                </p>
              </section>

              <section id="account" className="space-y-4">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
                    02
                  </span>
                  <h2 className="font-display text-3xl tracking-tight">
                    Account
                  </h2>
                </div>
                <p className="text-base leading-relaxed text-foreground/80">
                  You're responsible for activity under your account. Keep your
                  password private. If you suspect unauthorized access, sign
                  out and email us.
                </p>
              </section>

              <section id="content" className="space-y-4">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
                    03
                  </span>
                  <h2 className="font-display text-3xl tracking-tight">
                    Content
                  </h2>
                </div>
                <p className="text-base leading-relaxed text-foreground/80">
                  You own the entries and data you create. By using the
                  service you give us permission to store and serve your data
                  back to you.
                </p>
              </section>

              <section id="termination" className="space-y-4">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
                    04
                  </span>
                  <h2 className="font-display text-3xl tracking-tight">
                    Termination
                  </h2>
                </div>
                <p className="text-base leading-relaxed text-foreground/80">
                  You can delete your account at any time. We may suspend
                  accounts that violate these terms.
                </p>
              </section>

              <section id="warranty" className="space-y-4">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
                    05
                  </span>
                  <h2 className="font-display text-3xl tracking-tight">
                    No warranty
                  </h2>
                </div>
                <p className="text-base leading-relaxed text-foreground/80">
                  The service is provided "as is" without warranty of any
                  kind. To the maximum extent permitted by law, we're not
                  liable for indirect damages.
                </p>
              </section>

              <section
                id="contact"
                className="space-y-4 border-t border-border pt-10"
              >
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
                    06
                  </span>
                  <h2 className="font-display text-3xl tracking-tight">
                    Contact
                  </h2>
                </div>
                <p className="text-base leading-relaxed text-foreground/80">
                  Questions?{" "}
                  <a
                    href="mailto:hello@aiwatch.app"
                    className="border-b border-primary pb-0.5 text-foreground transition-colors hover:text-primary"
                  >
                    hello@aiwatch.app
                  </a>
                </p>
              </section>
            </article>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
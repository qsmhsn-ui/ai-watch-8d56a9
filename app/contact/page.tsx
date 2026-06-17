import type { Metadata } from "next";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { BlurFade } from "@/components/ui/blur-fade";
import { PRODUCT } from "@/lib/landing/dict";

export const metadata: Metadata = {
  title: `Contact — ${PRODUCT.name}`,
  description:
    "Get in touch with the AI Watch team. Email is the best way to reach us — we read every message and reply within 1–2 business days."};

export default function ContactPage() {
  return (
    <>
      <Header />
      <main id="main" className="bg-background text-foreground">
        <section className="mx-auto max-w-[var(--design-container)] px-6 py-[var(--design-section-y)]">
          <div className="grid gap-16 lg:grid-cols-[1.1fr_1fr] lg:gap-24">
            <div>
              <BlurFade delay={0.05}>
                <h1 className="font-display text-[clamp(2.25rem,4.5vw,3rem)] font-bold leading-[1.05] tracking-tight text-foreground">
                  Get in touch
                </h1>
              </BlurFade>
              <BlurFade delay={0.12}>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">
                  The best way to reach the team is email. We read every
                  message and reply within 1–2 business days.
                </p>
              </BlurFade>
              <BlurFade delay={0.18}>
                <a
                  href="mailto:hello@aiwatch.app"
                  className="mt-8 inline-flex items-center gap-3 border border-foreground bg-foreground px-5 py-3 font-mono text-sm text-background transition-colors hover:bg-transparent hover:text-foreground"
                >
                  <span className="size-2 rounded-full bg-[var(--design-tertiary)] shadow-[0_0_12px_var(--design-tertiary)]" />
                  hello@aiwatch.app
                </a>
              </BlurFade>
              <BlurFade delay={0.24}>
                <p className="mt-4 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  Or — open an issue on GitHub if it&apos;s a bug.
                </p>
              </BlurFade>
            </div>

            <BlurFade delay={0.2}>
              <aside className="border-t border-foreground/15 pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted-foreground">
                    Checklist
                  </span>
                  <span className="h-px flex-1 bg-foreground/15" />
                </div>
                <h2 className="mt-4 font-display text-2xl font-semibold leading-tight text-foreground">
                  What to include
                </h2>
                <ul className="mt-6 space-y-3 text-[0.95rem] leading-relaxed text-foreground/90">
                  {[
                    "What you were trying to do",
                    "What happened instead",
                    "Your browser + OS if it's a bug",
                    "A screenshot if you have one",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span
                        aria-hidden
                        className="mt-[0.6rem] h-px w-4 flex-none bg-[var(--design-tertiary)]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-8 font-mono text-xs leading-relaxed text-muted-foreground">
                  Tip — the more context you give us, the faster we can help.
                </p>
              </aside>
            </BlurFade>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
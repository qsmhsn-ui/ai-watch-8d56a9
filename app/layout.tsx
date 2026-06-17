import type { Metadata } from "next";
import JsonLd from "./_seo/JsonLd";
import type { CSSProperties } from "react";
import "./globals.css";
import { activeFontPairing } from "@/lib/fonts";
import { ThemeProvider } from "@/components/theme-provider";
import { BuiltWithMoonshift } from "@/components/built-with-moonshift";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://example.com"),
  title: {
    default: "AI Watch",
    template: "%s · AI Watch",
  },
  description: "Real-time radar for every newly released web app and AI model — get notified the moment something ships.",
  keywords: ["ai","watch","live-feed","watchlist","notify","sources","settings"],
  openGraph: {
    title: "AI Watch",
    description: "Real-time radar for every newly released web app and AI model — get notified the moment something ships.",
    siteName: "AI Watch",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Watch",
    description: "Real-time radar for every newly released web app and AI model — get notified the moment something ships.",
  },
  robots: { index: true, follow: true },
  icons: {
    icon: "/icon.png",
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Bridge family-specific CSS vars (e.g. --font-inter, --font-space-grotesk)
  // exposed by next/font's className-scope to ROLE-specific vars
  // (--font-display / --font-body / --font-mono) the rest of the app uses
  // through Tailwind's font-display / font-body / font-mono utilities.
  const fonts = activeFontPairing();
  const roleVars = {
    "--font-display": fonts.displayVar,
    "--font-body": fonts.bodyVar,
    "--font-mono": fonts.monoVar} as CSSProperties;
  return (
    <html lang="en" className={fonts.className} style={roleVars} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-body text-foreground antialiased">
        <JsonLd />
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">
          Skip to content
        </a>
        <ThemeProvider>
          {/* Page owns its own <header>/<main>/<footer> structure.
              Layout used to wrap children in <main id="main"> which created
              a nested-main HTML invariant violation (page.tsx already renders
              one), and browsers silently dropped the page's sibling <header>
              and <footer> elements because they ended up inside layout's
              <main>. Children render directly so the page's semantic regions
              survive the DOM. */}
          {children}
          <BuiltWithMoonshift />
        </ThemeProvider>
        {/* Global reveal safety-net: motion/BlurFade reveals set an initial
            { opacity:0, filter:blur, translateY } and animate to visible on
            mount/in-view. When that animation never fires (failed hydration,
            an IntersectionObserver that doesn't trigger, a background/headless
            render, reduced-motion), the element stays at opacity:0 and the
            whole section ships BLANK (aek-browser shipped 75 stuck nodes). The
            component-level BlurFade has a 200ms fallback, but agent-authored raw
            motion.div's do not - this catches ALL of them at the DOM level.
            Scoped to the reveal signature (opacity:0 AND blur/translate) so it
            never un-hides intentional hides (tooltips, closed modals). Visible
            beats blank: a reveal that lost its stagger still reads fine. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){function r(){try{var e=document.querySelectorAll('[style*=\"opacity:0\"],[style*=\"opacity: 0\"]');for(var i=0;i<e.length;i++){var s=e[i].getAttribute('style')||'';if(/opacity:\\s*0/.test(s)&&(/blur\\(/.test(s)||/translate/.test(s))){e[i].style.opacity='1';e[i].style.filter='none';e[i].style.transform='none'}}}catch(x){}}if(document.readyState==='complete')setTimeout(r,800);else window.addEventListener('load',function(){setTimeout(r,800)});setTimeout(r,2000)})();"}}
        />
      </body>
    </html>
  );
}

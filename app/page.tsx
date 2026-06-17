import type { Metadata } from "next";
import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { Quickstart } from "@/components/landing/Quickstart";
import { Capabilities } from "@/components/landing/Capabilities";
import { LiveTrace } from "@/components/landing/LiveTrace";
import { IntegrationNotes } from "@/components/landing/IntegrationNotes";
import { DeveloperCTA } from "@/components/landing/DeveloperCTA";
import { PRODUCT } from "@/lib/landing/dict";

export const metadata: Metadata = {
  title: `${PRODUCT.name} — ${PRODUCT.tagline}`,
  description:
    "Real-time radar for every newly released web app and AI model. Set a watchlist, get notified the moment something ships.",
  openGraph: {
    title: `${PRODUCT.name} — ${PRODUCT.tagline}`,
    description:
      "Real-time radar for new AI models and web app launches. Notify the second something hits Product Hunt, Hacker News, OpenRouter, or GitHub.",
    type: "website"},
  twitter: {
    card: "summary_large_image",
    title: `${PRODUCT.name} — ${PRODUCT.tagline}`,
    description:
      "Real-time radar for new AI models and web app launches. Notify the second something ships."}};

export default function Page() {
  return (
    <>
      <Header />
      <main id="main" className="bg-background text-foreground">
        <Hero />
        <Quickstart />
        <Capabilities />
        <LiveTrace />
        <IntegrationNotes />
        <DeveloperCTA />
      </main>
    </>
  );
}
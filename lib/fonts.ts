// Typography pairings via next/font/google. The planner picks ONE in
// `spec.design_direction.font_pairing`; frontend / landing reach for it via
// `font-display` / `font-body` / `font-mono` Tailwind utilities.
//
// THE GOTCHA: `nextFont.variable` returns a generated CLASSNAME (e.g.
// `__variable_xxx`), NOT the CSS-var name. So `var(${playfair.variable})`
// builds invalid CSS like `var(__variable_xxx)` and the browser silently
// falls through the Tailwind fallback chain. We hard-code the CSS-var
// names we passed to next/font (e.g. `"var(--font-playfair)"`) instead.

import type { CSSProperties } from "react";
import {
  Playfair_Display,
  Space_Grotesk,
  JetBrains_Mono,
  Instrument_Serif,
  Inter,
  Manrope,
  DM_Sans,
  DM_Mono,
  Bricolage_Grotesque,
  Lora,
  Fraunces,
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  Cormorant,
  Outfit,
  Syne,
  Space_Mono,
  Archivo,
  DM_Serif_Display,
  Source_Sans_3} from "next/font/google";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono", display: "swap" });
const instrumentSerif = Instrument_Serif({ subsets: ["latin"], weight: ["400"], variable: "--font-instrument-serif", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
const dmMono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-dm-mono", display: "swap" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const ibmPlexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-ibm-plex-mono", display: "swap" });
const ibmPlexSans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-ibm-plex-sans", display: "swap" });
const cormorant = Cormorant({ subsets: ["latin"], variable: "--font-cormorant", display: "swap" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });
const syne = Syne({ subsets: ["latin"], variable: "--font-syne", display: "swap" });
const spaceMono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-space-mono", display: "swap" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", display: "swap" });
const dmSerifDisplay = DM_Serif_Display({ subsets: ["latin"], weight: ["400"], variable: "--font-dm-serif-display", display: "swap" });
const sourceSans = Source_Sans_3({ subsets: ["latin"], variable: "--font-source-sans", display: "swap" });

export const FONT_PAIRING_KEYS = [
  "editorial-modern",
  "geometric-tech",
  "brutalist-mono",
  "sophisticated-serif",
  "friendly-modern",
  "bold-editorial",
  "editorial-warm",
  "techno-mono",
  "soft-humanist",
  "display-future",
  "grotesk-modern",
  "serif-revival"] as const;

export type FontPairingKey = (typeof FONT_PAIRING_KEYS)[number];

export interface FontPairing {
  key: FontPairingKey;
  label: string;
  /** Concatenated next/font className strings — apply on <html>. */
  className: string;
  /** Family CSS-var bound to the display role (e.g. "var(--font-playfair)"). */
  displayVar: string;
  /** Family CSS-var bound to the body role. */
  bodyVar: string;
  /** Family CSS-var bound to the mono role. */
  monoVar: string;
}

export const FONT_PAIRINGS: Record<FontPairingKey, FontPairing> = {
  "editorial-modern": {
    key: "editorial-modern",
    label: "Editorial Modern",
    className: `${playfair.variable} ${inter.variable} ${jetbrainsMono.variable}`,
    displayVar: "var(--font-playfair)",
    bodyVar: "var(--font-inter)",
    monoVar: "var(--font-jetbrains-mono)"},
  "geometric-tech": {
    key: "geometric-tech",
    label: "Geometric Tech",
    className: `${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`,
    displayVar: "var(--font-space-grotesk)",
    bodyVar: "var(--font-inter)",
    monoVar: "var(--font-jetbrains-mono)"},
  "brutalist-mono": {
    key: "brutalist-mono",
    label: "Brutalist Mono",
    className: `${jetbrainsMono.variable} ${dmMono.variable} ${inter.variable}`,
    displayVar: "var(--font-jetbrains-mono)",
    bodyVar: "var(--font-jetbrains-mono)",
    monoVar: "var(--font-dm-mono)"},
  "sophisticated-serif": {
    key: "sophisticated-serif",
    label: "Sophisticated Serif",
    className: `${instrumentSerif.variable} ${manrope.variable} ${jetbrainsMono.variable}`,
    displayVar: "var(--font-instrument-serif)",
    bodyVar: "var(--font-manrope)",
    monoVar: "var(--font-jetbrains-mono)"},
  "friendly-modern": {
    key: "friendly-modern",
    label: "Friendly Modern",
    className: `${dmSans.variable} ${dmMono.variable} ${inter.variable}`,
    displayVar: "var(--font-dm-sans)",
    bodyVar: "var(--font-dm-sans)",
    monoVar: "var(--font-dm-mono)"},
  "bold-editorial": {
    key: "bold-editorial",
    label: "Bold Editorial",
    className: `${bricolage.variable} ${lora.variable} ${jetbrainsMono.variable}`,
    displayVar: "var(--font-bricolage)",
    bodyVar: "var(--font-lora)",
    monoVar: "var(--font-jetbrains-mono)"},
  // Warm/editorial: Fraunces (chiseled humanist serif w/ optical sizing) +
  // Inter body. Reads like a Sunday paper that respects its reader.
  "editorial-warm": {
    key: "editorial-warm",
    label: "Editorial Warm",
    className: `${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`,
    displayVar: "var(--font-fraunces)",
    bodyVar: "var(--font-inter)",
    monoVar: "var(--font-jetbrains-mono)"},
  // Tech-confident: full IBM Plex family. The terminal that grew up.
  // Works for analytical, infra, and developer-facing products.
  "techno-mono": {
    key: "techno-mono",
    label: "Techno Mono",
    className: `${ibmPlexMono.variable} ${ibmPlexSans.variable}`,
    displayVar: "var(--font-ibm-plex-mono)",
    bodyVar: "var(--font-ibm-plex-sans)",
    monoVar: "var(--font-ibm-plex-mono)"},
  // Soft humanist: Cormorant (calligraphic, generous counters) over Outfit
  // body. Wellness, healthcare, lifestyle. Air around every character.
  "soft-humanist": {
    key: "soft-humanist",
    label: "Soft Humanist",
    className: `${cormorant.variable} ${outfit.variable} ${jetbrainsMono.variable}`,
    displayVar: "var(--font-cormorant)",
    bodyVar: "var(--font-outfit)",
    monoVar: "var(--font-jetbrains-mono)"},
  // Display future: Syne (geometric punk, alternates) + Space Grotesk +
  // Space Mono. Y2K, indie web, hyperpop, gen-z brands.
  "display-future": {
    key: "display-future",
    label: "Display Future",
    className: `${syne.variable} ${spaceGrotesk.variable} ${spaceMono.variable}`,
    displayVar: "var(--font-syne)",
    bodyVar: "var(--font-space-grotesk)",
    monoVar: "var(--font-space-mono)"},
  // Grotesk modern: Archivo (versatile grotesk, 11 weights) + Manrope.
  // The least precious of the editorials — confident without preening.
  "grotesk-modern": {
    key: "grotesk-modern",
    label: "Grotesk Modern",
    className: `${archivo.variable} ${manrope.variable} ${dmMono.variable}`,
    displayVar: "var(--font-archivo)",
    bodyVar: "var(--font-manrope)",
    monoVar: "var(--font-dm-mono)"},
  // Serif revival: DM Serif Display (high-contrast Didone) + Source Sans 3.
  // Luxury, hospitality, finance, anything that wants to feel established.
  "serif-revival": {
    key: "serif-revival",
    label: "Serif Revival",
    className: `${dmSerifDisplay.variable} ${sourceSans.variable} ${jetbrainsMono.variable}`,
    displayVar: "var(--font-dm-serif-display)",
    bodyVar: "var(--font-source-sans)",
    monoVar: "var(--font-jetbrains-mono)"}};

export const DEFAULT_PAIRING: FontPairingKey =
  (process.env.NEXT_PUBLIC_FONT_PAIRING as FontPairingKey | undefined) ?? "sophisticated-serif";

/** Resolves the active pairing — env override > DEFAULT_PAIRING. */
export function activeFontPairing(): FontPairing {
  const explicit =
    process.env.MOONSHIFT_FONT_PAIRING ??
    process.env.NEXT_PUBLIC_FONT_PAIRING;
  if (explicit) {
    const k = explicit.toLowerCase().trim() as FontPairingKey;
    if (FONT_PAIRING_KEYS.includes(k)) return FONT_PAIRINGS[k];
  }
  return FONT_PAIRINGS[DEFAULT_PAIRING];
}

const active = activeFontPairing();

/** Concatenated next/font classNames for the active pairing — apply on <html>. */
export const fontVariables = active.className;

/**
 * Inline style for <html style={fontStyle}>. Binds the family CSS-vars
 * scoped by next/font's className to ROLE CSS-vars (--font-display etc)
 * that tailwind.config.ts consumes through font-display/font-body/font-mono.
 */
export const fontStyle: CSSProperties = {
  "--font-display": active.displayVar,
  "--font-body": active.bodyVar,
  "--font-mono": active.monoVar} as CSSProperties;

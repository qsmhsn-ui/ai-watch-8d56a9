// Copy for the AI Watch landing page.
// Voice: technical + playful, dry infra-copy register (Linear / Tailscale / Datadog).
// All copy is inlined as plain JSX strings — no t(locale, key).

export const PRODUCT = {
  name: "AI Watch",
  tagline: "Real-time radar for every newly released web app and AI model.",
  version: "v0.1.0-alpha",
  buildTag: "build 2025.01"} as const;

export const NAV = {
  links: [
    { label: "Feed", href: "#quickstart" },
    { label: "Sources", href: "#sources" },
    { label: "Trace", href: "#trace" },
    { label: "Notes", href: "#notes" }],
  cta: "Open console",
  signIn: "Sign in"} as const;

export const HERO = {
  // Headline: lateral metaphor + concrete payoff. Lead with the outcome.
  headline: "Ship happens. We catch it first.",
  subhead:
    "Real-time radar for every new AI model and web app launch. Set a watchlist, get pinged the second something hits Product Hunt, Hacker News, OpenRouter, or GitHub.",
  primary: "Start watching",
  secondary: "See the 60-second tour",
  terminal: {
    title: "ai-watch · /app/feed",
    statusLine: "●  LIVE  ·  scanning 4 sources  ·  23 matched in last 60s",
    lines: [
      { kind: "prompt", text: "$ ai-watch watch add --keyword \"openai\" --notify email" },
      { kind: "out", text: "→ tracking 2 keywords across 4 sources. ready." },
      { kind: "prompt", text: "$ ai-watch sources enable producthunt openrouter" },
      { kind: "out", text: "→ producthunt: ON · openrouter: ON · poll every 30s" },
      { kind: "prompt", text: "$ ai-watch feed --live" },
      { kind: "match", text: "[12:04:33] MATCH  ·  \"gpt-image-1.5\"  ·  OpenRouter  ·  → notified" },
      { kind: "match", text: "[12:04:51] MATCH  ·  \"SkyReels V2\"  ·  Product Hunt  ·  → queued" },
      { kind: "cursor", text: "" }] as const}} as const;

export const QUICKSTART = {
  id: "quickstart",
  eyebrow: "Quickstart",
  title: "Three commands. Eight seconds.",
  sub:
    "No agents to install, no SDK to embed. The radar runs server-side; you consume the feed and the notifications.",
  steps: [
    {
      n: "01",
      title: "Pick a keyword",
      cmd: "ai-watch watch add --keyword \"video-gen\"",
      note: "Match against release titles, descriptions, and tags. Wildcards welcome."},
    {
      n: "02",
      title: "Choose a channel",
      cmd: "ai-watch notify set --channel email --to you@team.com",
      note: "In-app bell is on by default. Email via Resend, Slack hooks coming next."},
    {
      n: "03",
      title: "Watch the feed",
      cmd: "ai-watch feed --live | grep --color=always MATCH",
      note: "Stream to stdout, pipe into a Slack webhook, or just open /app/feed."}]} as const;

export const CAPABILITIES = {
  id: "sources",
  eyebrow: "Sources",
  title: "Four feeds. One timeline.",
  sub:
    "Each upstream source has its own poll cadence and dedupe rules. Enable, disable, or force-refresh from the sources panel — the radar respects it within 30s.",
  rows: [
    {
      key: "producthunt",
      label: "Product Hunt",
      cadence: "30s",
      kind: "Launches",
      status: "enabled"},
    {
      key: "hackernews",
      label: "Hacker News",
      cadence: "60s",
      kind: "Show HN · Launches",
      status: "enabled"},
    {
      key: "openrouter",
      label: "OpenRouter",
      cadence: "5m",
      kind: "AI models",
      status: "enabled"},
    {
      key: "github",
      label: "GitHub Releases",
      cadence: "2m",
      kind: "Tagged releases",
      status: "enabled"}] as const,
  stats: [
    { value: 18420, suffix: "", label: "releases indexed this week" },
    { value: 47, suffix: "s", label: "median time-to-notify" },
    { value: 4, suffix: "", label: "upstream sources online" }],
  // Pre-computed string rendered for each NumberTicker to avoid SSR/CSR
  // hydration mismatches when the spring value hasn't settled yet.
  statsStart: ["0", "0", "0"]} as const;

export const TRACE = {
  id: "trace",
  eyebrow: "Live trace",
  title: "Twelve seconds of the feed.",
  sub:
    "What a quiet minute actually looks like. The radar dedupes across sources, scores matches against your watchlist, and writes to the notification queue the moment it lands.",
  // Sample events shown as cards. Order is oldest → newest.
  events: [
    {
      t: "12:04:12",
      kind: "AI model",
      title: "Gemini 2.5 Flash-Lite",
      source: "OpenRouter",
      url: "openrouter.ai/models",
      matched: true,
      tag: "matched \"openai\""},
    {
      t: "12:04:33",
      kind: "AI model",
      title: "gpt-image-1.5",
      source: "OpenRouter",
      url: "openrouter.ai/models",
      matched: true,
      tag: "matched \"openai\""},
    {
      t: "12:04:51",
      kind: "Launch",
      title: "SkyReels V2 — long-form video agent",
      source: "Product Hunt",
      url: "producthunt.com",
      matched: false,
      tag: "queued for review"},
    {
      t: "12:05:08",
      kind: "Launch",
      title: "Patchwork — async standup bot",
      source: "Hacker News",
      url: "news.ycombinator.com",
      matched: false,
      tag: "queued for review"},
    {
      t: "12:05:21",
      kind: "Release",
      title: "ollama v0.5.1 — vision models",
      source: "GitHub",
      url: "github.com/ollama",
      matched: true,
      tag: "matched \"video-gen\""},
    {
      t: "12:05:44",
      kind: "AI model",
      title: "Kling 2.1 — 1080p video, 30s",
      source: "OpenRouter",
      url: "openrouter.ai/models",
      matched: true,
      tag: "matched \"video-gen\""}] as const,
  footnote:
    "Each card carries a 24h dedupe window — same release from two sources counts once."} as const;

export const NOTES = {
  id: "notes",
  eyebrow: "Engineering notes",
  title: "The boring stuff. Pinned.",
  sub:
    "Because you asked. Five facts about the radar that the marketing page glosses over.",
  items: [
    {
      k: "Latency budget",
      v: "P50 time-to-notify is 47 seconds end-to-end, measured from upstream publish to your inbox."},
    {
      k: "Deduping",
      v: "Title + URL fuzzy hash, 24h window. Same release from PH and HN counts once."},
    {
      k: "Auth",
      v: "Session cookie on /app/*; the public feed is read-only. Webhooks use a signed URL."},
    {
      k: "Data export",
      v: "/app/settings → Export my data. You get a JSON of your watchlist + notifications. That's the whole lot."},
    {
      k: "Rate limits",
      v: "Sources share a single 60 RPM budget. The radar queues; it never drops a match."}] as const} as const;

export const FOOTER = {
  // Final CTA + footer band.
  ctaEyebrow: "Build · 2025.01",
  ctaTitle: "Start watching in eight seconds.",
  ctaSub: "No credit card. No agent to install. Just a keyword and an inbox.",
  ctaPrimary: "Open console",
  ctaSecondary: "Read the spec",
  legal: "Built by people who read release notes for fun.",
  build: "build 2025.01 · v0.1.0-alpha",
  links: {
    privacy: "/privacy",
    terms: "/terms",
    contact: "/contact",
    changelog: "/changelog"},
  social: [
    { label: "GitHub", href: "https://github.com" },
    { label: "Twitter", href: "https://twitter.com" }]} as const;

// One source of truth for the brand mark, shared by Header and Footer.
export const BRAND = {
  mark: "ai",
  markStrong: "watch",
  href: "/"} as const;
import { db } from "./index";
import {
  releases,
  watchlist,
  notifications,
  sources} from "./domain";
import { user } from "./schema";

export async function seedDatabase(): Promise<void> {
  // --- Seed a demo user (better-auth schema owns this table) ---
  const demoUserId = crypto.randomUUID();
  await db.insert(user).values({
    id: demoUserId,
    email: "demo@aiwatch.app",
    name: "Demo Watcher",
    emailVerified: true});

  // --- Releases ---
  const releaseAnthropic = crypto.randomUUID();
  const releaseCursor = crypto.randomUUID();
  const releaseAntigravity = crypto.randomUUID();
  const releaseMistral = crypto.randomUUID();
  const releaseVercel = crypto.randomUUID();

  await db.insert(releases).values([
    {
      id: releaseAnthropic,
      title: "Claude 4 Opus",
      description:
        "Anthropic's flagship reasoning model with extended thinking, 1M context, and tool-use improvements.",
      source: "Anthropic Blog",
      category: "AI Model",
      url: "https://www.anthropic.com/news/claude-4-opus",
      releasedAt: new Date("2025-05-22T16:00:00Z")},
    {
      id: releaseCursor,
      title: "Cursor 1.0",
      description:
        "Stable release of the AI-first code editor with multi-file edits, agent mode, and background runners.",
      source: "Cursor Changelog",
      category: "Web App",
      url: "https://cursor.com/changelog/1-0",
      releasedAt: new Date("2025-06-12T18:00:00Z")},
    {
      id: releaseAntigravity,
      title: "Antigravity IDE",
      description:
        "AI-native IDE that plans, edits, and deploys full-stack apps from a single prompt.",
      source: "Product Hunt",
      category: "Web App",
      url: "https://www.producthunt.com/posts/antigravity-ide",
      releasedAt: new Date("2025-07-03T13:30:00Z")},
    {
      id: releaseMistral,
      title: "Mistral Large 3",
      description:
        "Open-weight frontier model with 256K context and native function calling.",
      source: "Mistral AI",
      category: "AI Model",
      url: "https://mistral.ai/news/mistral-large-3",
      releasedAt: new Date("2025-07-21T09:00:00Z")},
    {
      id: releaseVercel,
      title: "Vercel Agent SDK",
      description:
        "Build, deploy, and orchestrate production AI agents directly on Vercel's edge runtime.",
      source: "Vercel Blog",
      category: "Developer Tool",
      url: "https://vercel.com/blog/agent-sdk",
      releasedAt: new Date("2025-08-04T17:15:00Z")}]);

  // --- Sources ---
  await db.insert(sources).values([
    {
      id: crypto.randomUUID(),
      name: "Anthropic Blog",
      kind: "rss",
      endpoint: "https://www.anthropic.com/news/rss.xml",
      notes: "Official Anthropic model and product announcements.",
      status: "active",
      enabled: true,
      lastScannedAt: new Date("2025-08-09T10:00:00Z")},
    {
      id: crypto.randomUUID(),
      name: "Product Hunt — AI",
      kind: "api",
      endpoint: "https://api.producthunt.com/v2/api/graphql",
      notes: "Daily AI-tagged launches on Product Hunt.",
      status: "active",
      enabled: true,
      lastScannedAt: new Date("2025-08-09T08:30:00Z")},
    {
      id: crypto.randomUUID(),
      name: "Hacker News — Show HN",
      kind: "rss",
      endpoint: "https://hnrss.org/newest?q=AI+launch",
      notes: "New web apps and AI tools posted to Show HN.",
      status: "active",
      enabled: true,
      lastScannedAt: new Date("2025-08-09T11:05:00Z")},
    {
      id: crypto.randomUUID(),
      name: "Mistral AI Newsroom",
      kind: "rss",
      endpoint: "https://mistral.ai/news/rss.xml",
      notes: "Open-weight model releases from Mistral.",
      status: "active",
      enabled: true,
      lastScannedAt: new Date("2025-08-08T22:00:00Z")},
    {
      id: crypto.randomUUID(),
      name: "GitHub Trending — AI",
      kind: "scraper",
      endpoint: "https://github.com/trending?since=daily&spoken_language_code=en",
      notes: "Daily trending AI repositories on GitHub.",
      status: "paused",
      enabled: false,
      lastScannedAt: new Date("2025-08-01T07:00:00Z")}]);

  // --- Watchlist (per demo user) ---
  await db.insert(watchlist).values([
    {
      id: crypto.randomUUID(),
      userId: demoUserId,
      term: "Claude",
      category: "AI Model",
      notes: "Track every Claude model release and major capability update.",
      status: "active",
      enabled: true},
    {
      id: crypto.randomUUID(),
      userId: demoUserId,
      term: "Cursor",
      category: "Web App",
      notes: "Get pinged on Cursor feature drops and major version bumps.",
      status: "active",
      enabled: true},
    {
      id: crypto.randomUUID(),
      userId: demoUserId,
      term: "Antigravity",
      category: "Web App",
      notes: "New AI-native IDEs in this category.",
      status: "active",
      enabled: true},
    {
      id: crypto.randomUUID(),
      userId: demoUserId,
      term: "Mistral",
      category: "AI Model",
      notes: "Open-weight frontier models.",
      status: "paused",
      enabled: false}]);

  // --- Notifications (demo user, tied to real releases) ---
  await db.insert(notifications).values([
    {
      id: crypto.randomUUID(),
      userId: demoUserId,
      releaseId: releaseAnthropic,
      title: "New release: Claude 4 Opus",
      description:
        "Watch term \"Claude\" matched a release on Anthropic Blog — Claude 4 Opus is live.",
      status: "unread"},
    {
      id: crypto.randomUUID(),
      userId: demoUserId,
      releaseId: releaseCursor,
      title: "New release: Cursor 1.0",
      description:
        "Watch term \"Cursor\" matched a release on Cursor Changelog — 1.0 is out.",
      status: "read"},
    {
      id: crypto.randomUUID(),
      userId: demoUserId,
      releaseId: releaseAntigravity,
      title: "New release: Antigravity IDE",
      description:
        "Watch term \"Antigravity\" matched a release on Product Hunt — AI-native IDE launched.",
      status: "unread"},
    {
      id: crypto.randomUUID(),
      userId: demoUserId,
      releaseId: releaseMistral,
      title: "New release: Mistral Large 3",
      description:
        "Watch term \"Mistral\" matched a release on Mistral AI Newsroom — 256K context model.",
      status: "archived"}]);
}

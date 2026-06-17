import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Compass,
  Hash,
  Sparkles} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DotPattern } from "@/components/registry/magicui/dot-pattern";
import { categoryLabel, formatLong, formatRelative, sourceKindLabel } from "@/lib/client/format";
import { getReleaseById, type Watchlist, type Notification } from "@/lib/db/helpers";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

type ReleaseRow = {
  id: string;
  title: string;
  description: string;
  source: string;
  category: string;
  url: string;
  releasedAt: Date | string;
  createdAt: Date | string;
};

async function serverFetch<T>(path: string): Promise<T | null> {
  try {
    const h = await headers();
    const cookie = h.get("cookie") ?? "";
    const proto = h.get("x-forwarded-proto") ?? "http";
    const host = h.get("host") ?? "localhost:3000";
    const base = process.env.NEXT_PUBLIC_APP_URL ?? `${proto}://${host}`;
    const res = await fetch(`${base}${path}`, {
      headers: { cookie },
      cache: "no-store"});
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function matchesTerm(release: ReleaseRow, watch: Watchlist): boolean {
  if (!watch.enabled) return false;
  if (watch.category !== "any" && watch.category !== release.category) return false;
  const term = ((watch.term ?? "").trim() ?? "").toLowerCase();
  if (!term) return false;
  return (
    (release.title ?? "").toLowerCase().includes(term) ||
    (release.description ?? "").toLowerCase().includes(term) ||
    (release.source ?? "").toLowerCase().includes(term)
  );
}

export default async function ReleaseDetailPage({ params }: PageProps) {
  const { id } = await params;

  // Auth is enforced by the /app layout, so calling the DB helper directly is
  // safe and avoids an unnecessary HTTP round-trip.
  let release: ReleaseRow | null = null;
  try {
    const row = await getReleaseById(id);
    if (row) {
      release = {
        id: row.id,
        title: row.title,
        description: row.description,
        source: row.source,
        category: row.category,
        url: row.url,
        releasedAt: row.releasedAt,
        createdAt: row.createdAt};
    }
  } catch {
    release = null;
  }
  if (!release) notFound();

  // Pull watches + notifications through the API so the server component sees
  // the same payload shape the client would (camelCase, validated).
  const [watchesResp, notificationsResp] = await Promise.all([
    serverFetch<{ items: Watchlist[] }>("/api/watchlist?limit=100"),
    serverFetch<{ items: Notification[] }>("/api/notifications?limit=100")]);
  const watches = watchesResp?.items ?? [];
  const notifications = (notificationsResp?.items ?? []).filter((n) => n.releaseId === id);
  const matchedWatches = watches.filter((w) => matchesTerm(release!, w));

  const releasedAt = new Date(release.releasedAt);
  const createdAt = new Date(release.createdAt);

  return (
    <div className="mx-auto flex w-full max-w-[var(--design-container)] flex-col gap-6">
      <Link
        href="/app/feed"
        className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground"
        data-testid="release-back"
      >
        <ArrowLeft className="h-3 w-3" />
        Back to live feed
      </Link>

      <header className="relative overflow-hidden border border-border bg-card">
        <DotPattern className="text-[color-mix(in_srgb,var(--design-accent)_12%,transparent)] opacity-20" width={20} height={20} cr={0.5} />
        <div className="relative grid gap-4 px-6 py-7 md:grid-cols-[1fr_auto] md:items-end">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="rounded-none font-mono text-[10px] uppercase tracking-[0.16em]">
                {categoryLabel(release.category)}
              </Badge>
              <Badge variant="secondary" className="rounded-none font-mono text-[10px] uppercase tracking-[0.16em]">
                {release.source}
              </Badge>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Released {formatRelative(release.releasedAt)} · {formatLong(release.releasedAt)}
              </span>
            </div>
            <h1 className="font-display text-4xl font-semibold leading-none tracking-tight text-foreground md:text-5xl">
              {release.title}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 md:justify-end">
            <Button asChild variant="outline" className="rounded-none" data-testid="release-back-feed">
              <Link href="/app/feed">
                <Activity className="h-4 w-4" />
                Open feed
              </Link>
            </Button>
            <Button asChild className="rounded-none" data-testid="release-open-url">
              <a href={release.url} target="_blank" rel="noopener noreferrer">
                <ArrowUpRight className="h-4 w-4" />
                Visit source
              </a>
            </Button>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <section className="border border-border bg-card" data-testid="release-description">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">Description</h2>
          </div>
          <div className="space-y-4 p-5 text-sm leading-relaxed text-foreground">
            <p>{release.description}</p>
            <p className="text-muted-foreground">
              Tracked by the radar on{" "}
              <span className="text-foreground">{formatLong(release.createdAt)}</span>. Matched
              against your watchlist automatically.
            </p>
          </div>
        </section>

        <aside className="space-y-4">
          <section className="border border-border bg-card" data-testid="release-meta">
            <div className="border-b border-border px-5 py-4">
              <h2 className="font-display text-base font-semibold tracking-tight text-foreground">Radar metadata</h2>
            </div>
            <dl className="divide-y divide-border text-sm">
              <div className="grid grid-cols-[auto_1fr] gap-3 px-5 py-3">
                <dt className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  <Hash className="h-3 w-3" />
                  ID
                </dt>
                <dd className="break-all font-mono text-xs text-foreground">{release.id}</dd>
              </div>
              <div className="grid grid-cols-[auto_1fr] gap-3 px-5 py-3">
                <dt className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  <Sparkles className="h-3 w-3" />
                  Category
                </dt>
                <dd className="text-foreground">{categoryLabel(release.category)}</dd>
              </div>
              <div className="grid grid-cols-[auto_1fr] gap-3 px-5 py-3">
                <dt className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  <Compass className="h-3 w-3" />
                  Source
                </dt>
                <dd className="text-foreground">{release.source}</dd>
              </div>
              <div className="grid grid-cols-[auto_1fr] gap-3 px-5 py-3">
                <dt className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  Released
                </dt>
                <dd className="text-foreground">{formatLong(releasedAt)}</dd>
              </div>
            </dl>
          </section>

          <section className="border border-border bg-card" data-testid="release-matches">
            <div className="border-b border-border px-5 py-4">
              <h2 className="font-display text-base font-semibold tracking-tight text-foreground">Watch matches</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Watches whose term matched this release.
              </p>
            </div>
            <div className="divide-y divide-border">
              {matchedWatches.length === 0 ? (
                <p className="px-5 py-6 text-sm text-muted-foreground">
                  No active watch matched this release.
                </p>
              ) : (
                matchedWatches.map((w) => (
                  <Link
                    key={w.id}
                    href={`/app/watchlist#${w.id}`}
                    className="grid grid-cols-[auto_1fr] items-center gap-3 px-5 py-3 transition-colors hover: bg-[color:var(--design-accent)] text-[color:var(--design-accent-foreground)]"
                  >
                    <span className="inline-flex h-2 w-2 rounded-full bg-[color:var(--design-accent)]" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{w.term}</p>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                        {categoryLabel(w.category)}
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </section>

          {notifications.length > 0 ? (
            <section className="border border-border bg-card" data-testid="release-notifications">
              <div className="border-b border-border px-5 py-4">
                <h2 className="font-display text-base font-semibold tracking-tight text-foreground">
                  Triggered pings
                </h2>
              </div>
              <div className="divide-y divide-border">
                {notifications.map((n) => (
                  <Link
                    key={n.id}
                    href={`/app/notifications#${n.id}`}
                    className="block px-5 py-3 transition-colors hover: bg-[color:var(--design-accent)] text-[color:var(--design-accent-foreground)]"
                  >
                    <p className="text-sm font-medium text-foreground">{n.title}</p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                      {formatRelative(n.createdAt)} · {n.status}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </aside>
      </div>

      <p className="text-center font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        First indexed {formatLong(createdAt)} · radar source: {sourceKindLabel(release.source)}
      </p>
    </div>
  );
}

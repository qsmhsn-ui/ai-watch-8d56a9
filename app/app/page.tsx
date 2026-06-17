"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Bell,
  ChevronRight,
  Compass,
  Plus,
  Radar as RadarIcon,
  Radio,
  ShieldCheck,
  Sparkles} from "lucide-react";
import { NumberTicker } from "@/components/registry/magicui/number-ticker";
import { DotPattern } from "@/components/registry/magicui/dot-pattern";
import { Marquee } from "@/components/registry/magicui/marquee";
import { apiFetch, ApiError } from "@/lib/client/api";
import {
  categoryLabel,
  compactNumber,
  formatHM,
  formatLong,
  formatNumber,
  formatRelative,
  sourceKindLabel,
  statusTone} from "@/lib/client/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

// ----- Types matched to lib/db/helpers.ts -----
type ReleaseRow = {
  id: string;
  title: string;
  description: string;
  source: string;
  category: string;
  url: string;
  releasedAt: string;
  createdAt: string;
};

type WatchlistRow = {
  id: string;
  userId: string;
  term: string;
  category: string;
  notes: string | null;
  status: string;
  enabled: boolean;
  createdAt: string;
};

type NotificationRow = {
  id: string;
  userId: string;
  releaseId: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
};

type SourceRow = {
  id: string;
  name: string;
  kind: string;
  endpoint: string;
  notes: string | null;
  status: string;
  enabled: boolean;
  lastScannedAt: string | null;
  createdAt: string;
};

type ReleasesResp = { items: ReleaseRow[]; releases?: ReleaseRow[]; total: number };
type WatchlistsResp = { items: WatchlistRow[]; watchlists?: WatchlistRow[]; total: number };
type NotificationsResp = {
  items: NotificationRow[];
  notifications?: NotificationRow[];
  total: number;
  unread_count?: number;
};
type SourcesResp = { items: SourceRow[]; sources?: SourceRow[]; total: number };

type DashboardData = {
  releases: ReleaseRow[];
  releasesTotal: number;
  watchlists: WatchlistRow[];
  notifications: NotificationRow[];
  sources: SourceRow[];
  errors: string[];
};

function startOfToday(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

async function loadDashboard(signal: AbortSignal): Promise<DashboardData> {
  const errors: string[] = [];
  const safe = async <T,>(path: string): Promise<T | null> => {
    try {
      return await apiFetch<T>(path, { signal });
    } catch (err) {
      const msg = err instanceof ApiError ? `${err.status}: ${err.message}` : (err as Error).message;
      errors.push(`${path} → ${msg}`);
      return null;
    }
  };

  const [rRel, rWL, rNot, rSrc] = await Promise.all([
    safe<ReleasesResp>("/api/releases?limit=12"),
    safe<WatchlistsResp>("/api/watchlist?limit=20"),
    safe<NotificationsResp>("/api/notifications?limit=10"),
    safe<SourcesResp>("/api/sources?limit=20")]);

  return {
    releases: rRel?.items ?? [],
    releasesTotal: rRel?.total ?? 0,
    watchlists: rWL?.items ?? [],
    notifications: rNot?.items ?? [],
    sources: rSrc?.items ?? [],
    errors};
}

// ----- Sub-components -----

function PageHeader({ releaseCount, scanning, onScan }: { releaseCount: number; scanning: boolean; onScan: () => void }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 border border-border bg-card px-2 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[color:var(--design-accent)]" aria-hidden="true" />
          Mission control · live radar
        </div>
        <h1 className="font-display text-4xl font-semibold leading-none tracking-tight text-foreground md:text-5xl">
          On the air.
          <span className="block text-muted-foreground">Anything new, you hear first.</span>
        </h1>
      </div>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="default"
          onClick={onScan}
          disabled={scanning}
          data-testid="dashboard-scan"
          className="rounded-none"
        >
          <Radio className="h-4 w-4" />
          {scanning ? "Scanning…" : "Run sweep"}
        </Button>
        <Button asChild className="rounded-none">
          <Link href="/app/watchlist" data-testid="dashboard-add-watch">
            <Plus className="h-4 w-4" />
            Add watch
          </Link>
        </Button>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  delta,
  icon: Icon,
  testId}: {
  label: string;
  value: number;
  delta?: string;
  icon: typeof Activity;
  testId?: string;
}) {
  return (
    <div
      className="relative overflow-hidden border border-border bg-card p-5"
      data-testid={testId}
    >
      <div className="flex items-center justify-between">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
        <Icon className="h-4 w-4 text-[color:var(--design-accent)]" aria-hidden="true" />
      </div>
      <p className="mt-4 font-display text-4xl font-semibold tabular-nums leading-none tracking-tight text-foreground">
        <NumberTicker value={Number.isFinite(value) ? value : 0} decimalPlaces={0} className="text-current"/>
      </p>
      {delta ? (
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{delta}</p>
      ) : null}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[color-mix(in_srgb,var(--design-accent)_40%,transparent)] to-transparent" />
    </div>
  );
}

function StatSkeleton() {
  return (
    <div className="space-y-3 border border-border bg-card p-5">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-9 w-16" />
      <Skeleton className="h-3 w-20" />
    </div>
  );
}

function ReleaseRowCard({ release, isNew }: { release: ReleaseRow; isNew: boolean }) {
  return (
    <Link
      href={`/app/releases/${release.id}`}
      className={cn(
        "group relative grid grid-cols-[auto_1fr_auto] gap-4 border-b border-border px-1 py-4 transition-colors hover:bg-secondary/40",
      )}
      data-testid={`dashboard-release-${release.id}`}
    >
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center border border-border bg-card">
        {isNew ? (
          <span className="relative inline-flex h-3 w-3" aria-hidden="true">
            <span className="absolute inset-0 animate-ping rounded-full bg-[color-mix(in_srgb,var(--design-accent)_60%,transparent)]" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-[color:var(--design-accent)]" />
          </span>
        ) : (
          <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" aria-hidden="true" />
        )}
      </div>
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-base font-semibold leading-tight tracking-tight text-foreground group-hover:text-[color:var(--design-accent)]">
            {release.title}
          </h3>
          <Badge variant="outline" className="rounded-none font-mono text-[10px] uppercase tracking-[0.16em]">
            {categoryLabel(release.category)}
          </Badge>
          <Badge variant="secondary" className="rounded-none font-mono text-[10px] uppercase tracking-[0.16em]">
            {release.source}
          </Badge>
        </div>
        <p className="line-clamp-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          {release.description}
        </p>
      </div>
      <div className="flex flex-col items-end justify-between text-right">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          {formatRelative(release.releasedAt)}
        </p>
        <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-[color:var(--design-accent)]" aria-hidden="true" />
      </div>
    </Link>
  );
}

function SweepLine() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden">
      <div className="h-px w-1/3 animate-pulse bg-gradient-to-r from-transparent via-[color:var(--design-accent)] to-transparent" />
    </div>
  );
}

function SourcesPanel({
  sources,
  loading,
  scanState,
  onScan}: {
  sources: SourceRow[];
  loading: boolean;
  scanState: "idle" | "scanning" | "ok" | "error";
  onScan: () => void;
}) {
  return (
    <section className="relative border border-border bg-card" data-testid="dashboard-sources">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[color:var(--design-accent)]" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">Sources on the wire</h2>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-none"
          onClick={onScan}
          disabled={scanState === "scanning"}
          data-testid="dashboard-sources-scan"
        >
          <Radio className="h-3.5 w-3.5" />
          {scanState === "scanning" ? "Scanning" : "Scan all"}
        </Button>
      </div>
      <div className="divide-y divide-border">
        {loading && sources.length === 0 ? (
          <div className="space-y-3 p-5">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        ) : sources.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              No sources wired in yet.
            </p>
            <Link
              href="/app/sources"
              className="mt-3 inline-flex items-center gap-1 text-sm text-[color:var(--design-accent)] hover:underline"
            >
              Connect a feed
              <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        ) : (
          sources.slice(0, 5).map((s) => {
            const tone = statusTone(s.status);
            return (
              <div
                key={s.id}
                className="grid grid-cols-[auto_1fr_auto] items-center gap-3 px-5 py-3"
                data-testid={`source-${s.id}`}
              >
                <span
                  className={cn(
                    "inline-flex h-2 w-2 rounded-full",
                    tone === "ok" && "bg-[color:var(--design-accent)]",
                    tone === "warn" && "bg-[color-mix(in_srgb,var(--design-accent)_60%,transparent)] animate-pulse",
                    tone === "error" && "bg-destructive",
                    tone === "muted" && "bg-muted-foreground",
                  )}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{s.name}</p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                    {sourceKindLabel(s.kind)} · {s.lastScannedAt ? `last ${formatRelative(s.lastScannedAt)}` : "never polled"}
                  </p>
                </div>
                <span
                  className={cn(
                    "border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em]",
                    s.enabled
                      ? "border-[color-mix(in_srgb,var(--design-accent)_40%,transparent)] text-[color:var(--design-accent)]"
                      : "border-border text-muted-foreground",
                  )}
                >
                  {s.enabled ? "Live" : "Off"}
                </span>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

function NotificationsPanel({
  notifications,
  watchlists}: {
  notifications: NotificationRow[];
  watchlists: WatchlistRow[];
}) {
  const recent = notifications.slice(0, 5);
  return (
    <section className="border border-border bg-card" data-testid="dashboard-notifications">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-[color:var(--design-accent)]" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">Latest pings</h2>
        </div>
        <Link
          href="/app/notifications"
          className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground"
        >
          Inbox
          <ChevronRight className="h-3 w-3" />
        </Link>
      </div>
      <div className="divide-y divide-border">
        {recent.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              No pings yet. The radar is listening.
            </p>
          </div>
        ) : (
          recent.map((n) => (
            <Link
              key={n.id}
              href={`/app/notifications#${n.id}`}
              className="block px-5 py-3 transition-colors hover: bg-[color:var(--design-accent)] text-[color:var(--design-accent-foreground)]"
              data-testid={`dashboard-notification-${n.id}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <p className="truncate text-sm font-medium text-foreground">{n.title}</p>
                  <p className="line-clamp-1 text-xs text-muted-foreground">{n.description}</p>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  {formatRelative(n.createdAt)}
                </span>
              </div>
            </Link>
          ))
        )}
      </div>
      {watchlists.length > 0 ? (
        <div className="border-t border-border bg-secondary/40 px-5 py-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            {watchlists.filter((w) => w.enabled).length} active watch{watchlists.length === 1 ? "" : "es"} on the board
          </p>
        </div>
      ) : null}
    </section>
  );
}

function RadarHeaderStrip({ scanning }: { scanning: boolean }) {
  return (
    <section className="relative overflow-hidden border border-border bg-card" data-testid="dashboard-radar-banner">
      <DotPattern className="text-[color-mix(in_srgb,var(--design-accent)_15%,transparent)] opacity-20" width={22} height={22} cr={0.6} />
      <div className="relative grid gap-4 px-6 py-6 md:grid-cols-[1fr_auto] md:items-center">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-[color:var(--design-accent)]">
            <span className="relative inline-flex h-1.5 w-1.5">
              <span className="absolute inset-0 animate-ping rounded-full bg-[color-mix(in_srgb,var(--design-accent)_60%,transparent)]" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[color:var(--design-accent)]" />
            </span>
            {scanning ? "Sweep in progress" : "Listening across sources"}
          </div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
            Six feeds. One sweep line. Zero noise.
          </h2>
          <p className="max-w-xl text-sm text-muted-foreground">
            We poll Product Hunt, Hacker News, OpenRouter, GitHub trending and your RSS channels,
            then match every release against your watchlist. You see the wins; we eat the queue.
          </p>
        </div>
        <div className="flex items-center gap-3 md:justify-end">
          <Link
            href="/app/feed"
            className="inline-flex items-center gap-2 border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
            data-testid="dashboard-open-feed"
          >
            Open live feed
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function FeedStream({ releases, loading }: { releases: ReleaseRow[]; loading: boolean }) {
  if (loading && releases.length === 0) {
    return (
      <div className="space-y-1 border border-border bg-card px-5 py-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-border py-4 last:border-b-0">
            <Skeleton className="h-10 w-10" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-full" />
            </div>
            <Skeleton className="h-3 w-16" />
          </div>
        ))}
      </div>
    );
  }
  if (releases.length === 0) {
    return (
      <div className="relative border border-dashed border-border bg-card px-6 py-16 text-center">
        <DotPattern className="text-muted-foreground/15 opacity-20" />
        <div className="relative space-y-3">
          <RadarIcon className="mx-auto h-8 w-8 text-[color:var(--design-accent)]" aria-hidden="true" />
          <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">
            Radar is calibrated. Nothing on the dial yet.
          </h2>
          <p className="mx-auto max-w-md text-sm text-muted-foreground">
            Hit <span className="font-medium text-foreground">Run sweep</span> to pull the latest batch from your sources,
            or add a watchlist term to start matching.
          </p>
          <div className="flex justify-center gap-2 pt-2">
            <Button asChild className="rounded-none">
              <Link href="/app/watchlist">
                <Compass className="h-4 w-4" />
                Add a watch
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-none">
              <Link href="/app/sources">
                <ShieldCheck className="h-4 w-4" />
                Wire a source
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }
  const todayStart = startOfToday();
  return (
    <section className="relative border border-border bg-card" data-testid="dashboard-feed">
      <SweepLine />
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[color:var(--design-accent)]" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">Latest pings on the wire</h2>
        </div>
        <Link
          href="/app/feed"
          className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground"
        >
          Open feed
          <ChevronRight className="h-3 w-3" />
        </Link>
      </div>
      <div className="px-5">
        {releases.map((r) => (
          <ReleaseRowCard
            key={r.id}
            release={r}
            isNew={new Date(r.releasedAt).getTime() >= todayStart}
          />
        ))}
      </div>
    </section>
  );
}

function ActivityStrip({ releases }: { releases: ReleaseRow[] }) {
  // Last 14 days; map counts per day for a tiny bar strip.
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const buckets: { label: string; value: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    const count = releases.filter((r) => {
      const t = new Date(r.releasedAt).getTime();
      return t >= d.getTime() && t < next.getTime();
    }).length;
    buckets.push({ label: d.toLocaleDateString("en-US", { weekday: "narrow" }), value: count });
  }
  const max = Math.max(1, ...buckets.map((b) => b.value));
  return (
    <section className="border border-border bg-card" data-testid="dashboard-activity">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[color:var(--design-accent)]" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">14-day drop-off</h2>
        </div>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          {formatNumber(releases.length)} sample · {formatNumber(buckets.reduce((s, b) => s + b.value, 0))} matched
        </p>
      </div>
      <div className="grid grid-cols-[auto_1fr] gap-4 px-5 py-5">
        <div className="flex h-32 flex-col-reverse gap-1">
          {buckets.map((b, i) => {
            const heightPct = Math.round((b.value / max) * 100);
            return (
              <div key={i} className="flex flex-1 items-end gap-1">
                <span className="w-6 text-right font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                  {b.label}
                </span>
                <div
                  className="relative flex-1"
                  style={{ height: "100%" }}
                >
                  <div
                    className={cn(
                      "absolute bottom-0 left-0 right-0 bg-[color-mix(in_srgb,var(--design-accent)_40%,transparent)] transition-[height]",
                      b.value > 0 && "bg-[color-mix(in_srgb,var(--design-accent)_70%,transparent)]",
                    )}
                    style={{ height: `${Math.max(heightPct, b.value > 0 ? 6 : 2)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex flex-col justify-between gap-3 text-sm">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Today</p>
            <p className="font-display text-3xl font-semibold tabular-nums leading-none text-foreground">
              <NumberTicker value={buckets[buckets.length - 1]?.value ?? 0} className="text-current"/>
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">7-day avg</p>
            <p className="font-display text-3xl font-semibold tabular-nums leading-none text-foreground">
              <NumberTicker
                value={Math.round((buckets.slice(-7).reduce((s, b) => s + b.value, 0) / 7) * 10) / 10}
                decimalPlaces={1}
              />
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Peak</p>
            <p className="font-display text-3xl font-semibold tabular-nums leading-none text-foreground">
              <NumberTicker value={max} className="text-current"/>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div
      role="status"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 border border-[color-mix(in_srgb,var(--design-accent)_50%,transparent)] bg-card px-4 py-2 font-mono text-xs text-foreground"
      data-testid="dashboard-toast"
    >
      <span className="inline-flex h-2 w-2 rounded-full bg-[color:var(--design-accent)]" aria-hidden="true" />
      {message}
    </div>
  );
}

// ----- Main dashboard -----

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanState, setScanState] = useState<"idle" | "scanning" | "ok" | "error">("idle");
  const [toast, setToast] = useState<string | null>(null);
  const [autoPolling, setAutoPolling] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const refresh = useMemo(
    () => async () => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      try {
        const next = await loadDashboard(ctrl.signal);
        setData(next);
        setLastRefresh(new Date());
      } catch (err) {
        // AbortError is expected on rapid refreshes.
        if ((err as Error).name !== "AbortError") {
          setData((prev) =>
            prev ?? { releases: [], releasesTotal: 0, watchlists: [], notifications: [], sources: [], errors: [(err as Error).message] },
          );
        }
      }
    },
    [],
  );

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Auto-poll every 30s while the user is on the dashboard.
  useEffect(() => {
    if (!autoPolling) return;
    const t = setInterval(refresh, 30_000);
    return () => clearInterval(t);
  }, [autoPolling, refresh]);

  async function runSweep() {
    setScanning(true);
    setScanState("scanning");
    try {
      await apiFetch("/api/sources/scan", { method: "POST", body: {} });
      setScanState("ok");
      setToast("Sweep complete · refreshing");
      await refresh();
    } catch (err) {
      setScanState("error");
      setToast(`Sweep unavailable · ${err instanceof Error ? err.message : "backend endpoint missing"}`);
    } finally {
      setScanning(false);
      setTimeout(() => setScanState("idle"), 1500);
    }
  }

  const loading = data === null;
  const releases = data?.releases ?? [];
  const watchlists = data?.watchlists ?? [];
  const notifications = data?.notifications ?? [];
  const sources = data?.sources ?? [];

  const todayStart = startOfToday();
  const newToday = releases.filter((r) => new Date(r.releasedAt).getTime() >= todayStart).length;
  const activeWatches = watchlists.filter((w) => w.enabled).length;
  const liveSources = sources.filter((s) => s.enabled).length;

  return (
    <div className="mx-auto flex w-full max-w-[var(--design-container)] flex-col gap-8">
      <PageHeader releaseCount={releases.length} scanning={scanning} onScan={runSweep} />

      <RadarHeaderStrip scanning={scanning} />

      {/* Source ticker */}
      <section
        className="relative overflow-hidden border border-border bg-card"
        data-testid="dashboard-source-ticker"
        aria-label="Sources currently polled"
      >
        <div className="flex items-center gap-3 border-b border-border px-5 py-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--design-accent)]">
            On the wire
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            {sources.length > 0 ? `${liveSources} live · ${sources.length - liveSources} paused` : "awaiting first sweep"}
          </span>
        </div>
        {sources.length === 0 ? (
          <div className="px-5 py-6 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            No sources wired in yet. Connect a feed to populate the ticker.
          </div>
        ) : (
          <Marquee pauseOnHover className="[--duration:48s] [--gap:1.5rem] py-3" data-testid="dashboard-marquee">
            {sources.map((s) => {
              const live = s.enabled && statusTone(s.status) === "ok";
              return (
                <div
                  key={s.id}
                  className="flex shrink-0 items-center gap-2 border border-border bg-background px-3 py-1.5"
                >
                  <span
                    className={cn(
                      "inline-flex h-1.5 w-1.5 rounded-full",
                      live ? "bg-[color:var(--design-accent)]" : "bg-muted-foreground",
                    )}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-foreground">
                    {s.name}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                    · {sourceKindLabel(s.kind)}
                  </span>
                </div>
              );
            })}
          </Marquee>
        )}
      </section>

      {/* Stats row */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {loading ? (
          <>
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
          </>
        ) : (
          <>
            <StatCard label="Tracked releases" value={data?.releasesTotal ?? 0} delta="across all sources" icon={RadarIcon} testId="stat-tracked" />
            <StatCard label="New today" value={newToday} delta="last 24h on the wire" icon={Sparkles} testId="stat-new-today" />
            <StatCard label="Active watches" value={activeWatches} delta="terms on watch" icon={Compass} testId="stat-watches" />
            <StatCard label="Live sources" value={liveSources} delta="feeds currently polled" icon={ShieldCheck} testId="stat-sources" />
          </>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <FeedStream releases={releases.slice(0, 8)} loading={loading} />
        </div>
        <div className="space-y-4">
          <NotificationsPanel notifications={notifications} watchlists={watchlists} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ActivityStrip releases={releases} />
        <SourcesPanel sources={sources} loading={loading} scanState={scanState} onScan={runSweep} />
        <section className="border border-border bg-card p-5" data-testid="dashboard-controls">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-[color:var(--design-accent)]" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">Auto-refresh</h2>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Radar polls every 30 seconds while this page is open. Switch off to read in peace.
          </p>
          <div className="mt-4 flex items-center justify-between border border-border bg-background px-4 py-3">
            <div>
              <p className="text-sm font-medium text-foreground">Live sweep</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                {lastRefresh ? `updated ${formatHM(lastRefresh)}` : "awaiting first refresh"}
              </p>
            </div>
            <Switch
              checked={autoPolling}
              onCheckedChange={setAutoPolling}
              data-testid="dashboard-toggle-poll"
            />
          </div>
          <div className="mt-4 border-t border-border pt-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Quick actions</p>
            <div className="mt-2 grid gap-2">
              <Link
                href="/app/watchlist"
                className="flex items-center justify-between border border-border bg-background px-3 py-2 text-sm text-foreground transition-colors hover:bg-secondary"
                data-testid="dashboard-quick-watchlist"
              >
                Add watchlist term
                <ChevronRight className="h-4 w-4" />
              </Link>
              <Link
                href="/app/sources"
                className="flex items-center justify-between border border-border bg-background px-3 py-2 text-sm text-foreground transition-colors hover:bg-secondary"
                data-testid="dashboard-quick-sources"
              >
                Manage upstream feeds
                <ChevronRight className="h-4 w-4" />
              </Link>
              <Link
                href="/app/notifications"
                className="flex items-center justify-between border border-border bg-background px-3 py-2 text-sm text-foreground transition-colors hover:bg-secondary"
                data-testid="dashboard-quick-notifications"
              >
                Triage inbox
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      {compactNumber(data?.releasesTotal ?? 0) !== "0" ? (
        <p className="text-center font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          index growing · last refreshed {lastRefresh ? formatLong(lastRefresh) : "—"}
        </p>
      ) : null}

      {toast ? <Toast message={toast} onClose={() => setToast(null)} /> : null}
    </div>
  );
}

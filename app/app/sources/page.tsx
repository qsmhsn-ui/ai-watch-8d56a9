"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ExternalLink,
  Inbox,
  Radio,
  RefreshCw,
  Search,
  ShieldCheck} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/client/api";
import {
  compactNumber,
  formatHM,
  formatLong,
  formatNumber,
  formatRelative,
  sourceKindLabel,
  statusTone} from "@/lib/client/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { AnimatedCircularProgressBar } from "@/components/registry/magicui/animated-circular-progress-bar";
import { MagicCard } from "@/components/registry/magicui/magic-card";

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

type SourceResp = { items: SourceRow[]; sources?: SourceRow[]; total: number };

function StatusBadge({ status }: { status: string }) {
  const tone = statusTone(status);
  const label = (status.charAt(0) ?? "").toUpperCase() + status.slice(1);
  return (
    <Badge
      variant={tone === "ok" ? "default" : tone === "warn" ? "secondary" : tone === "error" ? "destructive" : "outline"}
      className={cn(
        "rounded-none font-mono text-[10px] uppercase tracking-[0.16em]",
        tone === "ok" && "bg-[color:var(--design-accent)] text-[color:var(--design-accent-foreground)]",
      )}
      data-testid={`source-status-${tone}`}
    >
      {tone === "ok" ? <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" /> : null}
      {tone === "warn" ? <span className="mr-1 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-current" aria-hidden="true" /> : null}
      {label}
    </Badge>
  );
}

function SourceRowCard({
  source,
  toggling,
  scanning,
  onToggle,
  onScan}: {
  source: SourceRow;
  toggling: boolean;
  scanning: boolean;
  onToggle: (s: SourceRow) => void;
  onScan: (s: SourceRow) => void;
}) {
  const tone = statusTone(source.status);
  return (
    <article
      className={cn(
        "grid gap-4 border border-border bg-card p-5 md:grid-cols-[auto_1fr_auto]",
        !source.enabled && "opacity-60",
      )}
      data-testid={`source-card-${source.id}`}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-border bg-background">
        <span
          className={cn(
            "inline-flex h-3 w-3 rounded-full",
            tone === "ok" && "bg-[color:var(--design-accent)]",
            tone === "warn" && "bg-[color-mix(in_srgb,var(--design-accent)_60%,transparent)] animate-pulse",
            tone === "error" && "bg-destructive",
            tone === "muted" && "bg-muted-foreground",
          )}
          aria-hidden="true"
        />
      </div>
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">{source.name}</h3>
          <Badge variant="outline" className="rounded-none font-mono text-[10px] uppercase tracking-[0.16em]">
            {sourceKindLabel(source.kind)}
          </Badge>
          <StatusBadge status={source.status} />
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            added {formatRelative(source.createdAt)}
          </span>
        </div>
        <p className="font-mono text-xs text-muted-foreground break-all" title={source.endpoint}>
          {source.endpoint}
        </p>
        {source.notes ? (
          <p className="text-sm text-muted-foreground">{source.notes}</p>
        ) : null}
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Last scanned{" "}
          {source.lastScannedAt ? (
            <span title={formatLong(source.lastScannedAt)} className="text-foreground">
              {formatRelative(source.lastScannedAt)}
            </span>
          ) : (
            "—"
          )}
        </p>
      </div>
      <div className="flex flex-col items-stretch justify-between gap-2 md:items-end">
        <div className="flex items-center gap-2 md:justify-end">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            {source.enabled ? "Polling" : "Paused"}
          </span>
          <Switch
            checked={source.enabled}
            disabled={toggling}
            onCheckedChange={() => onToggle(source)}
            size="sm"
            data-testid={`source-toggle-${source.id}`}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-none"
          disabled={scanning}
          onClick={() => onScan(source)}
          data-testid={`source-scan-${source.id}`}
        >
          <Radio className="h-3.5 w-3.5" />
          {scanning ? "Scanning…" : "Scan now"}
        </Button>
      </div>
    </article>
  );
}

function SkeletonItem() {
  return (
    <div className="grid gap-4 border border-border bg-card p-5 md:grid-cols-[auto_1fr_auto]">
      <Skeleton className="h-10 w-10" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      <Skeleton className="h-8 w-24" />
    </div>
  );
}

export default function SourcesPage() {
  const [items, setItems] = useState<SourceRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [scanningId, setScanningId] = useState<string | null>(null);
  const [scanAll, setScanAll] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  async function load() {
    try {
      const data = await apiFetch<SourceResp>("/api/sources?limit=200");
      setItems(data.items);
      setError(null);
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError((err as Error).message);
      setItems((prev) => prev ?? []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    if (!items) return null;
    const term = (search.trim() ?? "").toLowerCase();
    if (!term) return items;
    return items.filter(
      (s) =>
        (s.name ?? "").toLowerCase().includes(term) ||
        (s.kind ?? "").toLowerCase().includes(term) ||
        (s.endpoint ?? "").toLowerCase().includes(term),
    );
  }, [items, search]);

  const stats = useMemo(() => {
    if (!items) return null;
    const enabled = items.filter((s) => s.enabled);
    const healthy = enabled.filter((s) => statusTone(s.status) === "ok").length;
    const failing = enabled.filter((s) => statusTone(s.status) === "error").length;
    return {
      total: items.length,
      enabled: enabled.length,
      healthy,
      failing};
  }, [items]);

  async function toggle(source: SourceRow) {
    setTogglingId(source.id);
    try {
      await apiFetch(`/api/sources/${source.id}`, {
        method: "PATCH",
        body: { enabled: !source.enabled }});
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Toggle failed");
    } finally {
      setTogglingId(null);
    }
  }

  async function scanOne(source: SourceRow) {
    setScanningId(source.id);
    try {
      const res = await apiFetch<{ ingested?: number; newReleases?: number }>(
        "/api/sources/scan",
        { method: "POST", body: { sourceId: source.id } },
      );
      const newCount = res?.newReleases ?? 0;
      setToast(`Ingested ${formatNumber(res?.ingested ?? 0)} · ${compactNumber(newCount)} new`);
      await load();
    } catch (err) {
      setToast(`Scan unavailable · ${err instanceof Error ? err.message : "endpoint missing"}`);
    } finally {
      setScanningId(null);
    }
  }

  async function scanAllSources() {
    setScanAll(true);
    try {
      const res = await apiFetch<{ ingested?: number; newReleases?: number }>(
        "/api/sources/scan",
        { method: "POST", body: {} },
      );
      const newCount = res?.newReleases ?? 0;
      setToast(`Sweep complete · ${formatNumber(res?.ingested ?? 0)} ingested · ${compactNumber(newCount)} new`);
      await load();
    } catch (err) {
      setToast(`Sweep unavailable · ${err instanceof Error ? err.message : "endpoint missing"}`);
    } finally {
      setScanAll(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[var(--design-container)] flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 border border-border bg-card px-2 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            <ShieldCheck className="h-3 w-3 text-[color:var(--design-accent)]" aria-hidden="true" />
            Sources
          </div>
          <h1 className="font-display text-4xl font-semibold leading-none tracking-tight text-foreground md:text-5xl">
            Tune the wire.
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Every upstream feed we poll on your behalf. Pause the noisy ones, fire a manual sweep,
            and trust the radar to keep up overnight.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="default"
            onClick={load}
            className="rounded-none"
            data-testid="sources-refresh"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button
            type="button"
            size="default"
            onClick={scanAllSources}
            disabled={scanAll}
            className="rounded-none"
            data-testid="sources-scan-all"
          >
            <Radio className="h-4 w-4" />
            {scanAll ? "Sweeping…" : "Scan all enabled"}
          </Button>
        </div>
      </header>

      {/* Stats row */}
      <MagicCard
        className="border border-border bg-card p-4 md:p-5"
        gradientColor="rgba(0, 230, 118, 0.12)"
        gradientFrom="#00E676"
        gradientTo="#007E3A"
        gradientSize={260}
        data-testid="sources-stats-card"
      >
        <div className="mb-4 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[color:var(--design-accent)]" aria-hidden="true" />
          <h2 className="font-display text-base font-semibold tracking-tight text-foreground">
            Radar health · source integrity
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4" data-testid="sources-stats">
        <div className="border border-border bg-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Total sources</p>
          <p className="font-display text-3xl font-semibold tabular-nums leading-none text-foreground">
            {stats ? stats.total : "—"}
          </p>
        </div>
        <div className="border border-border bg-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Enabled</p>
          <p className="font-display text-3xl font-semibold tabular-nums leading-none text-foreground">
            {stats ? stats.enabled : "—"}
          </p>
        </div>
        <div className="border border-border bg-card p-4">
          <div
            className="flex items-center gap-3 border border-border bg-background p-4"
            data-testid="sources-stats-healthy"
          >
            <AnimatedCircularProgressBar
              max={100}
              min={0}
              value={
                stats && stats.enabled > 0
                  ? Math.round((stats.healthy / stats.enabled) * 100)
                  : 0
              }
              gaugePrimaryColor="#00E676"
              gaugeSecondaryColor="rgba(0, 230, 118, 0.18)"
              className="!size-14 !text-xs"
            />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Healthy</p>
              <p className="font-display text-3xl font-semibold tabular-nums leading-none text-foreground">
                {stats ? stats.healthy : "—"}
              </p>
            </div>
          </div>
        </div>
        <div className="border border-border bg-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Failing</p>
          <p className="font-display text-3xl font-semibold tabular-nums leading-none text-foreground">
            {stats ? stats.failing : "—"}
          </p>
        </div>
        </div>
      </MagicCard>

      {/* Search */}
      <section className="relative" data-testid="sources-search">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search sources…"
          className="rounded-none pl-9"
          data-testid="sources-search-input"
        />
      </section>

      {error ? (
        <p className="border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive" data-testid="sources-error">
          {error}
        </p>
      ) : null}

      {/* List */}
      {filtered === null ? (
        <section className="space-y-3" data-testid="sources-loading">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonItem key={i} />
          ))}
        </section>
      ) : filtered.length === 0 ? (
        <section className="border border-dashed border-border bg-card px-6 py-16 text-center" data-testid="sources-empty">
          <Inbox className="mx-auto h-8 w-8 text-[color:var(--design-accent)]" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-semibold tracking-tight text-foreground">
            {items && items.length === 0 ? "No sources wired up yet." : "No sources match that search."}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            We ship with default feeds for Product Hunt, Hacker News, OpenRouter, GitHub trending,
            and two RSS channels. Drop them in and start sweeping.
          </p>
        </section>
      ) : (
        <section className="space-y-3" data-testid="sources-list">
          {filtered.map((s) => (
            <SourceRowCard
              key={s.id}
              source={s}
              toggling={togglingId === s.id}
              scanning={scanningId === s.id}
              onToggle={toggle}
              onScan={scanOne}
            />
          ))}
        </section>
      )}

      <section className="border border-border bg-card p-5" data-testid="sources-tip">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[color:var(--design-accent)]" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">How polling works</h2>
        </div>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Each enabled source is polled on its own cadence. Manual sweeps fire on demand.
          Failed sources auto-retry with backoff and surface a red status here.
          Toggle a feed off if you want a quiet day.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button asChild variant="outline" className="rounded-none">
            <Link href="/app/feed">
              <ExternalLink className="h-3.5 w-3.5" />
              Open live feed
            </Link>
          </Button>
        </div>
      </section>

      {toast ? (
        <div
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 border border-[color-mix(in_srgb,var(--design-accent)_50%,transparent)] bg-card px-4 py-2 font-mono text-xs text-foreground"
          role="status"
          data-testid="sources-toast"
        >
          <span className="inline-flex h-2 w-2 rounded-full bg-[color:var(--design-accent)]" aria-hidden="true" />
          {toast}
        </div>
      ) : null}
      {scanAll ? (
        <p className="text-center font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          sweeping all enabled feeds · {formatHM(new Date())}
        </p>
      ) : null}
    </div>
  );
}

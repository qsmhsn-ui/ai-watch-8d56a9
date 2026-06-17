"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Filter,
  Inbox,
  Radio,
  Search,
  Sparkles} from "lucide-react";
import { DotPattern } from "@/components/registry/magicui/dot-pattern";
import { apiFetch, ApiError } from "@/lib/client/api";
import {
  categoryLabel,
  compactNumber,
  formatHM,
  formatLong,
  formatNumber,
  formatRelative} from "@/lib/client/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue} from "@/components/ui/select";
import { cn } from "@/lib/utils";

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

type ReleasesResp = { items: ReleaseRow[]; releases?: ReleaseRow[]; total: number };

const CATEGORIES: Array<{ value: string; label: string }> = [
  { value: "all", label: "All categories" },
  { value: "ai_model", label: "AI models" },
  { value: "web_app", label: "Web apps" }];

const SORT_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "a-z", label: "A → Z" }];

function startOfToday(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function FeedRow({ release, isNew }: { release: ReleaseRow; isNew: boolean }) {
  return (
    <Link
      href={`/app/releases/${release.id}`}
      className="group grid grid-cols-[auto_1fr_auto] gap-4 border-b border-border px-4 py-4 transition-colors hover:bg-secondary/40 text-[color:var(--design-ink)]"
      data-testid={`feed-row-${release.id}`}
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-border bg-card">
        {isNew ? (
          <span className="relative inline-flex h-3 w-3" aria-hidden="true">
            <span className="absolute inset-0 animate-ping rounded-full bg-[color-mix(in_srgb,var(--design-accent)_60%,transparent)]" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-[color:var(--design-accent)]" />
          </span>
        ) : (
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            {release.source.slice(0, 3)}
          </span>
        )}
      </div>
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-lg font-semibold tracking-tight text-foreground group-hover:text-[color:var(--design-accent)]">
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

function FeedRowSkeleton() {
  return (
    <div className="grid grid-cols-[auto_1fr_auto] gap-4 border-b border-border px-4 py-4">
      <Skeleton className="h-12 w-12" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3 w-full" />
      </div>
      <Skeleton className="h-3 w-16" />
    </div>
  );
}

export default function FeedPage() {
  const [releases, setReleases] = useState<ReleaseRow[] | null>(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [source, setSource] = useState<string>("all");
  const [sort, setSort] = useState<string>("newest");
  const [scanning, setScanning] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  async function load(signal: AbortSignal) {
    setError(null);
    try {
      const data = await apiFetch<ReleasesResp>("/api/releases?limit=200", { signal });
      setReleases(data.items);
      setTotal(data.total);
      setLastRefresh(new Date());
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError((err as Error).message);
      }
      setReleases((prev) => prev ?? []);
    }
  }

  useEffect(() => {
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    load(ctrl.signal);
    const t = setInterval(() => {
      const next = new AbortController();
      abortRef.current = next;
      load(next.signal);
    }, 45_000);
    return () => {
      ctrl.abort();
      clearInterval(t);
    };
  }, []);

  const sources = useMemo(() => {
    const set = new Set<string>();
    (releases ?? []).forEach((r) => set.add(r.source));
    return Array.from(set).sort();
  }, [releases]);

  const filtered = useMemo(() => {
    if (!releases) return null;
    const term = (search.trim() ?? "").toLowerCase();
    let list = releases.filter((r) => {
      if (category !== "all" && r.category !== category) return false;
      if (source !== "all" && r.source !== source) return false;
      if (!term) return true;
      return (
        (r.title ?? "").toLowerCase().includes(term) ||
        (r.description ?? "").toLowerCase().includes(term) ||
        (r.source ?? "").toLowerCase().includes(term)
      );
    });
    list = list.slice();
    if (sort === "newest") {
      list.sort((a, b) => new Date(b.releasedAt).getTime() - new Date(a.releasedAt).getTime());
    } else if (sort === "oldest") {
      list.sort((a, b) => new Date(a.releasedAt).getTime() - new Date(b.releasedAt).getTime());
    } else if (sort === "a-z") {
      list.sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [releases, search, category, source, sort]);

  const todayStart = startOfToday();
  const newTodayCount = useMemo(
    () => (releases ?? []).filter((r) => new Date(r.releasedAt).getTime() >= todayStart).length,
    [releases, todayStart],
  );

  async function runSweep() {
    setScanning(true);
    try {
      await apiFetch("/api/sources/scan", { method: "POST", body: {} });
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      await load(ctrl.signal);
    } catch {
      // best-effort: even if scan endpoint is missing, refresh local data
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      await load(ctrl.signal);
    } finally {
      setScanning(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[var(--design-container)] flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 border border-border bg-card px-2 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[color:var(--design-accent)]" aria-hidden="true" />
            Live feed
          </div>
          <h1 className="font-display text-4xl font-semibold leading-none tracking-tight text-foreground md:text-5xl">
            Every blip on the radar.
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Filter, search, and triage the entire release stream in one place.
            Pulsing dots mark anything that landed today.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="default"
            onClick={runSweep}
            disabled={scanning}
            data-testid="feed-sweep"
            className="rounded-none"
          >
            <Radio className="h-4 w-4" />
            {scanning ? "Sweeping…" : "Run sweep"}
          </Button>
          <Button asChild className="rounded-none">
            <Link href="/app/watchlist">
              <Sparkles className="h-4 w-4" />
              Curate a watch
            </Link>
          </Button>
        </div>
      </header>

      {/* Live summary strip */}
      <section className="relative overflow-hidden border border-border bg-card" data-testid="feed-summary">
        <DotPattern className="text-[color-mix(in_srgb,var(--design-accent)_12%,transparent)] opacity-20" width={20} height={20} cr={0.5} />
        <div className="relative grid grid-cols-2 gap-4 px-5 py-5 md:grid-cols-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Total indexed</p>
            <p className="font-display text-3xl font-semibold tabular-nums leading-none text-foreground">
              {formatNumber(total)}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">New today</p>
            <p className="font-display text-3xl font-semibold tabular-nums leading-none text-foreground">
              {formatNumber(newTodayCount)}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Sources live</p>
            <p className="font-display text-3xl font-semibold tabular-nums leading-none text-foreground">
              {formatNumber(sources.length)}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Updated</p>
            <p className="font-display text-lg font-semibold tabular-nums leading-none text-foreground">
              {lastRefresh ? formatHM(lastRefresh) : "—"}
            </p>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto]" data-testid="feed-filters">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, description, source…"
            className="rounded-none pl-9"
            data-testid="feed-search"
          />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="min-w-[180px] rounded-none" data-testid="feed-category">
            <Filter className="h-3.5 w-3.5" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-none">
            {CATEGORIES.map((c) => (
              <SelectItem key={c.value} value={c.value} className="rounded-none">
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={source} onValueChange={setSource}>
          <SelectTrigger className="min-w-[180px] rounded-none" data-testid="feed-source">
            <Filter className="h-3.5 w-3.5" />
            <SelectValue placeholder="All sources" />
          </SelectTrigger>
          <SelectContent className="rounded-none">
            <SelectItem value="all" className="rounded-none">
              All sources
            </SelectItem>
            {sources.map((s) => (
              <SelectItem key={s} value={s} className="rounded-none">
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="min-w-[180px] rounded-none" data-testid="feed-sort">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-none">
            {SORT_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value} className="rounded-none">
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </section>

      {/* Feed body */}
      <section className="relative border border-border bg-card" data-testid="feed-list">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[color:var(--design-accent)]" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold tracking-tight text-foreground">
              Releases
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {filtered ? compactNumber(filtered.length) : "—"} shown
            </span>
          </div>
          {error ? (
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-destructive">
              {error}
            </span>
          ) : null}
        </div>
        <div>
          {filtered === null ? (
            <div>
              {Array.from({ length: 8 }).map((_, i) => (
                <FeedRowSkeleton key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="relative px-6 py-16 text-center">
              <DotPattern className="text-muted-foreground/15 opacity-20" />
              <div className="relative space-y-3">
                <Inbox className="mx-auto h-8 w-8 text-[color:var(--design-accent)]" aria-hidden="true" />
                <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">
                  Nothing matches the filter.
                </h2>
                <p className="mx-auto max-w-md text-sm text-muted-foreground">
                  Try clearing the search or switching back to <span className="text-foreground">All categories</span>.
                </p>
              </div>
            </div>
          ) : (
            <div>
              {filtered.map((r) => (
                <FeedRow
                  key={r.id}
                  release={r}
                  isNew={new Date(r.releasedAt).getTime() >= todayStart}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <p className="text-center font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        auto-refresh every 45s · last refreshed {lastRefresh ? formatLong(lastRefresh) : "—"}
      </p>
    </div>
  );
}

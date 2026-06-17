"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Compass,
  Plus,
  Radar as RadarIcon,
  Search,
  Sparkles,
  Trash2} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/client/api";
import { categoryLabel, formatRelative } from "@/lib/client/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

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

type WatchlistResp = { items: WatchlistRow[]; watchlists?: WatchlistRow[]; total: number };
type ReleasesResp = { items: ReleaseRow[]; releases?: ReleaseRow[]; total: number };

const CATEGORY_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "any", label: "Match anything" },
  { value: "ai_model", label: "AI models only" },
  { value: "web_app", label: "Web apps only" }];

const SUGGESTED_TERMS = [
  "Sora",
  "Claude",
  "Kling",
  "Devin",
  "Cursor",
  "GPT",
  "Gemini",
  "Midjourney",
  "OpenRouter",
  "Perplexity"];

function matches(watch: WatchlistRow, release: ReleaseRow): boolean {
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

export default function WatchlistPage() {
  const [items, setItems] = useState<WatchlistRow[] | null>(null);
  const [releases, setReleases] = useState<ReleaseRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<{ term: string; category: string; notes: string }>({
    term: "",
    category: "any",
    notes: ""});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function load() {
    try {
      const [wl, rel] = await Promise.all([
        apiFetch<WatchlistResp>("/api/watchlist?limit=200"),
        apiFetch<ReleasesResp>("/api/releases?limit=80")]);
      setItems(wl.items);
      setReleases(rel.items);
      setError(null);
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError((err as Error).message);
      setItems((prev) => prev ?? []);
      setReleases((prev) => prev ?? []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (!items) return null;
    const term = (search.trim() ?? "").toLowerCase();
    if (!term) return items;
    return items.filter(
      (w) =>
        (w.term ?? "").toLowerCase().includes(term) ||
        (w.notes ?? "").toLowerCase().includes(term),
    );
  }, [items, search]);

  const matchesByWatch = useMemo(() => {
    const out: Record<string, ReleaseRow[]> = {};
    if (!items) return out;
    for (const w of items) {
      out[w.id] = releases.filter((r) => matches(w, r));
    }
    return out;
  }, [items, releases]);

  async function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!(form.term ?? "").trim()) {
      setSubmitError("Add a search term first.");
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      await apiFetch<{ item: WatchlistRow }>("/api/watchlist", {
        method: "POST",
        body: {
          term: (form.term ?? "").trim(),
          category: form.category,
          notes: (form.notes ?? "").trim() || null,
          status: "active",
          enabled: true}});
      setForm({ term: "", category: "any", notes: "" });
      setOpen(false);
      await load();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to add watch");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleEnabled(item: WatchlistRow) {
    try {
      await apiFetch(`/api/watchlist/${item.id}`, {
        method: "PATCH",
        body: { enabled: !item.enabled }});
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Toggle failed");
    }
  }

  async function deleteItem(item: WatchlistRow) {
    if (!confirm(`Delete watch on "${item.term}"?`)) return;
    try {
      await apiFetch(`/api/watchlist/${item.id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[var(--design-container)] flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 border border-border bg-card px-2 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            <Compass className="h-3 w-3 text-[color:var(--design-accent)]" aria-hidden="true" />
            Watchlist
          </div>
          <h1 className="font-display text-4xl font-semibold leading-none tracking-tight text-foreground md:text-5xl">
            Tell us what to listen for.
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Drop in a product name, a category, or a phrase like "video gen".
            We match it against every release on the wire.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-none" data-testid="watchlist-open-dialog">
              <Plus className="h-4 w-4" />
              Add a watch
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-none">
            <DialogHeader>
              <DialogTitle className="font-display text-xl">New watch term</DialogTitle>
              <DialogDescription>
                We&rsquo;ll match this string against release titles, descriptions, and source names.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={onCreate} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="term">Term</Label>
                <Input
                  id="term"
                  value={form.term}
                  onChange={(e) => setForm({ ...form, term: e.target.value })}
                  placeholder="e.g. Kling"
                  required
                  data-testid="watchlist-form-term"
                />
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_TERMS.map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setForm({ ...form, term: t })}
                      className="border border-border bg-background px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="category">Scope</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger className="w-full rounded-none" data-testid="watchlist-form-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-none">
                    {CATEGORY_OPTIONS.map((c) => (
                      <SelectItem key={c.value} value={c.value} className="rounded-none">
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Why are you watching this?"
                  className="rounded-none"
                  data-testid="watchlist-form-notes"
                />
              </div>
              {submitError ? (
                <p className="border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive" data-testid="watchlist-form-error">
                  {submitError}
                </p>
              ) : null}
              <DialogFooter>
                <Button type="button" variant="outline" className="rounded-none" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting} className="rounded-none" data-testid="watchlist-form-submit">
                  {submitting ? "Adding…" : "Add watch"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      {/* Stats strip */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4" data-testid="watchlist-stats">
        <div className="border border-border bg-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Active</p>
          <p className="font-display text-3xl font-semibold tabular-nums leading-none text-foreground">
            {items ? items.filter((w) => w.enabled).length : "—"}
          </p>
        </div>
        <div className="border border-border bg-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Total</p>
          <p className="font-display text-3xl font-semibold tabular-nums leading-none text-foreground">
            {items ? items.length : "—"}
          </p>
        </div>
        <div className="border border-border bg-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Last 24h matches</p>
          <p className="font-display text-3xl font-semibold tabular-nums leading-none text-foreground">
            {(() => {
              if (!items) return "—";
              const day = 86_400_000;
              const since = Date.now() - day;
              let n = 0;
              for (const w of items) {
                n += (matchesByWatch[w.id] ?? []).filter(
                  (r) => new Date(r.releasedAt).getTime() >= since,
                ).length;
              }
              return n;
            })()}
          </p>
        </div>
        <div className="border border-border bg-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">All-time matches</p>
          <p className="font-display text-3xl font-semibold tabular-nums leading-none text-foreground">
            {items ? Object.values((matchesByWatch) ?? {}).reduce((s, list) => s + list.length, 0) : "—"}
          </p>
        </div>
      </section>

      {/* Search */}
      <section className="relative" data-testid="watchlist-search">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search watches…"
          className="rounded-none pl-9"
          data-testid="watchlist-search-input"
        />
      </section>

      {error ? (
        <p className="border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive" data-testid="watchlist-error">
          {error}
        </p>
      ) : null}

      {/* List */}
      {filtered === null ? (
        <section className="space-y-3" data-testid="watchlist-loading">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="border border-border bg-card p-5">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="mt-2 h-3 w-1/2" />
            </div>
          ))}
        </section>
      ) : filtered.length === 0 ? (
        <section className="border border-dashed border-border bg-card px-6 py-16 text-center" data-testid="watchlist-empty">
          <RadarIcon className="mx-auto h-8 w-8 text-[color:var(--design-accent)]" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-semibold tracking-tight text-foreground">
            {items && items.length === 0 ? "No watches on the board yet." : "No watches match that search."}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {items && items.length === 0
              ? "Add a term like \"Sora\" or \"video gen\" and we'll start listening for it across every source."
              : "Try a different keyword."}
          </p>
          {items && items.length === 0 ? (
            <div className="mt-4 flex justify-center">
              <Button className="rounded-none" onClick={() => setOpen(true)}>
                <Plus className="h-4 w-4" />
                Add the first watch
              </Button>
            </div>
          ) : null}
        </section>
      ) : (
        <section className="space-y-3" data-testid="watchlist-list">
          {filtered.map((item) => {
            const matched = matchesByWatch[item.id] ?? [];
            return (
              <article
                key={item.id}
                className={cn(
                  "grid gap-4 border border-border bg-card p-5 md:grid-cols-[1fr_auto]",
                  !item.enabled && "opacity-60",
                )}
                data-testid={`watch-${item.id}`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Sparkles
                      className={cn(
                        "h-4 w-4",
                        item.enabled ? "text-[color:var(--design-accent)]" : "text-muted-foreground",
                      )}
                      aria-hidden="true"
                    />
                    <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
                      {item.term}
                    </h3>
                    <Badge variant="outline" className="rounded-none font-mono text-[10px] uppercase tracking-[0.16em]">
                      {categoryLabel(item.category)}
                    </Badge>
                    <Badge
                      variant={item.enabled ? "secondary" : "outline"}
                      className="rounded-none font-mono text-[10px] uppercase tracking-[0.16em]"
                    >
                      {item.enabled ? "Active" : "Paused"}
                    </Badge>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                      added {formatRelative(item.createdAt)}
                    </span>
                  </div>
                  {item.notes ? (
                    <p className="text-sm text-muted-foreground">{item.notes}</p>
                  ) : null}
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                      Last 20 matches · {matched.length}
                    </p>
                    {matched.length === 0 ? (
                      <p className="mt-2 text-sm text-muted-foreground">
                        Nothing yet. The sweep will surface matches as releases come in.
                      </p>
                    ) : (
                      <ul className="mt-2 divide-y divide-border border border-border bg-background">
                        {matched.slice(0, 5).map((r) => (
                          <li key={r.id}>
                            <Link
                              href={`/app/releases/${r.id}`}
                              className="flex items-center justify-between gap-3 px-3 py-2 text-sm transition-colors hover: bg-[color:var(--design-accent)] text-[color:var(--design-accent-foreground)]"
                            >
                              <span className="truncate text-foreground">{r.title}</span>
                              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                                {formatRelative(r.releasedAt)}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
                <div className="flex flex-row items-start justify-end gap-3 md:flex-col md:items-end">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                      {item.enabled ? "Listening" : "Paused"}
                    </span>
                    <Switch
                      checked={item.enabled}
                      onCheckedChange={() => toggleEnabled(item)}
                      size="sm"
                      data-testid={`watch-toggle-${item.id}`}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-none"
                    onClick={() => deleteItem(item)}
                    data-testid={`watch-delete-${item.id}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <div className="flex justify-center">
        <Link
          href="/app/feed"
          className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground"
        >
          See matches in the live feed
          <ChevronRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}

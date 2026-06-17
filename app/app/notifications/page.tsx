"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  Inbox,
  Mail,
  Radar as RadarIcon,
  Radio,
  Search,
  ShieldAlert} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/client/api";
import { formatLong, formatRelative } from "@/lib/client/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger} from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type NotificationRow = {
  id: string;
  userId: string;
  releaseId: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
};

type NotificationsResp = {
  items: NotificationRow[];
  notifications?: NotificationRow[];
  total: number;
  unread_count?: number;
};

const STATUS_FILTERS: Array<{ value: string; label: string }> = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "delivered", label: "Delivered" },
  { value: "read", label: "Read" }];

function NotificationCard({
  item,
  marking,
  onMark}: {
  item: NotificationRow;
  marking: boolean;
  onMark: (id: string) => void;
}) {
  const unread = (item.status ?? "").toLowerCase() !== "read";
  return (
    <article
      id={item.id}
      className={cn(
        "grid gap-4 border border-border bg-card p-5 md:grid-cols-[auto_1fr_auto]",
        unread && "border-l-2 border-l-[color:var(--design-accent)]",
      )}
      data-testid={`notification-${item.id}`}
      data-unread={unread ? "true" : "false"}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-border bg-background">
        {unread ? (
          <span className="relative inline-flex h-3 w-3" aria-hidden="true">
            <span className="absolute inset-0 animate-ping rounded-full bg-[color-mix(in_srgb,var(--design-accent)_60%,transparent)]" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-[color:var(--design-accent)]" />
          </span>
        ) : (
          <Mail className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        )}
      </div>
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">{item.title}</h3>
          <Badge
            variant={unread ? "default" : "secondary"}
            className="rounded-none font-mono text-[10px] uppercase tracking-[0.16em]"
          >
            {item.status}
          </Badge>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          <span>{formatRelative(item.createdAt)}</span>
          <span aria-hidden="true">·</span>
          <span>{formatLong(item.createdAt)}</span>
          <span aria-hidden="true">·</span>
          <Link
            href={`/app/releases/${item.releaseId}`}
            className="text-[color:var(--design-accent)] hover:underline"
            data-testid={`notification-source-${item.id}`}
          >
            Open release →
          </Link>
        </div>
      </div>
      <div className="flex flex-col items-end gap-2">
        {unread ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-none"
            disabled={marking}
            onClick={() => onMark(item.id)}
            data-testid={`notification-mark-${item.id}`}
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark read
          </Button>
        ) : (
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            Triaged
          </span>
        )}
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
        <Skeleton className="h-3 w-full" />
      </div>
      <Skeleton className="h-8 w-24" />
    </div>
  );
}

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationRow[] | null>(null);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<string>("all");
  const [scanning, setScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  async function load() {
    try {
      const data = await apiFetch<NotificationsResp>("/api/notifications?limit=200");
      const list = data.items;
      setItems(list);
      const unread =
        typeof data.unread_count === "number"
          ? data.unread_count
          : list.filter((n) => (n.status ?? "").toLowerCase() !== "read").length;
      setUnreadCount(unread);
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

  const filtered = useMemo(() => {
    if (!items) return null;
    const term = (search.trim() ?? "").toLowerCase();
    return items.filter((n) => {
      const status = (n.status ?? "").toLowerCase();
      if (tab === "unread" && status === "read") return false;
      if (tab !== "all" && tab !== "unread" && status !== tab) return false;
      if (!term) return true;
      return (
        (n.title ?? "").toLowerCase().includes(term) ||
        (n.description ?? "").toLowerCase().includes(term)
      );
    });
  }, [items, search, tab]);

  async function markRead(id: string) {
    try {
      await apiFetch("/api/notifications/mark-read", { method: "POST", body: { id } });
      setItems((prev) =>
        prev
          ? prev.map((n) => (n.id === id ? { ...n, status: "read" } : n))
          : prev,
      );
      setUnreadCount((u) => Math.max(0, u - 1));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Mark read failed");
    }
  }

  async function markAllRead() {
    if (!items) return;
    const unreadIds = items.filter((n) => (n.status ?? "").toLowerCase() !== "read").map((n) => n.id);
    if (unreadIds.length === 0) return;
    setMarkingAll(true);
    try {
      for (const id of unreadIds) {
        try {
          await apiFetch("/api/notifications/mark-read", { method: "POST", body: { id } });
        } catch {
          /* keep going */
        }
      }
      await load();
    } finally {
      setMarkingAll(false);
    }
  }

  async function runScan() {
    setScanning(true);
    setScanMessage(null);
    try {
      const res = await apiFetch<{ scanned?: number; newMatches?: number }>("/api/notify/scan", {
        method: "POST",
        body: {}});
      const newMatches = res?.newMatches ?? 0;
      const scanned = res?.scanned ?? 0;
      setScanMessage(
        `Sweep complete · scanned ${scanned} · ${newMatches} new match${newMatches === 1 ? "" : "es"}`,
      );
      await load();
    } catch (err) {
      setScanMessage(err instanceof Error ? `Sweep unavailable · ${err.message}` : "Sweep unavailable");
    } finally {
      setScanning(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[var(--design-container)] flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 border border-border bg-card px-2 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            <Bell className="h-3 w-3 text-[color:var(--design-accent)]" aria-hidden="true" />
            Inbox
          </div>
          <h1 className="font-display text-4xl font-semibold leading-none tracking-tight text-foreground md:text-5xl">
            What pinged overnight.
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Every match between a new release and one of your watch terms lands here.
            Unread items get a left accent bar and a pulsing dot.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="default"
            onClick={markAllRead}
            disabled={markingAll || unreadCount === 0}
            className="rounded-none"
            data-testid="notifications-mark-all"
          >
            <CheckCheck className="h-4 w-4" />
            {markingAll ? "Marking…" : "Mark all read"}
          </Button>
          <Button
            type="button"
            size="default"
            onClick={runScan}
            disabled={scanning}
            className="rounded-none"
            data-testid="notifications-scan"
          >
            <Radio className="h-4 w-4" />
            {scanning ? "Scanning…" : "Run notify scan"}
          </Button>
        </div>
      </header>

      {/* Stats row */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4" data-testid="notifications-stats">
        <div className="border border-border bg-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Unread</p>
          <p className="font-display text-3xl font-semibold tabular-nums leading-none text-foreground">
            {items ? unreadCount : "—"}
          </p>
        </div>
        <div className="border border-border bg-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Total</p>
          <p className="font-display text-3xl font-semibold tabular-nums leading-none text-foreground">
            {items ? items.length : "—"}
          </p>
        </div>
        <div className="border border-border bg-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Last 24h</p>
          <p className="font-display text-3xl font-semibold tabular-nums leading-none text-foreground">
            {(() => {
              if (!items) return "—";
              const since = Date.now() - 86_400_000;
              return items.filter((n) => new Date(n.createdAt).getTime() >= since).length;
            })()}
          </p>
        </div>
        <div className="border border-border bg-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Delivery</p>
          <p className="font-display text-base font-semibold leading-none text-foreground">
            <span className="text-[color:var(--design-accent)]">Email + in-app</span>
          </p>
        </div>
      </section>

      <Tabs value={tab} onValueChange={setTab}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList className="rounded-none">
            {STATUS_FILTERS.map((f) => (
              <TabsTrigger key={f.value} value={f.value} className="rounded-none" data-testid={`notifications-tab-${f.value}`}>
                {f.label}
                {f.value === "unread" && items ? (
                  <span className="ml-1 inline-flex h-4 min-w-[16px] items-center justify-center bg-[color:var(--design-accent)] px-1 font-mono text-[10px] text-[color:var(--design-accent-foreground)]">
                    {unreadCount}
                  </span>
                ) : null}
              </TabsTrigger>
            ))}
          </TabsList>
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search inbox…"
              className="rounded-none pl-9"
              data-testid="notifications-search"
            />
          </div>
        </div>

        <TabsContent value={tab} className="mt-4">
          {scanMessage ? (
            <p className="mb-3 border border-[color-mix(in_srgb,var(--design-accent)_40%,transparent)] bg-card px-3 py-2 font-mono text-xs text-foreground" data-testid="notifications-scan-message">
              {scanMessage}
            </p>
          ) : null}
          {error ? (
            <p className="mb-3 border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive" data-testid="notifications-error">
              {error}
            </p>
          ) : null}
          {filtered === null ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonItem key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="border border-dashed border-border bg-card px-6 py-16 text-center" data-testid="notifications-empty">
              {tab === "unread" ? (
                <>
                  <CheckCheck className="mx-auto h-8 w-8 text-[color:var(--design-accent)]" aria-hidden="true" />
                  <h2 className="mt-3 font-display text-xl font-semibold tracking-tight text-foreground">
                    Inbox zero. You&rsquo;re caught up.
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                    New matches will land here automatically. Check back after the next sweep.
                  </p>
                </>
              ) : (
                <>
                  <Inbox className="mx-auto h-8 w-8 text-[color:var(--design-accent)]" aria-hidden="true" />
                  <h2 className="mt-3 font-display text-xl font-semibold tracking-tight text-foreground">
                    No notifications yet.
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                    Add a watch term and we&rsquo;ll start pinging you when matching releases come in.
                  </p>
                  <div className="mt-4 flex justify-center">
                    <Button asChild className="rounded-none">
                      <Link href="/app/watchlist">
                        <RadarIcon className="h-4 w-4" />
                        Add a watch
                      </Link>
                    </Button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-3" data-testid="notifications-list">
              {filtered.map((n) => (
                <NotificationCard key={n.id} item={n} marking={markingAll} onMark={markRead} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <section className="border border-border bg-card p-5" data-testid="notifications-delivery">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-[color:var(--design-accent)]" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">Delivery channels</h2>
        </div>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Notifications fan out two ways: in-app pings here, plus an email via Resend if
          email delivery is enabled in your settings. Toggle either channel without losing
          the other.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button asChild variant="outline" className="rounded-none">
            <Link href="/app/settings">Open settings</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-none">
            <Link href="/app/watchlist">Curate watches</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

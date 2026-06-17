"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Activity,
  Bell,
  Compass,
  Radar,
  Settings as SettingsIcon,
  ShieldCheck} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";
import type { SessionContext } from "@/lib/server/auth-utils";

/**
 * AI Watch chrome — radar-themed left sidebar with live clock + pulse
 * indicator. The `AppShell({ children, session })` signature is fixed by
 * app/app/layout.tsx, so this file is the only surface where we can shape
 * the dashboard chrome. Keep: the session prop, the ThemeToggle, the
 * signOut() call, and responsive behaviour (mobile drawer via Sheet on
 * narrower viewports).
 */

const NAV_ITEMS = [
  { href: "/app", label: "Radar", icon: Radar, end: true },
  { href: "/app/feed", label: "Live Feed", icon: Activity },
  { href: "/app/watchlist", label: "Watchlist", icon: Compass },
  { href: "/app/notifications", label: "Notifications", icon: Bell },
  { href: "/app/sources", label: "Sources", icon: ShieldCheck },
  { href: "/app/settings", label: "Settings", icon: SettingsIcon }];

export function AppShell({
  children,
  session,
  brand = "AI Watch"}: {
  children: ReactNode;
  session: SessionContext;
  navItems?: Array<{ href: string; label: string }>;
  brand?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  // Client-only clock to avoid hydration mismatch on the radar HUD.
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  async function onSignOut() {
    setSigningOut(true);
    await signOut();
    router.push("/login");
    router.refresh();
  }

  const initials = session.email
    ? session.email
        .split("@")[0]
        ?.slice(0, 2)
        .toUpperCase() ?? ""
    : "?";

  const renderBrand = (
    <div className="flex items-center gap-2 px-5">
      <span className="relative inline-flex h-2 w-2">
        <span className="absolute inset-0 animate-ping rounded-full bg-[color-mix(in_srgb,var(--design-accent)_60%,transparent)]" aria-hidden="true" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-[color:var(--design-accent)]" aria-hidden="true" />
      </span>
      <span className="font-display text-lg font-semibold tracking-tight text-foreground">
        {brand}
      </span>
    </div>
  );

  const renderNav = (onNavigate?: () => void) => (
    <nav className="flex-1 space-y-0.5 p-3">
      {NAV_ITEMS.map((item) => {
        const active = item.end
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(item.href + "/");
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            data-testid={`nav-${item.href.replace(/\//g, "-")}`}
            className={cn(
              "group flex items-center gap-2.5 rounded-none border-l-2 px-3 py-2 text-sm font-medium transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "border-[color:var(--design-accent)] bg-secondary text-foreground"
                : "border-transparent text-muted-foreground hover:border-border hover:bg-secondary/60 hover:text-foreground",
            )}
          >
            <Icon
              className={cn(
                "h-4 w-4 transition-colors",
                active ? "text-[color:var(--design-accent)]" : "text-muted-foreground group-hover:text-foreground",
              )}
              aria-hidden="true"
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  const renderFooter = (
    <div className="space-y-3 border-t border-border p-3">
      <div className="flex items-center justify-between rounded-none border border-border bg-card px-3 py-2">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            System UTC
          </p>
          <p className="font-mono text-sm tabular-nums text-foreground" suppressHydrationWarning>
            {now ? now.toISOString().slice(11, 19) : "——:——:——"}
          </p>
        </div>
        <ThemeToggle variant="icon" />
      </div>
      <div className="flex items-center gap-2 px-1">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center border border-border bg-secondary font-mono text-[10px] font-semibold uppercase text-foreground">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-mono text-[11px] uppercase tracking-[0.12em] text-foreground">
            Operator
          </p>
          <p className="truncate text-xs text-muted-foreground" title={session.email}>
            {session.email}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onSignOut}
        disabled={signingOut}
        data-testid="sign-out"
        className="w-full rounded-none border border-border bg-transparent px-3 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-secondary disabled:opacity-60"
      >
        {signingOut ? "Signing out…" : "Sign out"}
      </button>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-card md:flex">
        <div className="flex h-14 items-center border-b border-border">{renderBrand}</div>
        {renderNav()}
        {renderFooter}
      </aside>

      {/* Mobile drawer */}
      <div
        className={cn(
          "fixed inset-0 z-40 md:hidden",
          mobileOpen ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!mobileOpen}
      >
        <div
          className={cn(
            "absolute inset-0 bg-black/60 transition-opacity",
            mobileOpen ? "opacity-100" : "opacity-0",
          )}
          onClick={() => setMobileOpen(false)}
        />
        <aside
          className={cn(
            "absolute inset-y-0 left-0 flex w-64 flex-col border-r border-border bg-card transition-transform",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex h-14 items-center border-b border-border">{renderBrand}</div>
          {renderNav(() => setMobileOpen(false))}
          {renderFooter}
        </aside>
      </div>

      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-2 border-b border-border bg-background/95 px-4 backdrop-blur md:hidden md:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="rounded-none border border-border p-1.5 text-foreground"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          </button>
          <div className="flex flex-1 items-center justify-end gap-2">
            <ThemeToggle variant="icon" />
          </div>
        </header>
        <main className="flex-1 px-4 pb-12 pt-6 md:px-8 md:pt-8">{children}</main>
      </div>
    </div>
  );
}

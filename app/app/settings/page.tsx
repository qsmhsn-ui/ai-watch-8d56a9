"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Download,
  Mail,
  Radar as RadarIcon,
  Save,
  Settings as SettingsIcon,
  Trash2} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/client/api";
import { signOut } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type MeResponse = {
  user?: {
    id: string;
    email: string;
    name?: string | null;
    display_name?: string | null;
    email_notifications?: boolean;
    createdAt?: string;
  };
  // Some backends nest under user: { ... }, some flatten.
  id?: string;
  email?: string;
  name?: string | null;
  display_name?: string | null;
  email_notifications?: boolean;
};

type ExportResponse = { exportUrl?: string; url?: string };

export default function SettingsPage() {
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [emailNotif, setEmailNotif] = useState(true);
  const [digest, setDigest] = useState<"realtime" | "daily" | "weekly">("realtime");
  const [notes, setNotes] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const data = await apiFetch<MeResponse>("/api/me");
      setMe(data);
      const user = data.user ?? data;
      setDisplayName(user.display_name ?? user.name ?? user.email?.split("@")[0] ?? "");
      setEmailNotif(Boolean(user.email_notifications ?? true));
      setError(null);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError((err as Error).message);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const email = useMemo(() => me?.user?.email ?? me?.email ?? "", [me]);

  async function onSaveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingProfile(true);
    setSavedAt(null);
    try {
      const updated = await apiFetch<MeResponse>("/api/me", {
        method: "PATCH",
        body: {
          display_name: displayName.trim(),
          email_notifications: emailNotif}});
      setMe(updated);
      setSavedAt(new Date().toISOString());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSavingProfile(false);
    }
  }

  async function onExport() {
    setExporting(true);
    setExportMessage(null);
    try {
      const res = await apiFetch<ExportResponse>("/api/me/export", {
        method: "POST",
        body: {}});
      const url = res.exportUrl ?? res.url;
      if (url) {
        setExportMessage(`Export ready · ${url}`);
        window.open(url, "_blank", "noopener,noreferrer");
      } else {
        setExportMessage("Export endpoint acknowledged but returned no URL.");
      }
    } catch (err) {
      setExportMessage(err instanceof Error ? `Export unavailable · ${err.message}` : "Export unavailable");
    } finally {
      setExporting(false);
    }
  }

  async function onSignOut() {
    setSigningOut(true);
    await signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="mx-auto flex w-full max-w-[var(--design-container)] flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 border border-border bg-card px-2 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            <SettingsIcon className="h-3 w-3 text-[color:var(--design-accent)]" aria-hidden="true" />
            Settings
          </div>
          <h1 className="font-display text-4xl font-semibold leading-none tracking-tight text-foreground md:text-5xl">
            Your station.
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Tune how the radar reaches you: what to call you, when to email, and which digest cadence
            matches the way you work.
          </p>
        </div>
      </header>

      {error ? (
        <p className="border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive" data-testid="settings-error">
          {error}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        {/* Profile */}
        <section className="border border-border bg-card" data-testid="settings-profile">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">Operator profile</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your display name shows in the sidebar and on any team-wide alert exports.
            </p>
          </div>
          <form onSubmit={onSaveProfile} className="space-y-5 p-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="displayName">Display name</Label>
                {loading ? (
                  <Skeleton className="h-10 w-full" />
                ) : (
                  <Input
                    id="displayName"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Operator"
                    className="rounded-none"
                    data-testid="settings-display-name"
                  />
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email (read-only)</Label>
                {loading ? (
                  <Skeleton className="h-10 w-full" />
                ) : (
                  <Input
                    id="email"
                    value={email}
                    readOnly
                    className="rounded-none font-mono text-sm"
                    data-testid="settings-email"
                  />
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">Watchlist notes</Label>
              {loading ? (
                <Skeleton className="h-24 w-full" />
              ) : (
                <Textarea
                  id="notes"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="What kinds of releases are you hunting for? Add to your operator notes."
                  className="rounded-none"
                  data-testid="settings-notes"
                />
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <div>
                {savedAt ? (
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[color:var(--design-accent)]" data-testid="settings-saved">
                    Saved · {new Date(savedAt).toLocaleTimeString()}
                  </p>
                ) : (
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                    Changes apply on save.
                  </p>
                )}
              </div>
              <Button type="submit" disabled={savingProfile} className="rounded-none" data-testid="settings-save">
                <Save className="h-4 w-4" />
                {savingProfile ? "Saving…" : "Save profile"}
              </Button>
            </div>
          </form>
        </section>

        {/* Notification preferences */}
        <section className="border border-border bg-card" data-testid="settings-notifications">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">Notifications</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              How the radar reaches you when a watched release matches.
            </p>
          </div>
          <div className="space-y-5 p-5">
            <div className="flex items-center justify-between border border-border bg-background px-4 py-3">
              <div>
                <p className="text-sm font-medium text-foreground">Email pings</p>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  Resend delivery
                </p>
              </div>
              <Switch
                checked={emailNotif}
                onCheckedChange={setEmailNotif}
                data-testid="settings-email-toggle"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Digest cadence</Label>
              <div className="grid grid-cols-3 gap-2">
                {(["realtime", "daily", "weekly"] as const).map((d) => (
                  <button
                    type="button"
                    key={d}
                    onClick={() => setDigest(d)}
                    className={cn(
                      "border px-3 py-2 text-sm font-medium uppercase tracking-[0.16em] transition-colors",
                      digest === d
                        ? "border-[color:var(--design-accent)] bg-[color:var(--design-accent)] text-[color:var(--design-accent-foreground)]"
                        : "border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground",
                    )}
                    data-testid={`settings-digest-${d}`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="border border-border bg-background px-4 py-3">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[color:var(--design-accent)]" aria-hidden="true" />
                <p className="text-sm font-medium text-foreground">Connected email</p>
              </div>
              <p className="mt-2 font-mono text-sm text-foreground break-all">{email || "—"}</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                managed by Better Auth · cannot be changed here
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Data + danger */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="border border-border bg-card" data-testid="settings-export">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">Export my data</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Download every watchlist term, notification, and account setting as a JSON archive.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <p className="text-sm text-muted-foreground">
                We bundle it server-side and stream it to a signed URL. The download is yours to keep.
              </p>
              {exportMessage ? (
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[color:var(--design-accent)]" data-testid="settings-export-message">
                  {exportMessage}
                </p>
              ) : null}
            </div>
            <Button
              type="button"
              variant="outline"
              className="rounded-none"
              onClick={onExport}
              disabled={exporting}
              data-testid="settings-export-button"
            >
              <Download className="h-4 w-4" />
              {exporting ? "Preparing…" : "Export my data"}
            </Button>
          </div>
        </section>

        <section className="border border-destructive/40 bg-card" data-testid="settings-danger">
          <div className="border-b border-destructive/40 px-5 py-4">
            <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">Sign out</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              End this session on every device. You can sign back in at any time.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div className="flex items-center gap-2">
              <RadarIcon className="h-4 w-4 text-[color:var(--design-accent)]" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">
                Closing the station doesn&rsquo;t delete your watches or notifications.
              </p>
            </div>
            <Button
              type="button"
              variant="destructive"
              className="rounded-none"
              onClick={onSignOut}
              disabled={signingOut}
              data-testid="settings-signout"
            >
              <Trash2 className="h-4 w-4" />
              {signingOut ? "Signing out…" : "Sign out"}
            </Button>
          </div>
        </section>
      </div>

      <p className="text-center font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        Session scoped to your account · Settings persisted via /api/me when available.
      </p>
    </div>
  );
}

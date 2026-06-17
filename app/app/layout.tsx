import { requireSessionOrRedirect } from "@/lib/server/auth-utils";
import { AppShell } from "@/components/app-shell";
import { NAV_ITEMS, BRAND } from "./nav.config";

// SERVER component. Auth guard runs BEFORE any /app/* page render.
// Nav + brand come from `nav.config.ts` which a post-processor regenerates
// to mirror whatever pages the frontend agent actually shipped. If the
// agent overwrites this file, the deterministic auth-guard post-processor
// re-injects the call. Do NOT add "use client" to this file — the guard
// requires server-side session access.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSessionOrRedirect();
  return (
    <AppShell session={session} navItems={NAV_ITEMS} brand={BRAND}>
      {children}
    </AppShell>
  );
}

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export type SessionContext = {
  userId: string;
  email: string;
};

export class UnauthorizedError extends Error {
  readonly code = "UNAUTHORIZED" as const;
  constructor(message = "Authentication required") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export async function requireSession(): Promise<SessionContext> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) throw new UnauthorizedError();
  return { userId: session.user.id, email: session.user.email };
}

export async function getOptionalSession(): Promise<SessionContext | null> {
  try {
    return await requireSession();
  } catch {
    return null;
  }
}

/**
 * Session guard for server-component pages/layouts under /app. Calls
 * `redirect("/login")` (a Next.js framework call that throws) when there's
 * no session — never returns to the caller in that case.
 *
 * Use as the FIRST line of `app/app/layout.tsx` to protect every nested
 * route in one place. Subpages that need the userId can call
 * `requireSession()` after this guard for the typed return.
 *
 * Hardened: if better-auth itself throws (misconfigured BETTER_AUTH_URL,
 * DB unreachable, schema drift) we redirect to /login rather than letting
 * the layout 500 with Vercel's generic "this page couldn't load" page.
 * `redirect()` itself throws an internal Next.js error — we rethrow that
 * so the framework redirect keeps working.
 */
export async function requireSessionOrRedirect(redirectTo: string = "/login"): Promise<SessionContext> {
  let session: Awaited<ReturnType<typeof auth.api.getSession>> = null;
  try {
    session = await auth.api.getSession({ headers: await headers() });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("NEXT_REDIRECT")) throw err;
    console.error("[auth-utils] getSession threw — redirecting to login:", msg);
    redirect(redirectTo);
  }
  if (!session?.user?.id) redirect(redirectTo);
  return { userId: session.user.id, email: session.user.email };
}

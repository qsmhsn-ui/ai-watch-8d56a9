import { NextResponse, type NextRequest } from "next/server";
import { requireSession, UnauthorizedError } from "@/lib/server/auth-utils";
import { listWatchlists } from "@/lib/db/helpers";
import { listReleases } from "@/lib/db/helpers";
import { listNotifications } from "@/lib/db/helpers";
import { listSources } from "@/lib/db/helpers";
import { ensureUserSettings } from "@/lib/server/user-settings";

export async function POST(_req: NextRequest) {
  try {
    const session = await requireSession();
    const [watchlists, releases, notifications, sources, settings] = await Promise.all([
      listWatchlists({ limit: 200, userId: session.userId }),
      listReleases({ limit: 200 }),
      listNotifications({ limit: 200, userId: session.userId }),
      listSources({ limit: 200 }),
      ensureUserSettings(session.userId)]);

    const payload = {
      exportedAt: new Date().toISOString(),
      user: {
        id: session.userId,
        email: session.email},
      preferences: {
        emailNotifications: settings.emailNotifications},
      watchlists: watchlists.items,
      releases: releases.items,
      notifications: notifications.items,
      sources: sources.items};

    const json = JSON.stringify(payload, null, 2);
    const encoded = Buffer.from(json, "utf8").toString("base64");
    const dataUrl = `data:application/json;base64,${encoded}`;

    return NextResponse.json({ exportUrl: dataUrl });
  } catch (err) {
    return handleError(err, "POST /api/me/export");
  }
}

function handleError(err: unknown, ctx: string) {
  if (err instanceof UnauthorizedError) {
    return NextResponse.json({ error: err.message, code: "UNAUTHORIZED" }, { status: 401 });
  }
  console.error(`[${ctx}]`, err);
  const message = err instanceof Error ? err.message : "Internal error";
  return NextResponse.json({ error: message, code: "INTERNAL" }, { status: 500 });
}

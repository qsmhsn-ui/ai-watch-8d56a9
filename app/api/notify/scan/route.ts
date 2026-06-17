import { NextResponse, type NextRequest } from "next/server";
import { requireSession, UnauthorizedError } from "@/lib/server/auth-utils";
import {
  listWatchlists,
  listReleases,
  listNotifications,
  createNotification} from "@/lib/db/helpers";

type Match = { releaseId: string; term: string };

function normalize(s: string): string {
  return (s.trim() ?? "").toLowerCase();
}

function termMatches(term: string, haystack: { title: string; description: string }): boolean {
  const t = normalize(term);
  if (t.length === 0) return false;
  const hayTitle = normalize(haystack.title);
  const hayDesc = normalize(haystack.description);
  return hayTitle.includes(t) || hayDesc.includes(t);
}

export async function POST(_req: NextRequest) {
  try {
    const session = await requireSession();
    const [{ items: items }, { items: rels }, { items: existingNotifs }] = await Promise.all([
      listWatchlists({ limit: 200, userId: session.userId }),
      listReleases({ limit: 200 }),
      listNotifications({ limit: 500, userId: session.userId })]);

    const scanned = rels.length;
    const alreadyLinkedReleaseIds = new Set(existingNotifs.map((n) => n.releaseId));

    const matched: Match[] = [];
    for (const w of items) {
      if (!w.enabled) continue;
      const term = w.term;
      for (const r of rels) {
        if (alreadyLinkedReleaseIds.has(r.id)) continue;
        if (w.category !== "any" && w.category !== r.category) continue;
        if (!termMatches(term, { title: r.title, description: r.description })) continue;
        matched.push({ releaseId: r.id, term });
      }
    }

    // Dedupe by releaseId: at most one notification per release per user.
    const seenRelease = new Set<string>();
    let newMatches = 0;
    for (const m of matched) {
      if (seenRelease.has(m.releaseId)) continue;
      seenRelease.add(m.releaseId);
      const r = rels.find((x) => x.id === m.releaseId);
      if (!r) continue;
      await createNotification({
        userId: session.userId,
        releaseId: r.id,
        title: `New match for "${m.term}": ${r.title}`,
        description: r.description,
        status: "unread"});
      newMatches++;
    }

    return NextResponse.json({ scanned, newMatches: newMatches });
  } catch (err) {
    return handleError(err, "POST /api/notify/scan");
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

import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireSession, UnauthorizedError } from "@/lib/server/auth-utils";
import { listNotifications, updateNotification } from "@/lib/db/helpers";

const bodySchema = z.object({ id: z.string().min(1).max(128).optional() });

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    let body: unknown = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      const fieldMsg = first && first.path.length > 0 ? `${String(first.path[first.path.length - 1])}: ${first.message}` : first?.message;
      return NextResponse.json({ error: fieldMsg ?? "Invalid input", code: "BAD_REQUEST", issues: parsed.error.issues }, { status: 400 });
    }

    if (parsed.data.id) {
      const updated = await updateNotification(parsed.data.id, session.userId, { status: "read" });
      if (!updated) {
        return NextResponse.json({ error: "Notification not found", code: "NOT_FOUND" }, { status: 404 });
      }
    } else {
      // Bulk: mark every still-unread notification for the session user as read.
      const { items } = await listNotifications({ limit: 500, userId: session.userId });
      for (const n of items) {
        if (n.status === "read") continue;
        await updateNotification(n.id, session.userId, { status: "read" });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleError(err, "POST /api/notifications/mark-read");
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

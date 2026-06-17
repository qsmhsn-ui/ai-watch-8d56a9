import { NextResponse, type NextRequest } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { requireSession, UnauthorizedError } from "@/lib/server/auth-utils";
import { auth } from "@/lib/auth";
import { ensureUserSettings, updateUserSettingsRow } from "@/lib/server/user-settings";

type SafeUser = {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  displayName: string | null;
  emailNotifications: boolean;
  createdAt: string;
};

async function loadSafeUser(userId: string): Promise<SafeUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user || session.user.id !== userId) return null;
  const settings = await ensureUserSettings(userId);
  const createdAtRaw = session.user.createdAt;
  const createdAt =
    createdAtRaw instanceof Date
      ? createdAtRaw.toISOString()
      : typeof createdAtRaw === "string"
        ? createdAtRaw
        : new Date().toISOString();
  const name = session.user.name ?? null;
  return {
    id: session.user.id,
    email: session.user.email,
    name,
    image: session.user.image ?? null,
    displayName: name,
    emailNotifications: settings.emailNotifications,
    createdAt};
}

export async function GET(_req: NextRequest) {
  try {
    const session = await requireSession();
    const me = await loadSafeUser(session.userId);
    if (!me) {
      return NextResponse.json({ error: "User not found", code: "NOT_FOUND" }, { status: 404 });
    }
    return NextResponse.json({ user: me });
  } catch (err) {
    return handleError(err, "GET /api/me");
  }
}

const patchSchema = z
  .object({
    displayName: (z.string() ?? "").trim().min(1).max(80).optional(),
    emailNotifications: z.boolean().optional()})
  .strict();

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession();
    const body: unknown = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      const fieldMsg = first && first.path.length > 0 ? `${String(first.path[first.path.length - 1])}: ${first.message}` : first?.message;
      return NextResponse.json({ error: fieldMsg ?? "Invalid input", code: "BAD_REQUEST", issues: parsed.error.issues }, { status: 400 });
    }

    const { displayName, emailNotifications } = parsed.data;
    if (displayName !== undefined) {
      // Better Auth keeps the canonical `name` column in sync.
      await auth.api.updateUser({ body: { name: displayName } });
    }
    if (emailNotifications !== undefined) {
      await updateUserSettingsRow(session.userId, { emailNotifications });
    }

    const me = await loadSafeUser(session.userId);
    if (!me) {
      return NextResponse.json({ error: "User not found", code: "NOT_FOUND" }, { status: 404 });
    }
    return NextResponse.json({ user: me });
  } catch (err) {
    return handleError(err, "PATCH /api/me");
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

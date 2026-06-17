"use server";

import { listWatchlists, getWatchlistById, createWatchlist, updateWatchlist, deleteWatchlist, type ListWatchlistsOpts } from "@/lib/db/helpers";
import { insertWatchlistSchema, updateWatchlistSchema } from "@/lib/validators/watchlist";
import { requireSession, UnauthorizedError } from "@/lib/server/auth-utils";

function fail(err: unknown) {
  if (err && typeof err === "object" && "code" in err) {
    const e = err as { code: unknown; message?: unknown };
    const error = typeof e.message === "string" ? e.message : "Error";
    const code = typeof e.code === "string" ? e.code : "INTERNAL";
    return { ok: false as const, error, code };
  }
  const message = err instanceof Error ? err.message : "Internal error";
  return { ok: false as const, error: message, code: "INTERNAL" };
}

export async function listWatchlistsAction(opts: Omit<ListWatchlistsOpts, "userId"> = {}) {
  try {
    const session = await requireSession();
    const result = await listWatchlists({ ...opts, userId: session.userId });
    return { ok: true as const, data: result };
  } catch (err) {
    return fail(err);
  }
}

export async function getWatchlistAction(id: string) {
  try {
    const session = await requireSession();
    const row = await getWatchlistById(id, session.userId);
    if (!row) return { ok: false as const, error: "Not found", code: "NOT_FOUND" as const };
    return { ok: true as const, data: row };
  } catch (err) {
    return fail(err);
  }
}

export async function createWatchlistAction(input: unknown) {
  try {
    const session = await requireSession();
    const parsed = insertWatchlistSchema.safeParse(input);
    if (!parsed.success) { const first = parsed.error.issues[0]; const fieldMsg = first && first.path.length > 0 ? `${String(first.path[first.path.length - 1])}: ${first.message}` : first?.message; return { ok: false as const, error: fieldMsg ?? "Invalid input", code: "BAD_REQUEST" as const, issues: parsed.error.issues }; }
    // Owner is server-injected from the session - never trust the client.
    const row = await createWatchlist({ ...parsed.data, userId: session.userId } as any);
    return { ok: true as const, data: row };
  } catch (err) {
    return fail(err);
  }
}

export async function updateWatchlistAction(id: string, patch: unknown) {
  try {
    const session = await requireSession();
    const parsed = updateWatchlistSchema.safeParse(patch);
    if (!parsed.success) { const first = parsed.error.issues[0]; const fieldMsg = first && first.path.length > 0 ? `${String(first.path[first.path.length - 1])}: ${first.message}` : first?.message; return { ok: false as const, error: fieldMsg ?? "Invalid input", code: "BAD_REQUEST" as const, issues: parsed.error.issues }; }
    const row = await updateWatchlist(id, session.userId, parsed.data as any);
    if (!row) return { ok: false as const, error: "Not found", code: "NOT_FOUND" as const };
    return { ok: true as const, data: row };
  } catch (err) {
    return fail(err);
  }
}

export async function deleteWatchlistAction(id: string) {
  try {
    const session = await requireSession();
    const deletedId = await deleteWatchlist(id, session.userId);
    if (!deletedId) return { ok: false as const, error: "Not found", code: "NOT_FOUND" as const };
    return { ok: true as const, data: { id: deletedId } };
  } catch (err) {
    return fail(err);
  }
}

"use server";

import { listReleases, getReleaseById, createRelease, updateRelease, deleteRelease, type ListReleasesOpts } from "@/lib/db/helpers";
import { insertReleaseSchema, updateReleaseSchema } from "@/lib/validators/releases";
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

export async function listReleasesAction(opts: ListReleasesOpts = {}) {
  try {
    await requireSession();
    const result = await listReleases(opts);
    return { ok: true as const, data: result };
  } catch (err) {
    return fail(err);
  }
}

export async function getReleaseAction(id: string) {
  try {
    await requireSession();
    const row = await getReleaseById(id);
    if (!row) return { ok: false as const, error: "Not found", code: "NOT_FOUND" as const };
    return { ok: true as const, data: row };
  } catch (err) {
    return fail(err);
  }
}

export async function createReleaseAction(input: unknown) {
  try {
    await requireSession();
    const parsed = insertReleaseSchema.safeParse(input);
    if (!parsed.success) { const first = parsed.error.issues[0]; const fieldMsg = first && first.path.length > 0 ? `${String(first.path[first.path.length - 1])}: ${first.message}` : first?.message; return { ok: false as const, error: fieldMsg ?? "Invalid input", code: "BAD_REQUEST" as const, issues: parsed.error.issues }; }
    const row = await createRelease(parsed.data as any);
    return { ok: true as const, data: row };
  } catch (err) {
    return fail(err);
  }
}

export async function updateReleaseAction(id: string, patch: unknown) {
  try {
    await requireSession();
    const parsed = updateReleaseSchema.safeParse(patch);
    if (!parsed.success) { const first = parsed.error.issues[0]; const fieldMsg = first && first.path.length > 0 ? `${String(first.path[first.path.length - 1])}: ${first.message}` : first?.message; return { ok: false as const, error: fieldMsg ?? "Invalid input", code: "BAD_REQUEST" as const, issues: parsed.error.issues }; }
    const row = await updateRelease(id, parsed.data as any);
    if (!row) return { ok: false as const, error: "Not found", code: "NOT_FOUND" as const };
    return { ok: true as const, data: row };
  } catch (err) {
    return fail(err);
  }
}

export async function deleteReleaseAction(id: string) {
  try {
    await requireSession();
    const deletedId = await deleteRelease(id);
    if (!deletedId) return { ok: false as const, error: "Not found", code: "NOT_FOUND" as const };
    return { ok: true as const, data: { id: deletedId } };
  } catch (err) {
    return fail(err);
  }
}

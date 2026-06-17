// User settings (displayName override, emailNotifications preference).
// Stored in a side table NOT part of lib/db/domain.ts so crudify regeneration
// (which targets releases/watchlist/notifications/sources) never wipes it.
// Each user has at most one row, keyed by user_id.

import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";

export const userSettings = sqliteTable("user_settings", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  emailNotifications: integer("email_notifications", { mode: "boolean" })
    .notNull()
    .default(true),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date())});

export type UserSettings = typeof userSettings.$inferSelect;
export type NewUserSettings = typeof userSettings.$inferInsert;

export async function getUserSettingsRow(userId: string): Promise<UserSettings | null> {
  const rows = await db.select().from(userSettings).where(eq(userSettings.userId, userId)).limit(1);
  return rows[0] ?? null;
}

export async function ensureUserSettings(userId: string): Promise<UserSettings> {
  const existing = await getUserSettingsRow(userId);
  if (existing) return existing;
  const [row] = await db
    .insert(userSettings)
    .values({ userId, emailNotifications: true, updatedAt: new Date() })
    .returning();
  if (!row) throw new Error("Failed to provision user settings row");
  return row;
}

export async function updateUserSettingsRow(
  userId: string,
  patch: { emailNotifications?: boolean },
): Promise<UserSettings> {
  await ensureUserSettings(userId);
  const next: Partial<NewUserSettings> = { updatedAt: new Date() };
  if (patch.emailNotifications !== undefined) next.emailNotifications = patch.emailNotifications;
  const rows = await db
    .update(userSettings)
    .set(next)
    .where(eq(userSettings.userId, userId))
    .returning();
  const row = rows[0];
  if (!row) throw new Error("Failed to update user settings row");
  return row;
}

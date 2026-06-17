import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
import { user } from "./schema";

// Releases: every newly detected AI model, tool, or web app launch.
export const releases = sqliteTable(
  "releases",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    title: text("title").notNull(),
    description: text("description").notNull(),
    source: text("source").notNull(),
    category: text("category").notNull(),
    url: text("url").notNull(),
    releasedAt: integer("released_at", { mode: "timestamp" }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date())},
  (table) => [
    index("idx_releases_source").on(table.source),
    index("idx_releases_category").on(table.category),
    index("idx_releases_released_at").on(table.releasedAt)],
);

// Watchlist: user-owned search terms/topics to monitor.
export const watchlist = sqliteTable(
  "watchlist",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    term: text("term").notNull(),
    category: text("category").notNull(),
    notes: text("notes"),
    status: text("status").notNull(),
    enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date())},
  (table) => [
    index("idx_watchlist_user_id").on(table.userId),
    index("idx_watchlist_enabled").on(table.enabled)],
);

// Notifications: per-user alerts generated when a watched release is detected.
export const notifications = sqliteTable(
  "notifications",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    releaseId: text("release_id")
      .notNull()
      .references(() => releases.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description").notNull(),
    status: text("status").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date())},
  (table) => [
    index("idx_notifications_user_id").on(table.userId),
    index("idx_notifications_status").on(table.status),
    index("idx_notifications_created_at").on(table.createdAt)],
);

// Sources: feeds / APIs the radar scans for new releases.
export const sources = sqliteTable(
  "sources",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    name: text("name").notNull(),
    kind: text("kind").notNull(),
    endpoint: text("endpoint").notNull(),
    notes: text("notes"),
    status: text("status").notNull(),
    enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
    lastScannedAt: integer("last_scanned_at", { mode: "timestamp" }),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date())},
  (table) => [
    index("idx_sources_enabled").on(table.enabled),
    index("idx_sources_kind").on(table.kind)],
);

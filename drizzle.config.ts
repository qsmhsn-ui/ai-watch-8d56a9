import type { Config } from "drizzle-kit";

export default {
  dialect: "turso",
  schema: ["./lib/db/schema.ts", "./lib/db/domain.ts"],
  out: "./drizzle",
  dbCredentials: {
    url: process.env.LIBSQL_URL ?? "file:./app.db",
    authToken: process.env.LIBSQL_AUTH_TOKEN,
  },
  verbose: true,
  strict: true,
} satisfies Config;

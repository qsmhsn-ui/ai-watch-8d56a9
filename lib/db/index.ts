import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import * as schema from "./schema";
import * as domain from "./domain";

const url = process.env.LIBSQL_URL ?? "file:./app.db";
const authToken = process.env.LIBSQL_AUTH_TOKEN;

const client = createClient({ url, authToken });

export const db = drizzle(client, { schema: { ...schema, ...domain } });
export { schema, domain };
export * from "./schema";
export * from "./domain";

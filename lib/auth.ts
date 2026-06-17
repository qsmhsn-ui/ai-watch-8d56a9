import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { db } from "./db";

// baseURL is REQUIRED in serverless production — without it better-auth
// can't determine the cookie domain and `auth.api.getSession({ headers })`
// throws, which 500s the /app server layout. The deploy gate sets
// BETTER_AUTH_URL to the canonical Vercel alias before each deploy. After
// alias-domain attach, MOONSHIFT_ALIAS_URL points at the *.moonshift.page
// subdomain and takes priority so cookies + redirects work on the alias.
const resolvedBaseUrl =
  process.env.MOONSHIFT_ALIAS_URL ||
  process.env.BETTER_AUTH_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const auth = betterAuth({
  baseURL: resolvedBaseUrl,
  database: drizzleAdapter(db, { provider: "sqlite" }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true},
  secret: process.env.BETTER_AUTH_SECRET ?? "dev-only-secret-do-not-use-in-prod",
  trustedOrigins: [
    "http://localhost:3000",
    resolvedBaseUrl,
    process.env.BETTER_AUTH_URL || "",
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "",
    process.env.MOONSHIFT_ALIAS_URL || "",
    // Wildcard for any Moonshift-hosted alias so the same generated app
    // works on the canonical *.vercel.app URL AND its *.moonshift.page alias.
    "https://*.moonshift.page",
    "https://*.vercel.app"].filter(Boolean) as string[]});

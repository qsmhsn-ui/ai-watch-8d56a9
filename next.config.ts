import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Pin a valid build-id generator. On Next 16's `next build --webpack` path
  // the implicit `generateBuildId: () => null` default is intermittently NOT
  // applied under build-host load, leaving config.generateBuildId undefined ->
  // `TypeError: generate is not a function` (next/dist/build/generate-build-id)
  // which bricks the build-gate (the fixer can't repair a node_modules-internal
  // throw). Defining it explicitly (Next's own default: null -> Next falls back
  // to a nanoid) makes that throw impossible. build-gate re-asserts this before
  // every build via ensureSafeBuildId().
  generateBuildId: async () => null,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.pexels.com" },
      { protocol: "https", hostname: "**.unsplash.com" },
    ],
  },
  // Generated apps live under runs/<id>/app inside the Moonshift repo; pin the
  // Turbopack root to THIS config's own directory (the app root) so the build
  // doesn't walk up into the Moonshift monorepo.
  //
  // MUST be __dirname, NOT process.cwd(): under `next build` Turbopack reloads
  // this config inside worker processes that inherit the long-lived
  // orchestrator's cwd (the repo root `/var/www/moonshift-opencode`), NOT the
  // build's app cwd. So `root: __dirname` resolved to the repo root in the
  // workers while projectPath stayed the app dir, throwing
  // `Invalid distDirRoot: ".next". distDirRoot should not navigate out of the
  // projectPath` AND a corrupted config load -> `generate is not a function`.
  // The app built clean in isolation (cwd == app dir) but bricked every live
  // run (run 1780319515009). __dirname is the config file's dir in every load
  // context, so it is always the app root regardless of cwd. Verified on prod:
  // process.cwd() == repo root in the workers, __dirname == app dir, build 0.
  turbopack: { root: __dirname },
  // 2026-06-08: was `ignoreBuildErrors: true` to save build time, assuming the
  // standalone `tsc --noEmit` gate caught everything. It did NOT - bare tsc has
  // blind spots Next's build does not (stale tsconfig.tsbuildinfo incremental
  // cache + empty .next/types route stubs at gate time), so type errors in
  // lib/db/seed.ts + app/app/*.tsx slipped past the LOCAL gates and only blew
  // up on Vercel's clean `next build` -> deploy-failures on otherwise-fine
  // runs. Letting `next build` type-check locally makes the build-gate match
  // Vercel byte-for-byte, so the build-fixer repairs these BEFORE deploy. The
  // ~60-180s cost is far cheaper than a charged run dying on Vercel.
  typescript: { ignoreBuildErrors: false },
};

export default nextConfig;

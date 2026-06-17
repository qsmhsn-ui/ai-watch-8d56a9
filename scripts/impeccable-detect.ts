#!/usr/bin/env bun
/**
 * Static design+code quality audit run by the orchestrator's `impeccable` phase
 * (orchestrator/src/integrations/impeccable.ts → `bun run impeccable:detect`).
 *
 * The orchestrator parses stdout for the words `issue`/`warning`/`violation`/
 * `anti-pattern`/`recommendation` (case-insensitive). Findings here surface as
 * non-blocking warnings in the pipeline log — they don't fail the gate.
 *
 * Scope: a fast grep-based pass over `app/**`, `components/**`, `lib/**` for
 * the hard-rule violations the frontend prompt enumerates. Anything that
 * requires understanding (color contrast, copy quality) is out of scope.
 */
import { promises as fs } from "node:fs";
import path from "node:path";

type Finding = { file: string; line: number; rule: string; snippet: string };

const SCAN_ROOTS = ["app", "components", "lib"];
const SKIP_GLOBS = [
  "node_modules",
  ".next",
  "components/ui",          // shadcn primitives — third-party styled
  "components/registry",    // magicui/reactbits — outside ts-check + house style
  "components/landing",     // landing-owned aesthetic, different rules
];

const RULES: Array<{ id: string; rx: RegExp; why: string; fileFilter?: RegExp }> = [
  // SHADOW BAN — borders-only elevation system
  { id: "shadow-utility",
    rx: /\bclassName=["'`][^"'`]*\b(shadow|drop-shadow|hover:shadow|group-hover:shadow)-[a-z0-9]+/,
    why: "anti-pattern: shadow utility used. Cards earn elevation via bg-card + border-border, not shadows." },
  { id: "inline-boxshadow",
    rx: /style=\{\{[^}]*boxShadow/,
    why: "anti-pattern: inline boxShadow. Use border-border on a bg-card surface." },

  // MOTION import target (broken in v12)
  { id: "motion-react-import",
    rx: /from\s+["']motion\/react["']/,
    why: "violation: import from 'motion/react' breaks TS resolution. Use 'framer-motion' instead." },

  // BLURFADE inView trap
  { id: "blurfade-inview",
    rx: /<BlurFade[^>]*\binView\b/,
    why: "violation: <BlurFade inView /> has inverted semantics and leaves content invisible. Drop the inView prop." },

  // Generic copy that the prompt explicitly bans
  { id: "welcome-to-header",
    rx: /["'`>]Welcome to [A-Z][a-zA-Z]/,
    why: "anti-pattern: 'Welcome to <Product>' is the canonical AI-slop headline. Rewrite to a concrete outcome." },
  { id: "lorem-ipsum",
    rx: /\blorem ipsum\b/i,
    why: "issue: literal 'lorem ipsum' shipped in JSX. Replace with copy tied to the product." },

  // White-on-white nav trap
  { id: "text-white-nonscrim",
    rx: /className=["'`][^"'`]*\btext-white\b/,
    why: "warning: text-white outside an image scrim is the white-on-white nav bug. Use text-foreground.",
    // Allow inside Hero overlays (which use bg-black/40 scrims) by filtering filenames.
    fileFilter: /(?!.*[Hh]ero).*\.tsx$/ },

  // Marketing surfaces under /app/* — banned outright
  { id: "landing-import-from-app",
    rx: /from\s+["']@\/components\/landing\//,
    why: "violation: importing @/components/landing/* from /app/** turns the product into a marketing page.",
    fileFilter: /app\/app\// },

  // Commented-out code
  { id: "todo-comment",
    rx: /\/\/\s*TODO\b/,
    why: "issue: // TODO comment shipped. Either resolve or remove." },

  // Native HTML form elements — must use shadcn primitives under app/app/**
  { id: "native-select",
    rx: /<select\b/,
    why: "violation: native <select> triggers the OS picker. Use <Select> from @/components/ui/select.",
    fileFilter: /app\/app\//,
  },
  { id: "native-textarea",
    rx: /<textarea\b/,
    why: "violation: native <textarea>. Use <Textarea> from @/components/ui/textarea.",
    fileFilter: /app\/app\//,
  },
  { id: "native-input-date",
    rx: /<input[^>]*type=["'](date|datetime-local|time|month|week)["']/,
    why: "violation: native date <input>. Use <Calendar> inside a <Popover> from @/components/ui/{calendar,popover}.",
    fileFilter: /app\/app\//,
  },
  { id: "native-input-typed",
    rx: /<input[^>]*type=["'](text|email|number|search|tel|url|password)["']/,
    why: "violation: native <input>. Use <Input> from @/components/ui/input.",
    fileFilter: /app\/app\//,
  },
  { id: "native-input-checkbox",
    rx: /<input[^>]*type=["']checkbox["']/,
    why: "violation: native checkbox renders OS chrome. Use <Checkbox> from @/components/ui/checkbox.",
    fileFilter: /app\/app\//,
  },
  { id: "native-input-radio",
    rx: /<input[^>]*type=["']radio["']/,
    why: "violation: native radio renders OS chrome. Use <RadioGroup> + <RadioGroupItem> from @/components/ui/radio-group.",
    fileFilter: /app\/app\//,
  },
];

async function walk(dir: string, out: string[]): Promise<void> {
  let entries;
  try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (SKIP_GLOBS.some((g) => full.includes(g))) continue;
    if (e.isDirectory()) await walk(full, out);
    else if (e.isFile() && /\.(tsx?|css)$/.test(e.name)) out.push(full);
  }
}

async function main(): Promise<void> {
  const files: string[] = [];
  for (const root of SCAN_ROOTS) await walk(root, files);

  const findings: Finding[] = [];
  for (const file of files) {
    let text: string;
    try { text = await fs.readFile(file, "utf-8"); } catch { continue; }
    const lines = text.split("\n");
    for (const rule of RULES) {
      if (rule.fileFilter && !rule.fileFilter.test(file)) continue;
      lines.forEach((line, i) => {
        if (rule.rx.test(line)) {
          findings.push({ file, line: i + 1, rule: rule.id, snippet: line.trim().slice(0, 160) });
        }
      });
    }
  }

  if (findings.length === 0) {
    console.log("impeccable: no issues found");
    process.exit(0);
  }
  console.log(`impeccable: ${findings.length} issue(s) found across ${new Set(findings.map((f) => f.file)).size} file(s)`);
  for (const f of findings) {
    console.log(`  ${f.rule}: ${f.file}:${f.line}  ${f.snippet}`);
  }
  // Exit 0 — findings are surfaced to the pipeline via stdout regex, not exit code.
  // A non-zero exit would noisily "fail" the phase even though impeccable is best-effort.
  process.exit(0);
}

main().catch((err) => {
  console.error("impeccable-detect crashed:", err);
  process.exit(1);
});

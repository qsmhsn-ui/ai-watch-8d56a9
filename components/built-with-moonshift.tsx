/**
 * Fixed bottom-right attribution badge - "Built with Moonshift".
 *
 * Renders on every page (mounted from the root app/layout.tsx). The
 * logo uses ONE asset (the dark mark) with `dark:invert` to flip it for
 * the dark theme - same approach Vercel/Next/shadcn use for monochrome
 * brand marks.
 *
 * On hover, expands to reveal a "Build yours" CTA so the badge does
 * double duty as attribution and a click target. The hover-only CTA
 * keeps the default footprint small (less visual noise on the user's
 * app) while still converting curious viewers.
 *
 * UTM tracking:
 *   ?ref=builtby&utm_source=builtby&utm_medium=badge
 *
 * Do not move, rename, or remove this component - the scaffold owns
 * its placement and the pipeline rewires it if missing.
 */
export function BuiltWithMoonshift() {
  return (
    <a
      href="https://moonshift.io/?ref=builtby&utm_source=builtby&utm_medium=badge&utm_campaign=watermark"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Built with Moonshift - build your own AI app"
      className="group fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 rounded-full border border-border bg-background/90 px-3.5 py-1.5 text-xs font-medium text-foreground backdrop-blur-sm transition-all duration-200 hover:bg-secondary"
    >
      <img
        src="/moonshift/icon-black.svg"
        alt=""
        width={16}
        height={16}
        className="dark:invert"
      />
      <span>Built with Moonshift</span>
      <span
        aria-hidden
        className="max-w-0 overflow-hidden whitespace-nowrap text-muted-foreground opacity-0 transition-all duration-200 group-hover:max-w-[120px] group-hover:opacity-100"
      >
        <span className="pl-1">- Build yours -&gt;</span>
      </span>
    </a>
  );
}

// Shared formatters for AI Watch surfaces. All time is rendered on the client
// (Intl.RelativeTimeFormat) so server/client outputs match the user's locale
// without producing hydration mismatches. For pure-clock formats (HH:mm:ss
// in the radar HUD), we render a stable placeholder on first paint and update
// from a useEffect — Date.now() on the server vs client would otherwise 418.

const RELATIVE = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const DATE_LONG = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false});
const DATE_SHORT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit"});
const TIME_HM = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false});

export function formatRelative(input: string | number | Date): string {
  const ts = input instanceof Date ? input.getTime() : new Date(input).getTime();
  if (!Number.isFinite(ts)) return "—";
  const diffSec = Math.round((ts - Date.now()) / 1000);
  const abs = Math.abs(diffSec);
  if (abs < 45) return RELATIVE.format(Math.round(diffSec), "second");
  if (abs < 3600) return RELATIVE.format(Math.round(diffSec / 60), "minute");
  if (abs < 86_400) return RELATIVE.format(Math.round(diffSec / 3600), "hour");
  if (abs < 86_400 * 7) return RELATIVE.format(Math.round(diffSec / 86_400), "day");
  if (abs < 86_400 * 30) return DATE_SHORT.format(new Date(ts));
  return DATE_LONG.format(new Date(ts));
}

export function formatLong(input: string | number | Date): string {
  const ts = input instanceof Date ? input.getTime() : new Date(input).getTime();
  if (!Number.isFinite(ts)) return "—";
  return DATE_LONG.format(new Date(ts));
}

export function formatHM(input: string | number | Date): string {
  const ts = input instanceof Date ? input.getTime() : new Date(input).getTime();
  if (!Number.isFinite(ts)) return "—";
  return TIME_HM.format(new Date(ts));
}

export function formatNumber(value: number | null | undefined, opts?: Intl.NumberFormatOptions): string {
  if (value == null || !Number.isFinite(value)) return "0";
  return new Intl.NumberFormat("en-US", opts).format(value);
}

export function compactNumber(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "0";
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

export function categoryLabel(cat: string | null | undefined): string {
  switch ((cat ?? "").toLowerCase()) {
    case "ai_model":
      return "AI Model";
    case "web_app":
      return "Web App";
    case "any":
      return "Any";
    default:
      return cat ?? "—";
  }
}

export function sourceKindLabel(kind: string | null | undefined): string {
  switch ((kind ?? "").toLowerCase()) {
    case "rss":
      return "RSS";
    case "api":
      return "API";
    case "scrape":
      return "Scrape";
    case "webhook":
      return "Webhook";
    default:
      return kind ?? "—";
  }
}

export function statusTone(status: string | null | undefined):
  | "ok"
  | "warn"
  | "error"
  | "muted" {
  switch ((status ?? "").toLowerCase()) {
    case "active":
    case "ok":
    case "healthy":
    case "live":
    case "delivered":
    case "read":
      return "ok";
    case "pending":
    case "queued":
    case "syncing":
    case "checking":
      return "warn";
    case "failed":
    case "error":
    case "offline":
    case "disabled":
    case "unread":
      return status === "unread" ? "warn" : "error";
    default:
      return "muted";
  }
}

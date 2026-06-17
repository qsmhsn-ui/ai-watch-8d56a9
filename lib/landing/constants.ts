// Tiny constants used across the landing. Single place to keep numbers that
// must render identically on server and client (NumberTicker, pulse widths).

export const RADAR_GREEN = "var(--design-accent)"; // #10B981 in both modes

// Sweep line traverses the feed in this many seconds. Slow enough to read.
export const SWEEP_DURATION_S = 6;

// Pulse dot period. Faster than the sweep so they read as two distinct layers.
export const PULSE_PERIOD_S = 1.6;
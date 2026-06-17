import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      animation: { /* moonshift:registry-animation */
        "gradient": "gradient 8s linear infinite",
        "shiny-text": "shiny-text 8s infinite",
        "aurora": "aurora 8s ease-in-out infinite alternate",
        "line-shadow": "line-shadow 15s linear infinite",
        "marquee": "marquee var(--duration) infinite linear",
        "marquee-vertical": "marquee-vertical var(--duration) linear infinite",
        "meteor": "meteor 5s linear infinite",
        "background-position-spin": "background-position-spin 3000ms infinite alternate",
        "orbit": "orbit calc(var(--duration)*1s) linear infinite",
        "pulse": "pulse var(--duration) ease-out infinite",
        "pulse-ripple": "pulse-ripple var(--duration) cubic-bezier(0.16, 1, 0.3, 1) infinite",
        "rainbow": "rainbow var(--speed, 2s) infinite linear",
        "ripple": "ripple var(--duration,2s) ease calc(var(--i, 0)*.2s) infinite",
        "rippling": "rippling var(--duration) ease-out",
        "shimmer-slide": "shimmer-slide var(--speed) ease-in-out infinite alternate",
        "spin-around": "spin-around calc(var(--speed) * 2) infinite linear",
        "shine": "shine var(--duration) infinite linear",
        "blink-cursor": "blink-cursor 1.2s step-end infinite",
      },

      colors: {
        background: "hsl(var(--background) / <alpha-value>)",
        foreground: "hsl(var(--foreground) / <alpha-value>)",
        card: {
          DEFAULT: "hsl(var(--card) / <alpha-value>)",
          foreground: "hsl(var(--card-foreground) / <alpha-value>)",
        },
        popover: {
          DEFAULT: "hsl(var(--popover) / <alpha-value>)",
          foreground: "hsl(var(--popover-foreground) / <alpha-value>)",
        },
        primary: {
          DEFAULT: "hsl(var(--primary) / <alpha-value>)",
          foreground: "hsl(var(--primary-foreground) / <alpha-value>)",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary) / <alpha-value>)",
          foreground: "hsl(var(--secondary-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted) / <alpha-value>)",
          foreground: "hsl(var(--muted-foreground) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "hsl(var(--accent) / <alpha-value>)",
          foreground: "hsl(var(--accent-foreground) / <alpha-value>)",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
        },
        border: "hsl(var(--border) / <alpha-value>)",
        input: "hsl(var(--input) / <alpha-value>)",
        ring: "hsl(var(--ring) / <alpha-value>)",
      },
      // Override Tailwind preflight default (gray-200) so a bare `border`
      // utility — written without a `border-X` color class — resolves to
      // the design-token border instead of falling back to currentColor
      // (which renders dark text-coloured borders, the "harsh border" bug).
      borderColor: {
        DEFAULT: "hsl(var(--border) / <alpha-value>)",
      },
      fontFamily: {
        // NOTE: display fallback is intentionally sans-serif. The display
        // family CAN be a serif (e.g. Playfair), but when --font-display is
        // somehow unresolved we'd rather degrade to a clean sans than to a
        // jarring serif (system-ui Georgia/Times). Active pairings that want
        // serif always inject the real CSS var first.
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        sm: "calc(var(--radius) - 4px)",
        md: "calc(var(--radius) - 2px)",
        lg: "var(--radius)",
        xl: "calc(var(--radius) + 4px)",
      },
    },
  },
  plugins: [],
};

export default config;

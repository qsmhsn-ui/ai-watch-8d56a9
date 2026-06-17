"use client";

import * as React from "react";
import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

type Variant = "icon" | "pill" | "switch";

export interface ThemeToggleProps {
  variant?: Variant;
  className?: string;
}

export function ThemeToggle({ variant = "icon", className }: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const current = mounted ? (theme ?? "system") : "system";
  const effective = mounted ? (resolvedTheme ?? "light") : "light";

  if (variant === "pill") {
    return (
      <div
        role="group"
        aria-label="Theme"
        className={cn(
          "inline-flex items-center gap-1 rounded-full border border-border bg-card p-1",
          className,
        )}
      >
        {(["light", "dark", "system"] as const).map((opt) => (
          <button
            key={opt}
            type="button"
            aria-label={`Use ${opt} theme`}
            aria-pressed={current === opt}
            onClick={() => setTheme(opt)}
            className={cn(
              "inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors",
              "hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              current === opt && "bg-secondary text-foreground",
            )}
          >
            {opt === "light" && <Sun className="h-3.5 w-3.5" />}
            {opt === "dark" && <Moon className="h-3.5 w-3.5" />}
            {opt === "system" && <Monitor className="h-3.5 w-3.5" />}
          </button>
        ))}
      </div>
    );
  }

  if (variant === "switch") {
    const next = effective === "dark" ? "light" : "dark";
    return (
      <button
        type="button"
        role="switch"
        aria-checked={effective === "dark"}
        aria-label={`Switch to ${next} theme`}
        onClick={() => setTheme(next)}
        className={cn(
          "relative inline-flex h-6 w-11 items-center rounded-full border border-border bg-card transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          className,
        )}
      >
        <span
          className={cn(
            "inline-flex h-4 w-4 transform items-center justify-center rounded-full bg-foreground text-background transition-transform",
            effective === "dark" ? "translate-x-6" : "translate-x-1",
          )}
        >
          {effective === "dark" ? <Moon className="h-2.5 w-2.5" /> : <Sun className="h-2.5 w-2.5" />}
        </span>
      </button>
    );
  }

  // variant === "icon"
  const next = effective === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      aria-label={`Switch to ${next} theme`}
      onClick={() => setTheme(next)}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors",
        "hover:bg-accent hover:text-accent-foreground",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </button>
  );
}

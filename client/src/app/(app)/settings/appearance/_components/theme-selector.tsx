"use client";

import { useRef, type KeyboardEvent } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ThemePreference } from "@/lib/theme";

const THEME_OPTIONS: {
  value: ThemePreference;
  label: string;
  icon: typeof Sun;
}[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

type ThemeSelectorProps = {
  value: ThemePreference;
  onChange: (value: ThemePreference) => void;
};

export function ThemeSelector({ value, onChange }: ThemeSelectorProps) {
  const themeRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = THEME_OPTIONS.findIndex(
      (option) => option.value === value
    );
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % THEME_OPTIONS.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex =
        (currentIndex - 1 + THEME_OPTIONS.length) % THEME_OPTIONS.length;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    onChange(THEME_OPTIONS[nextIndex].value);
    themeRefs.current[nextIndex]?.focus();
  };

  return (
    <section>
      <p className="text-muted-foreground mb-2 text-[11px] tracking-wide uppercase">
        Theme
      </p>
      <div
        role="radiogroup"
        aria-label="Theme"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className="grid grid-cols-3 gap-1"
      >
        {THEME_OPTIONS.map(
          ({ value: optionValue, label, icon: Icon }, index) => {
            const active = value === optionValue;
            return (
              <button
                key={optionValue}
                type="button"
                role="radio"
                aria-checked={active}
                tabIndex={active ? 0 : -1}
                ref={(el) => {
                  themeRefs.current[index] = el;
                }}
                onClick={() => onChange(optionValue)}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          }
        )}
      </div>
    </section>
  );
}

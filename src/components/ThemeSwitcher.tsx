"use client";

import { Moon, ScrollText, Sun } from "lucide-react";
import { type AppTheme, useSettingsStore } from "@/stores/settingsStore";

const THEMES: Array<{
  id: AppTheme;
  label: string;
  shortLabel: string;
  swatch: string;
  icon: typeof Sun;
}> = [
  { id: "parchment", label: "Parchment", shortLabel: "Krem", swatch: "#FAF7F0", icon: Sun },
  { id: "sepia", label: "Sepia", shortLabel: "Sepia", swatch: "#F3E9D2", icon: ScrollText },
  { id: "dark", label: "Malam", shortLabel: "Malam", swatch: "#0B1512", icon: Moon },
];

export function ThemeSwitcher({
  compact = false,
  fullWidth = false,
}: {
  compact?: boolean;
  fullWidth?: boolean;
}) {
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);

  return (
    <div
      className={`${
        fullWidth ? "grid w-full grid-cols-3" : "inline-flex"
      } items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-1`}
      role="group"
      aria-label="Pilih tema baca"
    >
      {THEMES.map((item) => {
        const Icon = item.icon;
        const active = theme === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setTheme(item.id)}
            aria-pressed={active}
            title={item.label}
            className={`inline-flex items-center justify-center gap-1 rounded-lg transition ${
              fullWidth
                ? "px-1.5 py-1.5 text-[11px]"
                : "px-2.5 py-1.5 text-xs"
            } font-semibold ${
              active
                ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
                : "text-[var(--text-muted)] hover:text-[var(--text)]"
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            {!compact && (
              <span className="truncate">
                {fullWidth ? item.shortLabel : item.label}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

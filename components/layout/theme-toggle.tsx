"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import type { ReactNode } from "react";
import { useAppData } from "@/components/providers/app-data-provider";
import { Button } from "@/components/ui/button";
import { ThemeMode } from "@/types/models";

const ORDER: ThemeMode[] = ["light", "dark", "system"];

const THEME_ICON: Record<ThemeMode, ReactNode> = {
  light: <Sun className="size-4" />,
  dark: <Moon className="size-4" />,
  system: <Monitor className="size-4" />,
};

export function ThemeToggle() {
  const { setTheme } = useTheme();
  const { settings, updateSettings } = useAppData();

  const current = (settings.theme ?? "system") as ThemeMode;

  const cycleTheme = async () => {
    const index = ORDER.indexOf(current);
    const next = ORDER[(index + 1) % ORDER.length];
    setTheme(next);
    await updateSettings({ theme: next });
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={cycleTheme}
      className="gap-1.5"
      title={`Theme: ${current}`}
      aria-label="Toggle theme"
    >
      {THEME_ICON[current]}
      <span className="hidden sm:inline">{current}</span>
    </Button>
  );
}

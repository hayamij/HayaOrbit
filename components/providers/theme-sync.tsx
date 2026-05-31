"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import { useAppData } from "@/components/providers/app-data-provider";

export function ThemeSync() {
  const { settings } = useAppData();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    if (settings.theme && settings.theme !== theme) {
      setTheme(settings.theme);
    }
  }, [setTheme, settings.theme, theme]);

  return null;
}

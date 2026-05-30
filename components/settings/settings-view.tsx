"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import { useAppData } from "@/components/providers/app-data-provider";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";

export function SettingsView() {
  const { settings, updateSettings, resetDemoData } = useAppData();
  const { setTheme } = useTheme();
  const [resetting, setResetting] = useState(false);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <section className="rounded-xl border border-zinc-300 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Appearance</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="space-y-1">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Theme</span>
            <Select
              value={settings.theme}
              onChange={async (event) => {
                const nextTheme = event.target.value as "light" | "dark" | "system";
                setTheme(nextTheme);
                await updateSettings({ theme: nextTheme });
              }}
            >
              <option value="light">light</option>
              <option value="dark">dark</option>
              <option value="system">system</option>
            </Select>
          </label>

          <label className="space-y-1">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Density</span>
            <Select
              value={settings.density}
              onChange={(event) => updateSettings({ density: event.target.value as "compact" | "cozy" })}
            >
              <option value="compact">compact</option>
              <option value="cozy">cozy</option>
            </Select>
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-zinc-300 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Layout</h2>
        <div className="mt-3 max-w-sm">
          <label className="space-y-1">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Desktop columns</span>
            <Select
              value={String(settings.desktopColumns)}
              onChange={(event) =>
                updateSettings({ desktopColumns: Number(event.target.value) as 2 | 3 | 4 })
              }
            >
              <option value="2">2 columns</option>
              <option value="3">3 columns</option>
              <option value="4">4 columns</option>
            </Select>
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-zinc-300 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Data</h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Resetting demo data will replace groups, cards, and settings.
        </p>
        <Button
          variant="destructive"
          className="mt-4"
          onClick={async () => {
            const ok = window.confirm("Reset to demo data? This will overwrite current data.");
            if (!ok) {
              return;
            }
            setResetting(true);
            try {
              await resetDemoData();
            } finally {
              setResetting(false);
            }
          }}
          disabled={resetting}
        >
          {resetting ? "Resetting..." : "Reset Demo Data"}
        </Button>
      </section>
    </motion.div>
  );
}

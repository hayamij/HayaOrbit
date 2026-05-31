"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, Orbit, Activity } from "lucide-react";
import { AddCardDialog } from "@/components/layout/add-card-dialog";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useAppData } from "@/components/providers/app-data-provider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/check-in", label: "Check-in" },
  { href: "/manage", label: "Manage" },
  { href: "/settings", label: "Settings" },
];

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { searchQuery, setSearchQuery, offlineMode } = useAppData();

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-300 bg-white/80 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-2 px-4 py-3 md:px-6">
        <div className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 px-2.5 py-1.5 dark:border-zinc-700">
          <Orbit className="size-4 text-zinc-700 dark:text-zinc-200" />
          <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            HayaOrbit
          </span>
        </div>
        <nav className="order-3 w-full sm:order-none sm:w-auto">
          <div className="inline-flex w-full items-center gap-1 rounded-lg border border-zinc-300 p-1 dark:border-zinc-700 sm:w-auto">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                  pathname === item.href
                    ? "bg-zinc-100 text-zinc-900 ring-1 ring-zinc-400/40 dark:bg-zinc-100 dark:text-zinc-900"
                    : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
        <div className="relative min-w-48 flex-1 md:max-w-sm">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-zinc-500" />
          <Input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search cards, tags, groups..."
            className="pl-8"
          />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <AddCardDialog />
          <Button variant="outline" size="sm" onClick={() => router.push("/check-in")}>
            <Activity className="mr-1 size-4" />
            Quick Check-in
          </Button>
          <ThemeToggle />
          {offlineMode ? (
            <span className="rounded-md border border-amber-500/50 bg-amber-100/70 px-2 py-1 text-xs text-amber-700 dark:bg-amber-900/30 dark:text-amber-200">
              Offline local mode
            </span>
          ) : null}
        </div>
      </div>
    </header>
  );
}

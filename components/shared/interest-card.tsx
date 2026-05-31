import { ExternalLink, Clock3, CircleCheckBig } from "lucide-react";
import { CardWithDerivedStatus, Group } from "@/types/models";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PRIORITY_STYLES: Record<CardWithDerivedStatus["priority"], string> = {
  low: "border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400",
  medium: "border-zinc-500 text-zinc-700 dark:border-zinc-500 dark:text-zinc-300",
  high: "border-zinc-900 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100",
};

const STATUS_STYLES: Record<CardWithDerivedStatus["status"], string> = {
  checked: "border-emerald-500 text-emerald-600 dark:text-emerald-300",
  unchecked: "border-amber-500 text-amber-600 dark:text-amber-300",
  overdue: "border-red-500 text-red-600 dark:text-red-300",
};

interface InterestCardProps {
  card: CardWithDerivedStatus;
  group?: Group;
  density: "compact" | "cozy";
  onCheckIn?: (id: string) => void;
}

export function InterestCard({ card, group, density, onCheckIn }: InterestCardProps) {
  return (
    <article
      className={cn(
        "rounded-xl border border-zinc-300 bg-white shadow-sm transition-colors hover:border-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600",
        density === "compact" ? "p-3" : "p-4"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <a
            href={card.url}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-1 text-sm font-semibold text-zinc-900 hover:underline dark:text-zinc-100"
          >
            <span className="truncate">{card.title}</span>
            <ExternalLink className="size-3.5 opacity-70 transition-opacity group-hover:opacity-100" />
          </a>
          <p className="mt-1 line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">{card.description}</p>
        </div>
        {onCheckIn ? (
          <Button size="sm" variant="outline" onClick={() => onCheckIn(card.id)} className="shrink-0">
            <CircleCheckBig className="mr-1 size-3.5" />
            Check
          </Button>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <Badge className={PRIORITY_STYLES[card.priority]}>{card.priority}</Badge>
        <Badge className={STATUS_STYLES[card.status]}>{card.status}</Badge>
        {group ? <Badge>{group.name}</Badge> : null}
        <Badge>
          <Clock3 className="mr-1 size-3" />
          {card.frequencyHours}h
        </Badge>
      </div>

      <div className="mt-2 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span className="truncate">{card.tags.map((tag) => `#${tag}`).join(" ") || "No tags"}</span>
        <span>
          {card.lastCheckedAt ? new Date(card.lastCheckedAt).toLocaleString() : "Never checked"}
        </span>
      </div>
    </article>
  );
}

"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useAppData } from "@/components/providers/app-data-provider";
import { EmptyState } from "@/components/shared/empty-state";
import { InterestCard } from "@/components/shared/interest-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { deriveAndSortCards, filterCardsBySearch } from "@/lib/selectors";

type CheckinFilter = "all" | "checked" | "unchecked" | "overdue";

const FILTERS: CheckinFilter[] = ["all", "checked", "unchecked", "overdue"];

export function CheckinView() {
  const { cards, groups, settings, loading, searchQuery, checkInCard, bulkCheckIn } = useAppData();
  const [activeFilter, setActiveFilter] = useState<CheckinFilter>("all");

  const filteredCards = useMemo(
    () => filterCardsBySearch(cards, groups, searchQuery),
    [cards, groups, searchQuery]
  );
  const derivedCards = useMemo(() => deriveAndSortCards(filteredCards), [filteredCards]);
  const selectedCards = useMemo(
    () => derivedCards.filter((card) => (activeFilter === "all" ? true : card.status === activeFilter)),
    [activeFilter, derivedCards]
  );

  const dueCardIds = useMemo(
    () => derivedCards.filter((card) => card.status !== "checked").map((card) => card.id),
    [derivedCards]
  );
  const filteredIds = selectedCards.map((card) => card.id);
  const groupMap = new Map(groups.map((group) => [group.id, group]));

  if (loading) {
    return <p className="text-sm text-zinc-500">Loading check-in...</p>;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-zinc-300 p-1 dark:border-zinc-700">
          {FILTERS.map((filterName) => (
            <button
              key={filterName}
              onClick={() => setActiveFilter(filterName)}
              className={`rounded-md px-3 py-1 text-sm capitalize transition-colors ${
                activeFilter === filterName
                  ? "bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
              }`}
            >
              {filterName}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => bulkCheckIn(filteredIds)} disabled={!filteredIds.length}>
            Mark Filtered
          </Button>
          <Button size="sm" onClick={() => bulkCheckIn(dueCardIds)} disabled={!dueCardIds.length}>
            Mark All Due
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-zinc-500 dark:text-zinc-400">
        <span>Tap check to update last checked time.</span>
        <Badge>{selectedCards.length} cards</Badge>
      </div>

      {selectedCards.length ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {selectedCards.map((card, index) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.02 }}
            >
              <InterestCard
                card={card}
                group={groupMap.get(card.groupId)}
                density={settings.density}
                onCheckIn={checkInCard}
              />
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No cards in this segment"
          description="Try changing filters or search terms to find matching cards."
        />
      )}
    </motion.div>
  );
}

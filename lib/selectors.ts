import { Card, CardWithDerivedStatus, Group } from "@/types/models";
import { getCardDerivedStatus } from "@/lib/status";

export function filterCardsBySearch(cards: Card[], groups: Group[], query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return cards;
  }

  const groupMap = new Map(groups.map((group) => [group.id, group]));
  return cards.filter((card) => {
    const group = groupMap.get(card.groupId);
    const haystack = [
      card.title,
      card.description,
      card.url,
      card.tags.join(" "),
      group?.name ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

export function deriveAndSortCards(cards: Card[]): CardWithDerivedStatus[] {
  return cards
    .map((card) => getCardDerivedStatus(card))
    .sort((a, b) => {
      if (a.status === "overdue" && b.status !== "overdue") {
        return -1;
      }
      if (a.status !== "overdue" && b.status === "overdue") {
        return 1;
      }
      return a.dueInHours - b.dueInHours;
    });
}

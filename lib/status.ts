import { Card, CardWithDerivedStatus } from "@/types/models";

const MS_IN_HOUR = 1000 * 60 * 60;

export function getCardDerivedStatus(card: Card, now = new Date()): CardWithDerivedStatus {
  if (!card.enabled) {
    return { ...card, status: "checked", dueInHours: Number.POSITIVE_INFINITY, overdueHours: 0 };
  }

  if (!card.lastCheckedAt) {
    return {
      ...card,
      status: "overdue",
      dueInHours: -card.frequencyHours,
      overdueHours: card.frequencyHours,
    };
  }

  const lastChecked = new Date(card.lastCheckedAt);
  const dueAtMs = lastChecked.getTime() + card.frequencyHours * MS_IN_HOUR;
  const diffHours = (dueAtMs - now.getTime()) / MS_IN_HOUR;
  const overdueHours = diffHours < 0 ? Math.abs(diffHours) : 0;

  const status = diffHours < 0 ? "overdue" : diffHours <= 24 ? "unchecked" : "checked";

  return {
    ...card,
    status,
    dueInHours: diffHours,
    overdueHours,
  };
}

export function checkedTodayCount(cards: Card[], now = new Date()) {
  const dayStart = new Date(now);
  dayStart.setHours(0, 0, 0, 0);
  return cards.filter((card) => card.lastCheckedAt && new Date(card.lastCheckedAt) >= dayStart).length;
}

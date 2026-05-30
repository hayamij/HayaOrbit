import { createDemoSnapshot } from "@/lib/demo-data";
import { nowIso, safeJsonParse } from "@/lib/utils";
import { AppSettings, Card, Group, Snapshot } from "@/types/models";

const STORAGE_KEY = "hayaorbit.snapshot.v1";

function assertBrowser() {
  if (typeof window === "undefined") {
    throw new Error("localStorage is only available in browser context");
  }
}

function readSnapshot(): Snapshot {
  assertBrowser();
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seeded = createDemoSnapshot();
    writeSnapshot(seeded);
    return seeded;
  }
  return safeJsonParse(raw, createDemoSnapshot());
}

function writeSnapshot(snapshot: Snapshot) {
  assertBrowser();
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
}

function ensureSnapshot() {
  return readSnapshot();
}

export const localFallbackStore = {
  getSnapshot(): Snapshot {
    return ensureSnapshot();
  },
  createGroup(input: Omit<Group, "id" | "createdAt" | "updatedAt">) {
    const snapshot = ensureSnapshot();
    const now = nowIso();
    const group: Group = {
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
      ...input,
    };
    snapshot.groups.push(group);
    writeSnapshot(snapshot);
    return group;
  },
  updateGroup(id: string, updates: Partial<Group>) {
    const snapshot = ensureSnapshot();
    const index = snapshot.groups.findIndex((group) => group.id === id);
    if (index < 0) {
      return null;
    }
    snapshot.groups[index] = {
      ...snapshot.groups[index],
      ...updates,
      updatedAt: nowIso(),
    };
    writeSnapshot(snapshot);
    return snapshot.groups[index];
  },
  deleteGroup(id: string) {
    const snapshot = ensureSnapshot();
    const hasCards = snapshot.cards.some((card) => card.groupId === id);
    if (hasCards) {
      throw new Error("Delete or reassign cards in this group first.");
    }
    snapshot.groups = snapshot.groups.filter((group) => group.id !== id);
    writeSnapshot(snapshot);
    return true;
  },
  createCard(input: Omit<Card, "id" | "createdAt" | "updatedAt">) {
    const snapshot = ensureSnapshot();
    const now = nowIso();
    const card: Card = {
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
      ...input,
    };
    snapshot.cards.unshift(card);
    writeSnapshot(snapshot);
    return card;
  },
  updateCard(id: string, updates: Partial<Card>) {
    const snapshot = ensureSnapshot();
    const index = snapshot.cards.findIndex((card) => card.id === id);
    if (index < 0) {
      return null;
    }
    snapshot.cards[index] = {
      ...snapshot.cards[index],
      ...updates,
      updatedAt: nowIso(),
    };
    writeSnapshot(snapshot);
    return snapshot.cards[index];
  },
  deleteCard(id: string) {
    const snapshot = ensureSnapshot();
    snapshot.cards = snapshot.cards.filter((card) => card.id !== id);
    writeSnapshot(snapshot);
    return true;
  },
  checkInCard(id: string) {
    return this.updateCard(id, { lastCheckedAt: nowIso() });
  },
  bulkCheckIn(ids: string[]) {
    const checkedAt = nowIso();
    const snapshot = ensureSnapshot();
    snapshot.cards = snapshot.cards.map((card) =>
      ids.includes(card.id) ? { ...card, lastCheckedAt: checkedAt, updatedAt: checkedAt } : card
    );
    writeSnapshot(snapshot);
    return snapshot.cards.filter((card) => ids.includes(card.id));
  },
  updateSettings(settings: Partial<AppSettings>) {
    const snapshot = ensureSnapshot();
    snapshot.settings = { ...snapshot.settings, ...settings };
    writeSnapshot(snapshot);
    return snapshot.settings;
  },
  resetDemoData() {
    const snapshot = createDemoSnapshot();
    writeSnapshot(snapshot);
    return snapshot;
  },
};

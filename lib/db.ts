import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { AppSettings, Card, Group, Snapshot } from "@/types/models";
import { createDemoSeed } from "@/lib/demo-data";
import { nowIso } from "@/lib/utils";

const DB_DIR = path.join(process.cwd(), "hayaorbit-data");
const DB_PATH = path.join(DB_DIR, "hayaorbit.sqlite");

let dbInstance: Database.Database | null = null;

function mapGroupRow(row: Record<string, unknown>): Group {
  return {
    id: String(row.id),
    name: String(row.name),
    description: row.description ? String(row.description) : null,
    colorToken: String(row.color_token),
    iconToken: row.icon_token ? String(row.icon_token) : "folder-kanban",
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapCardRow(row: Record<string, unknown>): Card {
  return {
    id: String(row.id),
    title: String(row.title),
    url: String(row.url),
    description: String(row.description),
    groupId: String(row.group_id),
    colorToken: row.color_token ? String(row.color_token) : "zinc",
    priority: row.priority as Card["priority"],
    frequencyHours: Number(row.frequency_hours),
    tags: JSON.parse(String(row.tags_json)) as string[],
    enabled: Boolean(row.enabled),
    lastCheckedAt: row.last_checked_at ? String(row.last_checked_at) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapSettingsRow(row: Record<string, unknown> | undefined): AppSettings {
  if (!row) {
    return {
      theme: "system",
      density: "compact",
      desktopColumns: 3,
    };
  }

  return {
    theme: row.theme as AppSettings["theme"],
    density: row.density as AppSettings["density"],
    desktopColumns: Number(row.desktop_columns) as AppSettings["desktopColumns"],
  };
}

function initTables(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS groups (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      color_token TEXT NOT NULL,
      icon_token TEXT NOT NULL DEFAULT 'folder-kanban',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cards (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      url TEXT NOT NULL,
      description TEXT NOT NULL,
      group_id TEXT NOT NULL,
      color_token TEXT NOT NULL DEFAULT 'zinc',
      priority TEXT NOT NULL CHECK(priority IN ('low', 'medium', 'high')),
      frequency_hours INTEGER NOT NULL DEFAULT 24,
      tags_json TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1,
      last_checked_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY(group_id) REFERENCES groups(id)
    );

    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK(id = 1),
      theme TEXT NOT NULL CHECK(theme IN ('light', 'dark', 'system')),
      density TEXT NOT NULL CHECK(density IN ('compact', 'cozy')),
      desktop_columns INTEGER NOT NULL CHECK(desktop_columns IN (2, 3, 4))
    );
  `);

  const groupColumns = db
    .prepare("PRAGMA table_info(groups)")
    .all() as Array<{ name: string }>;
  const cardColumns = db.prepare("PRAGMA table_info(cards)").all() as Array<{ name: string }>;

  if (!groupColumns.some((column) => column.name === "icon_token")) {
    db.exec("ALTER TABLE groups ADD COLUMN icon_token TEXT NOT NULL DEFAULT 'folder-kanban'");
  }
  if (!cardColumns.some((column) => column.name === "color_token")) {
    db.exec("ALTER TABLE cards ADD COLUMN color_token TEXT NOT NULL DEFAULT 'zinc'");
  }
}

function ensureSeed(db: Database.Database) {
  const groupCount = db.prepare("SELECT COUNT(*) as count FROM groups").get() as { count: number };
  if (groupCount.count > 0) {
    return;
  }

  const seed = createDemoSeed();
  const insertGroup = db.prepare(`
    INSERT INTO groups (id, name, description, color_token, icon_token, created_at, updated_at)
    VALUES (@id, @name, @description, @colorToken, @iconToken, @createdAt, @updatedAt)
  `);
  const insertCard = db.prepare(`
    INSERT INTO cards (
      id, title, url, description, group_id, color_token, priority, frequency_hours, tags_json, enabled, last_checked_at, created_at, updated_at
    ) VALUES (
      @id, @title, @url, @description, @groupId, @colorToken, @priority, @frequencyHours, @tagsJson, @enabled, @lastCheckedAt, @createdAt, @updatedAt
    )
  `);

  const tx = db.transaction(() => {
    for (const group of seed.groups) {
      insertGroup.run(group);
    }
    for (const card of seed.cards) {
      insertCard.run({
        ...card,
        tagsJson: JSON.stringify(card.tags),
        enabled: card.enabled ? 1 : 0,
      });
    }

    db.prepare(`
      INSERT INTO settings (id, theme, density, desktop_columns)
      VALUES (1, @theme, @density, @desktopColumns)
    `).run(seed.settings);
  });

  tx();
}

export function getDb() {
  if (!dbInstance) {
    fs.mkdirSync(DB_DIR, { recursive: true });
    dbInstance = new Database(DB_PATH);
    dbInstance.pragma("journal_mode = WAL");
    initTables(dbInstance);
    ensureSeed(dbInstance);
  }
  return dbInstance;
}

export function listGroups(): Group[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM groups ORDER BY created_at ASC")
    .all() as Record<string, unknown>[];
  return rows.map(mapGroupRow);
}

export function createGroup(input: {
  name: string;
  description?: string | null;
  colorToken?: string;
  iconToken?: string;
}): Group {
  const db = getDb();
  const now = nowIso();
  const row: Group = {
    id: randomUUID(),
    name: input.name,
    description: input.description ?? null,
    colorToken: input.colorToken ?? "slate",
    iconToken: input.iconToken ?? "folder-kanban",
    createdAt: now,
    updatedAt: now,
  };

  db.prepare(`
    INSERT INTO groups (id, name, description, color_token, icon_token, created_at, updated_at)
    VALUES (@id, @name, @description, @colorToken, @iconToken, @createdAt, @updatedAt)
  `).run(row);
  return row;
}

export function updateGroup(
  id: string,
  input: Partial<{ name: string; description: string | null; colorToken: string; iconToken: string }>
): Group | null {
  const existing = getGroupById(id);
  if (!existing) {
    return null;
  }

  const next: Group = {
    ...existing,
    ...input,
    updatedAt: nowIso(),
  };
  getDb()
    .prepare(`
      UPDATE groups
      SET name = @name, description = @description, color_token = @colorToken, icon_token = @iconToken, updated_at = @updatedAt
      WHERE id = @id
    `)
    .run(next);

  return next;
}

export function deleteGroup(id: string): { ok: boolean; reason?: string } {
  const db = getDb();
  const hasCards = db.prepare("SELECT COUNT(*) as count FROM cards WHERE group_id = ?").get(id) as {
    count: number;
  };
  if (hasCards.count > 0) {
    return { ok: false, reason: "Delete or reassign cards in this group first." };
  }

  const deleted = db.prepare("DELETE FROM groups WHERE id = ?").run(id);
  return { ok: deleted.changes > 0 };
}

export function getGroupById(id: string): Group | null {
  const row = getDb().prepare("SELECT * FROM groups WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? mapGroupRow(row) : null;
}

export function listCards(): Card[] {
  const rows = getDb()
    .prepare("SELECT * FROM cards ORDER BY updated_at DESC")
    .all() as Record<string, unknown>[];
  return rows.map(mapCardRow);
}

export function createCard(input: Omit<Card, "id" | "createdAt" | "updatedAt">): Card {
  const db = getDb();
  const now = nowIso();
  const card: Card = {
    ...input,
    id: randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
  db.prepare(`
    INSERT INTO cards (
      id, title, url, description, group_id, color_token, priority, frequency_hours, tags_json, enabled, last_checked_at, created_at, updated_at
    ) VALUES (
      @id, @title, @url, @description, @groupId, @colorToken, @priority, @frequencyHours, @tagsJson, @enabled, @lastCheckedAt, @createdAt, @updatedAt
    )
  `).run({
    ...card,
    colorToken: card.colorToken ?? "zinc",
    tagsJson: JSON.stringify(card.tags),
    enabled: card.enabled ? 1 : 0,
  });
  return card;
}

export function getCardById(id: string): Card | null {
  const row = getDb().prepare("SELECT * FROM cards WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  return row ? mapCardRow(row) : null;
}

export function updateCard(id: string, input: Partial<Omit<Card, "id" | "createdAt" | "updatedAt">>): Card | null {
  const existing = getCardById(id);
  if (!existing) {
    return null;
  }

  const next: Card = {
    ...existing,
    ...input,
    updatedAt: nowIso(),
  };

  getDb()
    .prepare(`
      UPDATE cards SET
        title = @title,
        url = @url,
        description = @description,
        group_id = @groupId,
        color_token = @colorToken,
        priority = @priority,
        frequency_hours = @frequencyHours,
        tags_json = @tagsJson,
        enabled = @enabled,
        last_checked_at = @lastCheckedAt,
        updated_at = @updatedAt
      WHERE id = @id
    `)
    .run({
      ...next,
      colorToken: next.colorToken ?? "zinc",
      tagsJson: JSON.stringify(next.tags),
      enabled: next.enabled ? 1 : 0,
    });

  return next;
}

export function deleteCard(id: string): boolean {
  const deleted = getDb().prepare("DELETE FROM cards WHERE id = ?").run(id);
  return deleted.changes > 0;
}

export function checkInCard(cardId: string, checkedAt = nowIso()): Card | null {
  return updateCard(cardId, { lastCheckedAt: checkedAt });
}

export function bulkCheckIn(cardIds: string[], checkedAt = nowIso()) {
  if (!cardIds.length) {
    return [];
  }
  const db = getDb();
  const update = db.prepare("UPDATE cards SET last_checked_at = ?, updated_at = ? WHERE id = ?");
  const tx = db.transaction((ids: string[]) => {
    for (const id of ids) {
      update.run(checkedAt, checkedAt, id);
    }
  });
  tx(cardIds);
  const placeholders = cardIds.map(() => "?").join(",");
  const rows = db
    .prepare(`SELECT * FROM cards WHERE id IN (${placeholders})`)
    .all(...cardIds) as Record<string, unknown>[];
  return rows.map(mapCardRow);
}

export function getSettings(): AppSettings {
  const row = getDb().prepare("SELECT * FROM settings WHERE id = 1").get() as Record<string, unknown> | undefined;
  return mapSettingsRow(row);
}

export function updateSettings(input: Partial<AppSettings>): AppSettings {
  const current = getSettings();
  const next: AppSettings = {
    ...current,
    ...input,
  };
  getDb()
    .prepare(`
      INSERT INTO settings (id, theme, density, desktop_columns)
      VALUES (1, @theme, @density, @desktopColumns)
      ON CONFLICT(id) DO UPDATE SET
        theme = excluded.theme,
        density = excluded.density,
        desktop_columns = excluded.desktop_columns
    `)
    .run(next);
  return next;
}

export function getSnapshot(): Snapshot {
  return {
    groups: listGroups(),
    cards: listCards(),
    settings: getSettings(),
  };
}

export function resetDemoData(): Snapshot {
  const db = getDb();
  const seed = createDemoSeed();

  const tx = db.transaction(() => {
    db.prepare("DELETE FROM cards").run();
    db.prepare("DELETE FROM groups").run();
    db.prepare("DELETE FROM settings").run();

    const insertGroup = db.prepare(`
      INSERT INTO groups (id, name, description, color_token, icon_token, created_at, updated_at)
      VALUES (@id, @name, @description, @colorToken, @iconToken, @createdAt, @updatedAt)
    `);
    for (const group of seed.groups) {
      insertGroup.run(group);
    }

    const insertCard = db.prepare(`
      INSERT INTO cards (
        id, title, url, description, group_id, color_token, priority, frequency_hours, tags_json, enabled, last_checked_at, created_at, updated_at
      ) VALUES (
        @id, @title, @url, @description, @groupId, @colorToken, @priority, @frequencyHours, @tagsJson, @enabled, @lastCheckedAt, @createdAt, @updatedAt
      )
    `);
    for (const card of seed.cards) {
      insertCard.run({
        ...card,
        colorToken: card.colorToken ?? "zinc",
        tagsJson: JSON.stringify(card.tags),
        enabled: card.enabled ? 1 : 0,
      });
    }

    db.prepare(`
      INSERT INTO settings (id, theme, density, desktop_columns)
      VALUES (1, @theme, @density, @desktopColumns)
    `).run(seed.settings);
  });

  tx();
  return getSnapshot();
}

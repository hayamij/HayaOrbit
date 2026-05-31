export type Priority = "low" | "medium" | "high";

export type ThemeMode = "light" | "dark" | "system";
export type DensityMode = "compact" | "cozy";
export type DesktopColumns = 2 | 3 | 4;

export interface Group {
  id: string;
  name: string;
  description: string | null;
  colorToken: string;
  iconToken?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Card {
  id: string;
  title: string;
  url: string;
  description: string;
  groupId: string;
  colorToken?: string;
  priority: Priority;
  frequencyHours: number;
  tags: string[];
  enabled: boolean;
  lastCheckedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  theme: ThemeMode;
  density: DensityMode;
  desktopColumns: DesktopColumns;
}

export type CheckStatus = "checked" | "unchecked" | "overdue";

export interface CardWithDerivedStatus extends Card {
  status: CheckStatus;
  dueInHours: number;
  overdueHours: number;
}

export interface Snapshot {
  cards: Card[];
  groups: Group[];
  settings: AppSettings;
}

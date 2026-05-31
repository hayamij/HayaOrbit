import { AppSettings, Card, Group, Snapshot } from "@/types/models";
import { nowIso } from "@/lib/utils";

interface DemoSeed {
  groups: Group[];
  cards: Card[];
  settings: AppSettings;
}

const GROUP_NAMES = [
  { id: "grp-research", name: "Research", description: "Academic papers, citations, and discovery", iconToken: "flask" },
  { id: "grp-email", name: "Email", description: "Inbox and communication portals", iconToken: "mail" },
  { id: "grp-publishing", name: "Publishing", description: "Journal and manuscript systems", iconToken: "files" },
  { id: "grp-workflow", name: "Workflow", description: "Projects and development stack", iconToken: "briefcase" },
  { id: "grp-personal", name: "Personal Growth", description: "Language and exam practice resources", iconToken: "graduation-cap" },
] as const;

const CARD_DEFINITIONS = [
  {
    title: "ScienceDirect",
    url: "https://www.sciencedirect.com",
    description: "Track new publications in your target journals.",
    groupId: "grp-research",
    priority: "high",
    tags: ["papers", "journal"],
    frequencyHours: 24,
  },
  {
    title: "Google Scholar",
    url: "https://scholar.google.com",
    description: "Monitor citation alerts and related works.",
    groupId: "grp-research",
    priority: "high",
    tags: ["alerts", "citations"],
    frequencyHours: 12,
  },
  {
    title: "Sci-Hub",
    url: "https://sci-hub.se",
    description: "Access references when institutional links fail.",
    groupId: "grp-research",
    priority: "medium",
    tags: ["reference", "papers"],
    frequencyHours: 48,
  },
  {
    title: "Scopus",
    url: "https://www.scopus.com",
    description: "Review indexing coverage and author metrics.",
    groupId: "grp-research",
    priority: "high",
    tags: ["indexing", "metrics"],
    frequencyHours: 24,
  },
  {
    title: "Outlook",
    url: "https://outlook.office.com",
    description: "Primary work inbox and calendar checks.",
    groupId: "grp-email",
    priority: "high",
    tags: ["inbox", "calendar"],
    frequencyHours: 8,
  },
  {
    title: "Gmail",
    url: "https://mail.google.com",
    description: "Personal inbox and notifications.",
    groupId: "grp-email",
    priority: "medium",
    tags: ["personal", "inbox"],
    frequencyHours: 12,
  },
  {
    title: "Editorial Manager",
    url: "https://www.editorialmanager.com",
    description: "Check manuscript status updates and reviewer actions.",
    groupId: "grp-publishing",
    priority: "high",
    tags: ["manuscript", "review"],
    frequencyHours: 24,
  },
  {
    title: "ScholarOne",
    url: "https://mc.manuscriptcentral.com",
    description: "Track submissions and pending tasks.",
    groupId: "grp-publishing",
    priority: "high",
    tags: ["submission", "portal"],
    frequencyHours: 24,
  },
  {
    title: "GitHub",
    url: "https://github.com",
    description: "Watch pull requests and issue activity.",
    groupId: "grp-workflow",
    priority: "high",
    tags: ["code", "issues"],
    frequencyHours: 8,
  },
  {
    title: "Vercel",
    url: "https://vercel.com",
    description: "Inspect deployments and runtime logs.",
    groupId: "grp-workflow",
    priority: "medium",
    tags: ["deploy", "ops"],
    frequencyHours: 24,
  },
  {
    title: "Cursor",
    url: "https://cursor.com",
    description: "Review AI coding tasks and workspace notes.",
    groupId: "grp-workflow",
    priority: "medium",
    tags: ["tooling", "ai"],
    frequencyHours: 24,
  },
  {
    title: "IELTS",
    url: "https://www.ielts.org",
    description: "Daily prep checkpoints and materials.",
    groupId: "grp-personal",
    priority: "medium",
    tags: ["exam", "english"],
    frequencyHours: 24,
  },
  {
    title: "Japanese",
    url: "https://www.nhk.or.jp/lesson/english/",
    description: "Vocabulary and grammar study routine.",
    groupId: "grp-personal",
    priority: "low",
    tags: ["language", "study"],
    frequencyHours: 24,
  },
] as const;

const COLOR_TOKENS = ["slate", "zinc", "stone", "neutral", "gray"];

export function createDemoSeed(): DemoSeed {
  const now = nowIso();

  const groups: Group[] = GROUP_NAMES.map((group, index) => ({
    id: group.id,
    name: group.name,
    description: group.description,
    colorToken: COLOR_TOKENS[index % COLOR_TOKENS.length],
    iconToken: group.iconToken,
    createdAt: now,
    updatedAt: now,
  }));

  const cards: Card[] = CARD_DEFINITIONS.map((card, index) => ({
    id: `card-${index + 1}`,
    title: card.title,
    url: card.url,
    description: card.description,
    groupId: card.groupId,
    colorToken: COLOR_TOKENS[index % COLOR_TOKENS.length],
    priority: card.priority,
    frequencyHours: card.frequencyHours,
    tags: [...card.tags],
    enabled: true,
    lastCheckedAt: index % 3 === 0 ? null : now,
    createdAt: now,
    updatedAt: now,
  }));

  const settings: AppSettings = {
    theme: "system",
    density: "compact",
    desktopColumns: 3,
  };

  return { groups, cards, settings };
}

export function createDemoSnapshot(): Snapshot {
  const seed = createDemoSeed();
  return {
    cards: seed.cards,
    groups: seed.groups,
    settings: seed.settings,
  };
}

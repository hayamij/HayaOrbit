"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  AlertTriangle,
  Briefcase,
  Check,
  ChevronDown,
  ChevronUp,
  CircleCheckBig,
  Clock,
  Clock3,
  Database,
  ExternalLink,
  FileStack,
  FlaskConical,
  FolderKanban,
  GraduationCap,
  Layers,
  Link as LinkIcon,
  Mail,
  Pencil,
  Plus,
  Save,
  X,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { useAppData } from "@/components/providers/app-data-provider";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { checkedTodayCount } from "@/lib/status";
import { deriveAndSortCards, filterCardsBySearch } from "@/lib/selectors";
import { cn } from "@/lib/utils";
import { COLOR_SWATCH_BG, COLOR_TOKENS, GROUP_BORDER_COLOR, GROUP_RING_COLOR } from "@/lib/group-colors";
import { CardWithDerivedStatus, Group } from "@/types/models";

type AddDraft = Record<string, { title: string; url: string }>;
type GroupDraft = Record<
  string,
  {
    name: string;
    description: string;
    colorToken: string;
    iconToken: string;
  }
>;
type RowDraft = Record<string, Record<string, { title: string; url: string; colorToken: string }>>;

const GROUP_ICON_OPTIONS = [
  { token: "folder-kanban", label: "Kanban", icon: FolderKanban },
  { token: "flask", label: "Research", icon: FlaskConical },
  { token: "mail", label: "Mail", icon: Mail },
  { token: "files", label: "Files", icon: FileStack },
  { token: "briefcase", label: "Work", icon: Briefcase },
  { token: "graduation-cap", label: "Study", icon: GraduationCap },
] as const;

function getGroupIcon(token?: string) {
  const match = GROUP_ICON_OPTIONS.find((item) => item.token === token) ?? GROUP_ICON_OPTIONS[0];
  return match.icon;
}

function getGroupIconToken(group: Group) {
  return group.iconToken ?? "folder-kanban";
}

export function HomeView() {
  const { cards, groups, loading, searchQuery, checkInCard, updateCard, createCard, updateGroup } = useAppData();

  const [expandedGroup, setExpandedGroup] = useState<Record<string, boolean>>({});
  const [editMode, setEditMode] = useState<Record<string, boolean>>({});
  const [groupDrafts, setGroupDrafts] = useState<GroupDraft>({});
  const [rowDrafts, setRowDrafts] = useState<RowDraft>({});
  const [addDraft, setAddDraft] = useState<AddDraft>({});
  const [showAddComposer, setShowAddComposer] = useState<Record<string, boolean>>({});
  const [showGroupColorPicker, setShowGroupColorPicker] = useState<Record<string, boolean>>({});
  const [showRowColorPicker, setShowRowColorPicker] = useState<Record<string, Record<string, boolean>>>({});

  const filteredCards = useMemo(
    () => filterCardsBySearch(cards, groups, searchQuery),
    [cards, groups, searchQuery]
  );
  const derivedCards = useMemo(() => deriveAndSortCards(filteredCards), [filteredCards]);

  const groupedCards = useMemo(() => {
    return groups
      .map((group) => {
        const childCards = derivedCards.filter((card) => card.groupId === group.id);
        const dueCount = childCards.filter((card) => card.status !== "checked").length;
        const overdueCount = childCards.filter((card) => card.status === "overdue").length;
        return { group, childCards, dueCount, overdueCount };
      })
      .filter((entry) => (searchQuery.trim() ? entry.childCards.length > 0 : true));
  }, [derivedCards, groups, searchQuery]);

  const dueSoonCount = derivedCards.filter((card) => card.status !== "checked").length;
  const shortcuts = [...derivedCards].filter((card) => card.enabled).slice(0, 8);

  const stats = {
    totalEnabled: cards.filter((card) => card.enabled).length,
    checkedToday: checkedTodayCount(cards),
    overdue: derivedCards.filter((card) => card.status === "overdue").length,
    groups: groups.length,
  };

  function ensureDraft(group: Group, childCards: CardWithDerivedStatus[]) {
    setGroupDrafts((prev) => ({
      ...prev,
      [group.id]: prev[group.id] ?? {
        name: group.name,
        description: group.description ?? "",
        colorToken: group.colorToken,
        iconToken: getGroupIconToken(group),
      },
    }));
    setRowDrafts((prev) => ({
      ...prev,
      [group.id]:
        prev[group.id] ??
        Object.fromEntries(
          childCards.map((card) => [
            card.id,
            { title: card.title, url: card.url, colorToken: card.colorToken ?? "zinc" },
          ])
        ),
    }));
  }

  async function saveGroupEdits(groupId: string, childCards: CardWithDerivedStatus[]) {
    const groupDraft = groupDrafts[groupId];
    if (!groupDraft) {
      return;
    }

    await updateGroup(groupId, {
      name: groupDraft.name.trim() || "Untitled",
      description: groupDraft.description.trim() || null,
      colorToken: groupDraft.colorToken,
      iconToken: groupDraft.iconToken,
    });

    const rows = rowDrafts[groupId] ?? {};
    await Promise.all(
      childCards.map(async (card) => {
        const row = rows[card.id];
        if (!row) {
          return;
        }
        await updateCard(card.id, {
          title: row.title.trim() || card.title,
          url: row.url.trim() || card.url,
          colorToken: row.colorToken,
        });
      })
    );

    setEditMode((prev) => ({ ...prev, [groupId]: false }));
    setShowGroupColorPicker((prev) => ({ ...prev, [groupId]: false }));
    setShowRowColorPicker((prev) => ({ ...prev, [groupId]: {} }));
  }

  if (loading) {
    return <p className="text-sm text-zinc-500">Loading dashboard...</p>;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile label="Enabled Cards" value={stats.totalEnabled} icon={<Layers className="size-4" />} />
        <StatTile label="Checked Today" value={stats.checkedToday} icon={<Clock className="size-4" />} />
        <StatTile label="Overdue" value={stats.overdue} icon={<AlertTriangle className="size-4" />} />
        <StatTile label="Groups" value={stats.groups} icon={<LinkIcon className="size-4" />} />
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Interest Groups</h2>
          <Badge>{dueSoonCount} sources need check</Badge>
        </div>
        {groupedCards.length ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {groupedCards.map(({ group, childCards, dueCount, overdueCount }, index) => {
              const isExpanded = expandedGroup[group.id] ?? false;
              const isEditing = editMode[group.id] ?? false;
              const draft = groupDrafts[group.id];
              const rowDraftMap = rowDrafts[group.id] ?? {};
              const borderToken = draft?.colorToken ?? group.colorToken;
              const borderColor = GROUP_BORDER_COLOR[borderToken] ?? "border-zinc-500/70";
              const ringColor = GROUP_RING_COLOR[borderToken] ?? "ring-zinc-500/30";
              const GroupIcon = getGroupIcon(draft?.iconToken ?? getGroupIconToken(group));

              return (
                <motion.section
                  key={group.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                  onClick={() => setExpandedGroup((prev) => ({ ...prev, [group.id]: !(prev[group.id] ?? false) }))}
                  className={cn(
                    "relative min-h-[210px] cursor-pointer rounded-xl border bg-white p-3 shadow-sm dark:bg-zinc-950",
                    borderColor,
                    ringColor,
                    "ring-1",
                    isExpanded ? "z-30" : "z-0"
                  )}
                >
                  <div className="flex h-full flex-col justify-between">
                    <div className="min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <GroupIcon className="size-4 shrink-0 text-zinc-700 dark:text-zinc-300" />
                          <h3 className="truncate text-[27px] font-semibold text-zinc-900 dark:text-zinc-100">
                            {draft?.name ?? group.name}
                          </h3>
                          {childCards.length > 0 ? (
                            <span className="inline-flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-300">
                              <Database className="size-3.5" />
                              {childCards.length}
                            </span>
                          ) : null}
                          {dueCount > 0 ? (
                            <span className="inline-flex items-center gap-1 text-xs text-amber-600 dark:text-amber-300">
                              <Clock3 className="size-3.5" />
                              {dueCount}
                            </span>
                          ) : null}
                          {overdueCount > 0 ? (
                            <span className="inline-flex items-center gap-1 text-xs text-red-600 dark:text-red-300">
                              <AlertTriangle className="size-3.5" />
                              {overdueCount}
                            </span>
                          ) : null}
                        </div>
                        {isExpanded ? <ChevronUp className="size-4 text-zinc-500" /> : <ChevronDown className="size-4 text-zinc-500" />}
                      </div>
                      <p className="mt-2 line-clamp-4 text-sm text-zinc-600 dark:text-zinc-400">
                        {draft?.description || group.description || "No description"}
                      </p>
                    </div>

                    <div className="mt-3 space-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                      {(childCards.length > 4 ? childCards.slice(0, 3) : childCards.slice(0, 4)).map((card) => (
                        <p key={card.id} className="truncate">
                          {card.title}
                        </p>
                      ))}
                      {childCards.length > 4 ? <p className="truncate">...</p> : null}
                    </div>
                  </div>

                  {isExpanded ? (
                    <div
                      onClick={(event) => event.stopPropagation()}
                      className={cn(
                        "absolute left-0 right-0 top-[calc(100%-1px)] z-40 cursor-default rounded-b-xl border border-t-0 bg-white p-3 pt-2 shadow-2xl dark:bg-zinc-950",
                        borderColor
                      )}
                    >
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <Button
                          size="sm"
                          variant={isEditing ? "default" : "outline"}
                          onClick={() => {
                            ensureDraft(group, childCards);
                            setEditMode((prev) => ({ ...prev, [group.id]: !isEditing }));
                          }}
                        >
                          <Pencil className="mr-1 size-3.5" />
                          {isEditing ? "Done" : "Edit"}
                        </Button>
                        {isEditing ? (
                          <Button size="sm" onClick={() => saveGroupEdits(group.id, childCards)}>
                            <Save className="mr-1 size-3.5" />
                            Save
                          </Button>
                        ) : null}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setShowAddComposer((prev) => ({ ...prev, [group.id]: !(prev[group.id] ?? false) }))
                          }
                        >
                          <Plus className="mr-1 size-3.5" />
                          Add
                        </Button>
                      </div>

                      {isEditing ? (
                        <div className="mb-2 space-y-1.5">
                          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_140px] gap-1.5">
                            <Input
                              value={draft?.name ?? group.name}
                              onChange={(event) =>
                                setGroupDrafts((prev) => ({
                                  ...prev,
                                  [group.id]: {
                                    ...(prev[group.id] ?? {
                                      name: group.name,
                                      description: group.description ?? "",
                                      colorToken: group.colorToken,
                                      iconToken: getGroupIconToken(group),
                                    }),
                                    name: event.target.value,
                                  },
                                }))
                              }
                              className="h-7"
                              placeholder="Group title"
                            />
                            <Input
                              value={draft?.description ?? group.description ?? ""}
                              onChange={(event) =>
                                setGroupDrafts((prev) => ({
                                  ...prev,
                                  [group.id]: {
                                    ...(prev[group.id] ?? {
                                      name: group.name,
                                      description: group.description ?? "",
                                      colorToken: group.colorToken,
                                      iconToken: getGroupIconToken(group),
                                    }),
                                    description: event.target.value,
                                  },
                                }))
                              }
                              className="h-7"
                              placeholder="Description"
                            />
                            <Select
                              value={draft?.iconToken ?? getGroupIconToken(group)}
                              onChange={(event) =>
                                setGroupDrafts((prev) => ({
                                  ...prev,
                                  [group.id]: {
                                    ...(prev[group.id] ?? {
                                      name: group.name,
                                      description: group.description ?? "",
                                      colorToken: group.colorToken,
                                      iconToken: getGroupIconToken(group),
                                    }),
                                    iconToken: event.target.value,
                                  },
                                }))
                              }
                              className="h-7"
                            >
                              {GROUP_ICON_OPTIONS.map((item) => (
                                <option key={item.token} value={item.token}>
                                  {item.label}
                                </option>
                              ))}
                            </Select>
                          </div>

                          <div>
                            <button
                              className="inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                              onClick={() =>
                                setShowGroupColorPicker((prev) => ({ ...prev, [group.id]: !(prev[group.id] ?? false) }))
                              }
                            >
                              <span>Group color</span>
                              <span
                                className={cn(
                                  "inline-flex size-4 rounded-full border border-zinc-300",
                                  COLOR_SWATCH_BG[draft?.colorToken ?? group.colorToken] ?? "bg-zinc-500"
                                )}
                              />
                            </button>
                            {showGroupColorPicker[group.id] ? (
                              <ColorDots
                                value={draft?.colorToken ?? group.colorToken}
                                onChange={(token) =>
                                  setGroupDrafts((prev) => ({
                                    ...prev,
                                    [group.id]: {
                                      ...(prev[group.id] ?? {
                                        name: group.name,
                                        description: group.description ?? "",
                                        colorToken: group.colorToken,
                                        iconToken: getGroupIconToken(group),
                                      }),
                                      colorToken: token,
                                    },
                                  }))
                                }
                              />
                            ) : null}
                          </div>
                        </div>
                      ) : null}

                      <div className="space-y-1.5">
                        {childCards.length ? (
                          childCards.map((card) => {
                            const row = rowDraftMap[card.id] ?? {
                              title: card.title,
                              url: card.url,
                              colorToken: card.colorToken ?? "zinc",
                            };
                            const rowBorder = GROUP_BORDER_COLOR[row.colorToken] ?? "border-zinc-300";
                            const rowPickerOpened = showRowColorPicker[group.id]?.[card.id] ?? false;

                            return (
                              <div key={card.id} className="py-1">
                                <div className={cn("flex items-center gap-2 text-sm", rowBorder, isEditing ? "border-l-2 pl-2" : "")}>
                                  <div className="min-w-0 flex-1">
                                    {isEditing ? (
                                      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-1.5">
                                        <Input
                                          value={row.title}
                                          onChange={(event) =>
                                            setRowDrafts((prev) => ({
                                              ...prev,
                                              [group.id]: {
                                                ...(prev[group.id] ?? {}),
                                                [card.id]: { ...row, title: event.target.value },
                                              },
                                            }))
                                          }
                                          className="h-7"
                                        />
                                        <Input
                                          value={row.url}
                                          onChange={(event) =>
                                            setRowDrafts((prev) => ({
                                              ...prev,
                                              [group.id]: {
                                                ...(prev[group.id] ?? {}),
                                                [card.id]: { ...row, url: event.target.value },
                                              },
                                            }))
                                          }
                                          className="h-7"
                                        />
                                        <button
                                          className="inline-flex size-7 items-center justify-center rounded-md border border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                                          onClick={() =>
                                            setShowRowColorPicker((prev) => ({
                                              ...prev,
                                              [group.id]: {
                                                ...(prev[group.id] ?? {}),
                                                [card.id]: !(prev[group.id]?.[card.id] ?? false),
                                              },
                                            }))
                                          }
                                          title="Row color"
                                        >
                                          <span
                                            className={cn(
                                              "size-4 rounded-full border border-zinc-300",
                                              COLOR_SWATCH_BG[row.colorToken] ?? "bg-zinc-500"
                                            )}
                                          />
                                        </button>
                                      </div>
                                    ) : (
                                      <div className="flex items-center gap-2 overflow-hidden">
                                        <a
                                          href={card.url}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="inline-flex min-w-0 items-center gap-1 font-medium text-zinc-900 hover:underline dark:text-zinc-100"
                                        >
                                          <span className="truncate">{card.title}</span>
                                          <ExternalLink className="size-3.5 shrink-0" />
                                        </a>
                                        <span className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
                                          {card.status} • {card.frequencyHours}h
                                        </span>
                                      </div>
                                    )}
                                  </div>

                                  {!isEditing ? (
                                    <Button size="sm" variant="ghost" onClick={() => checkInCard(card.id)} className="h-7">
                                      <CircleCheckBig className="size-3.5" />
                                    </Button>
                                  ) : null}
                                </div>

                                {isEditing && rowPickerOpened ? (
                                  <div className="mt-1.5">
                                    <ColorDots
                                      value={row.colorToken}
                                      onChange={(token) =>
                                        setRowDrafts((prev) => ({
                                          ...prev,
                                          [group.id]: {
                                            ...(prev[group.id] ?? {}),
                                            [card.id]: { ...row, colorToken: token },
                                          },
                                        }))
                                      }
                                    />
                                  </div>
                                ) : null}
                              </div>
                            );
                          })
                        ) : (
                          <EmptyState title="No sources yet" description="Add source links to this interest group." />
                        )}
                      </div>

                      {showAddComposer[group.id] ? (
                        <div className="mt-2 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2 rounded-lg border border-dashed border-zinc-300 p-2 dark:border-zinc-700">
                          <Input
                            value={addDraft[group.id]?.title ?? ""}
                            onChange={(event) =>
                              setAddDraft((prev) => ({
                                ...prev,
                                [group.id]: { ...(prev[group.id] ?? { title: "", url: "" }), title: event.target.value },
                              }))
                            }
                            placeholder="New source name"
                            className="h-8"
                          />
                          <Input
                            value={addDraft[group.id]?.url ?? ""}
                            onChange={(event) =>
                              setAddDraft((prev) => ({
                                ...prev,
                                [group.id]: { ...(prev[group.id] ?? { title: "", url: "" }), url: event.target.value },
                              }))
                            }
                            placeholder="https://..."
                            className="h-8"
                          />
                          <div className="flex items-center gap-1">
                            <Button
                              size="sm"
                              onClick={async () => {
                                const draftAdd = addDraft[group.id];
                                if (!draftAdd?.title.trim() || !draftAdd.url.trim()) {
                                  return;
                                }
                                await createCard({
                                  title: draftAdd.title.trim(),
                                  url: draftAdd.url.trim(),
                                  description: `Track updates from ${draftAdd.title.trim()}.`,
                                  groupId: group.id,
                                  colorToken: groupDrafts[group.id]?.colorToken ?? group.colorToken,
                                  priority: "medium",
                                  frequencyHours: 24,
                                  tags: [],
                                  enabled: true,
                                  lastCheckedAt: null,
                                });
                                setAddDraft((prev) => ({ ...prev, [group.id]: { title: "", url: "" } }));
                                setShowAddComposer((prev) => ({ ...prev, [group.id]: false }));
                              }}
                              className="h-8"
                            >
                              <Plus className="mr-1 size-3.5" />
                              Add
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8"
                              onClick={() => setShowAddComposer((prev) => ({ ...prev, [group.id]: false }))}
                            >
                              <X className="size-3.5" />
                            </Button>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </motion.section>
              );
            })}
          </div>
        ) : (
          <EmptyState title="No groups matched" description="Try a different search query or create a new interest group." />
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Quick Shortcuts</h2>
          <Link
            href="/manage"
            className="rounded-md px-3 py-1.5 text-sm text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            Manage cards
          </Link>
        </div>
        {shortcuts.length ? (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {shortcuts.map((card) => (
              <a
                key={card.id}
                href={card.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-700 transition-colors hover:border-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:border-zinc-600"
              >
                {card.title}
              </a>
            ))}
          </div>
        ) : (
          <EmptyState title="No shortcuts yet" description="Add cards to build your shortcuts panel." />
        )}
      </section>
    </motion.div>
  );
}

function ColorDots({
  value,
  onChange,
}: {
  value: string;
  onChange: (token: string) => void;
}) {
  return (
    <div className="mt-1 flex flex-wrap gap-1.5">
      {COLOR_TOKENS.map((token) => (
        <button
          key={token}
          onClick={() => onChange(token)}
          className={cn(
            "inline-flex size-6 items-center justify-center rounded-full border border-zinc-300 shadow-sm transition-transform hover:scale-105 dark:border-zinc-700",
            COLOR_SWATCH_BG[token]
          )}
          title={token}
        >
          {value === token ? <Check className="size-3 text-white" /> : null}
        </button>
      ))}
    </div>
  );
}

function StatTile({ label, value, icon }: { label: string; value: number; icon: ReactNode }) {
  return (
    <article className="rounded-xl border border-zinc-300 bg-white p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">{icon}</div>
      <p className="mt-2 text-xl font-semibold text-zinc-900 dark:text-zinc-100">{value}</p>
      <p className="text-xs text-zinc-500 dark:text-zinc-400">{label}</p>
    </article>
  );
}

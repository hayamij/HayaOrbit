"use client";

import { motion } from "framer-motion";
import { Pencil, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useAppData } from "@/components/providers/app-data-provider";
import { CardEditorDialog } from "@/components/manage/card-editor-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, Priority } from "@/types/models";

export function ManageView() {
  const { cards, groups, searchQuery, createGroup, deleteGroup, updateCard, deleteCard } = useAppData();
  const [groupForm, setGroupForm] = useState({ name: "", description: "" });
  const [groupColor, setGroupColor] = useState("slate");
  const [filterGroupId, setFilterGroupId] = useState("all");
  const [filterPriority, setFilterPriority] = useState<"all" | Priority>("all");
  const [filterEnabled, setFilterEnabled] = useState<"all" | "enabled" | "disabled">("all");
  const [editingCard, setEditingCard] = useState<Card | null>(null);

  const groupMap = useMemo(() => new Map(groups.map((group) => [group.id, group])), [groups]);

  const filteredCards = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return cards.filter((card) => {
      const matchesSearch =
        !query ||
        [card.title, card.description, card.url, card.tags.join(" "), groupMap.get(card.groupId)?.name ?? ""]
          .join(" ")
          .toLowerCase()
          .includes(query);
      const matchesGroup = filterGroupId === "all" || card.groupId === filterGroupId;
      const matchesPriority = filterPriority === "all" || card.priority === filterPriority;
      const matchesEnabled =
        filterEnabled === "all" ||
        (filterEnabled === "enabled" ? card.enabled : !card.enabled);
      return matchesSearch && matchesGroup && matchesPriority && matchesEnabled;
    });
  }, [cards, filterEnabled, filterGroupId, filterPriority, groupMap, searchQuery]);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-zinc-300 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Add Interest Group</h2>
          <div className="mt-3 grid gap-2">
            <Input
              placeholder="Group name"
              value={groupForm.name}
              onChange={(event) => setGroupForm((prev) => ({ ...prev, name: event.target.value }))}
            />
            <Textarea
              placeholder="Optional description"
              value={groupForm.description}
              onChange={(event) => setGroupForm((prev) => ({ ...prev, description: event.target.value }))}
            />
            <Select value={groupColor} onChange={(event) => setGroupColor(event.target.value)}>
              <option value="slate">slate</option>
              <option value="zinc">zinc</option>
              <option value="stone">stone</option>
              <option value="neutral">neutral</option>
              <option value="gray">gray</option>
            </Select>
            <Button
              onClick={async () => {
                if (!groupForm.name.trim()) {
                  return;
                }
                await createGroup({
                  name: groupForm.name.trim(),
                  description: groupForm.description.trim() || null,
                  colorToken: groupColor,
                });
                setGroupForm({ name: "", description: "" });
              }}
            >
              Add Group
            </Button>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-300 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Groups</h2>
          <div className="mt-3 space-y-2">
            {groups.length ? (
              groups.map((group) => (
                <div
                  key={group.id}
                  className="flex items-center justify-between rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700"
                >
                  <div>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{group.name}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{group.description || "No description"}</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => deleteGroup(group.id)}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))
            ) : (
              <EmptyState title="No groups yet" description="Create your first group to classify cards." />
            )}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-zinc-300 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Cards</h2>
          <Badge>{filteredCards.length} results</Badge>
        </div>
        <div className="mb-3 grid gap-2 md:grid-cols-4">
          <Select value={filterGroupId} onChange={(event) => setFilterGroupId(event.target.value)}>
            <option value="all">All groups</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </Select>
          <Select value={filterPriority} onChange={(event) => setFilterPriority(event.target.value as "all" | Priority)}>
            <option value="all">All priority</option>
            <option value="high">high</option>
            <option value="medium">medium</option>
            <option value="low">low</option>
          </Select>
          <Select
            value={filterEnabled}
            onChange={(event) => setFilterEnabled(event.target.value as "all" | "enabled" | "disabled")}
          >
            <option value="all">All enabled states</option>
            <option value="enabled">Enabled only</option>
            <option value="disabled">Disabled only</option>
          </Select>
        </div>

        {filteredCards.length ? (
          <div className="space-y-2">
            {filteredCards.map((card) => (
              <div
                key={card.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">{card.title}</p>
                  <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                    {groupMap.get(card.groupId)?.name ?? "Unknown group"} • {card.priority} • every {card.frequencyHours}
                    h
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={() => setEditingCard(card)}>
                    <Pencil className="size-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => deleteCard(card.id)}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No matching cards"
            description="Adjust filters or search to find the cards you need."
          />
        )}
      </section>

      <CardEditorDialog
        key={editingCard?.id ?? "none"}
        open={Boolean(editingCard)}
        onClose={() => setEditingCard(null)}
        card={editingCard}
        groups={groups}
        onSave={async (payload) => {
          if (!editingCard) {
            return;
          }
          await updateCard(editingCard.id, payload);
        }}
      />
    </motion.div>
  );
}

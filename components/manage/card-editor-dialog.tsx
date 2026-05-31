"use client";

import { useMemo, useState } from "react";
import { Card, Group, Priority } from "@/types/models";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface CardEditorDialogProps {
  open: boolean;
  onClose: () => void;
  groups: Group[];
  card: Card | null;
  onSave: (payload: {
    title: string;
    url: string;
    description: string;
    groupId: string;
    priority: Priority;
    frequencyHours: number;
    tags: string[];
    enabled: boolean;
    lastCheckedAt: string | null;
  }) => Promise<void>;
}

export function CardEditorDialog({ open, onClose, groups, card, onSave }: CardEditorDialogProps) {
  const initialForm = useMemo(
    () => ({
      title: card?.title ?? "",
      url: card?.url ?? "",
      description: card?.description ?? "",
      groupId: card?.groupId ?? "",
      priority: card?.priority ?? ("medium" as Priority),
      frequencyHours: String(card?.frequencyHours ?? 24),
      tags: card?.tags.join(", ") ?? "",
      enabled: card?.enabled ?? true,
      lastCheckedAt: card?.lastCheckedAt ?? "",
    }),
    [card]
  );
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(initialForm);

  const canSubmit = useMemo(
    () => form.title.trim() && form.url.trim() && form.description.trim() && form.groupId,
    [form.description, form.groupId, form.title, form.url]
  );

  const submit = async () => {
    if (!canSubmit || submitting) {
      return;
    }
    setSubmitting(true);
    try {
      await onSave({
        title: form.title.trim(),
        url: form.url.trim(),
        description: form.description.trim(),
        groupId: form.groupId,
        priority: form.priority,
        frequencyHours: Number(form.frequencyHours) || 24,
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        enabled: form.enabled,
        lastCheckedAt: form.lastCheckedAt || null,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Edit card"
      description="Update card details and checking preferences."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={!canSubmit || submitting}>
            {submitting ? "Saving..." : "Save changes"}
          </Button>
        </>
      }
    >
      <div className="grid gap-3">
        <Input
          value={form.title}
          onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
          placeholder="Title"
        />
        <Input
          value={form.url}
          onChange={(event) => setForm((prev) => ({ ...prev, url: event.target.value }))}
          placeholder="URL"
        />
        <Textarea
          value={form.description}
          onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
          placeholder="Description"
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            value={form.groupId}
            onChange={(event) => setForm((prev) => ({ ...prev, groupId: event.target.value }))}
          >
            <option value="">Select group</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </Select>
          <Select
            value={form.priority}
            onChange={(event) => setForm((prev) => ({ ...prev, priority: event.target.value as Priority }))}
          >
            <option value="low">low</option>
            <option value="medium">medium</option>
            <option value="high">high</option>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            type="number"
            min={1}
            value={form.frequencyHours}
            onChange={(event) => setForm((prev) => ({ ...prev, frequencyHours: event.target.value }))}
            placeholder="Frequency hours"
          />
          <Input
            value={form.tags}
            onChange={(event) => setForm((prev) => ({ ...prev, tags: event.target.value }))}
            placeholder="tag1, tag2"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={form.enabled}
              onChange={(event) => setForm((prev) => ({ ...prev, enabled: event.target.checked }))}
            />
            Enabled
          </label>
          <Input
            value={form.lastCheckedAt}
            onChange={(event) => setForm((prev) => ({ ...prev, lastCheckedAt: event.target.value }))}
            placeholder="Last checked ISO (optional)"
          />
        </div>
      </div>
    </Dialog>
  );
}

"use client";

import { useMemo, useState } from "react";
import { useAppData } from "@/components/providers/app-data-provider";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const PRIORITIES = ["low", "medium", "high"] as const;

export function AddCardDialog() {
  const { groups, createCard } = useAppData();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    url: "",
    description: "",
    groupId: "",
    priority: "medium",
    frequencyHours: "24",
    tags: "",
    enabled: true,
  });

  const canSubmit = useMemo(
    () => form.title.trim() && form.url.trim() && form.description.trim() && form.groupId.trim(),
    [form.description, form.groupId, form.title, form.url]
  );

  const reset = () => {
    setForm({
      title: "",
      url: "",
      description: "",
      groupId: groups[0]?.id ?? "",
      priority: "medium",
      frequencyHours: "24",
      tags: "",
      enabled: true,
    });
  };

  const onOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      reset();
    }
  };

  const onSubmit = async () => {
    if (!canSubmit || submitting) {
      return;
    }
    try {
      setSubmitting(true);
      await createCard({
        title: form.title.trim(),
        url: form.url.trim(),
        description: form.description.trim(),
        groupId: form.groupId,
        priority: form.priority as "low" | "medium" | "high",
        frequencyHours: Number(form.frequencyHours) || 24,
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        enabled: form.enabled,
        lastCheckedAt: null,
      });
      setOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Button size="sm" onClick={() => onOpenChange(true)}>
        Add Card
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Add Interest Card"
        description="Create a new source for your command center."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={onSubmit} disabled={!canSubmit || submitting}>
              {submitting ? "Saving..." : "Save Card"}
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
            placeholder="https://example.com"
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
              onChange={(event) => setForm((prev) => ({ ...prev, priority: event.target.value }))}
            >
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              type="number"
              min={1}
              value={form.frequencyHours}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, frequencyHours: event.target.value || "24" }))
              }
              placeholder="Frequency hours"
            />
            <Input
              value={form.tags}
              onChange={(event) => setForm((prev) => ({ ...prev, tags: event.target.value }))}
              placeholder="tags, comma, separated"
            />
          </div>
        </div>
      </Dialog>
    </>
  );
}

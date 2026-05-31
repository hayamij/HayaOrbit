import { z } from "zod";

const prioritySchema = z.enum(["low", "medium", "high"]);

export const cardCreateSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  url: z.url("A valid URL is required"),
  description: z.string().trim().min(1, "Description is required"),
  groupId: z.string().trim().min(1, "Group is required"),
  colorToken: z.string().trim().min(1).default("zinc"),
  priority: prioritySchema,
  frequencyHours: z.coerce.number().int().min(1).max(24 * 30).default(24),
  tags: z.array(z.string().trim().min(1)).default([]),
  enabled: z.boolean().default(true),
  lastCheckedAt: z.iso.datetime().nullable().optional(),
});

export const cardUpdateSchema = cardCreateSchema.partial().extend({
  id: z.string().trim().min(1),
});

export const groupCreateSchema = z.object({
  name: z.string().trim().min(1, "Group name is required"),
  description: z.string().trim().nullable().optional(),
  colorToken: z.string().trim().min(1).default("slate"),
  iconToken: z.string().trim().min(1).default("folder-kanban"),
});

export const groupUpdateSchema = groupCreateSchema.partial().extend({
  id: z.string().trim().min(1),
});

export const settingsSchema = z.object({
  theme: z.enum(["light", "dark", "system"]),
  density: z.enum(["compact", "cozy"]),
  desktopColumns: z.union([z.literal(2), z.literal(3), z.literal(4)]),
});

export const checkinSchema = z.object({
  cardId: z.string().trim().min(1),
});

export const bulkCheckinSchema = z.object({
  cardIds: z.array(z.string().trim().min(1)).min(1),
});

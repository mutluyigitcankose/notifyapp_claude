import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().min(1, "Proje adı gerekli").max(100),
  description: z.string().max(500).optional(),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Geçerli bir renk kodu girin")
    .optional(),
  icon: z.string().max(50).optional(),
  deadline: z.string().optional(),
});

export const updateProjectSchema = createProjectSchema.partial().extend({
  status: z.enum(["active", "paused", "completed", "archived"]).optional(),
  progress: z.number().min(0).max(100).optional(),
});

export const createTaskSchema = z.object({
  projectId: z.number().int().positive().optional().nullable(),
  title: z.string().min(1, "Görev başlığı gerekli").max(200),
  description: z.string().max(1000).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  dueDate: z.string().optional(),
  order: z.number().int().optional(),
});

export const updateTaskSchema = createTaskSchema.partial().extend({
  status: z.enum(["todo", "in_progress", "done", "cancelled"]).optional(),
});

export const createHabitSchema = z.object({
  name: z.string().min(1, "Alışkanlık adı gerekli").max(100),
  description: z.string().max(300).optional(),
  icon: z.string().max(50).optional(),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .optional(),
  frequency: z.enum(["daily", "weekly", "monthly"]).optional(),
  targetCount: z.number().int().min(1).max(100).optional(),
});

export const logHabitSchema = z.object({
  habitId: z.number().int().positive(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  count: z.number().int().min(1).max(100).optional(),
  note: z.string().max(200).optional(),
});

export const createNoteSchema = z.object({
  title: z.string().min(1, "Başlık gerekli").max(200),
  content: z.string().max(10000).optional(),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .optional(),
  tags: z.array(z.string().max(30)).max(10).optional(),
  isPinned: z.boolean().optional(),
});

export const updateNoteSchema = createNoteSchema.partial();

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export function sanitizeHtml(input: string): string {
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .trim();
}

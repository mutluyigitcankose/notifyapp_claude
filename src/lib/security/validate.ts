import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().min(1, "Proje adı gerekli").max(100),
  description: z.string().max(500).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Geçerli bir renk kodu girin").optional(),
  icon: z.string().max(50).optional(),
  deadline: z.string().optional(),
  startDate: z.string().optional(),
});

export const updateProjectSchema = createProjectSchema.partial().extend({
  status: z.enum(["active", "paused", "completed", "archived"]).optional(),
  progress: z.number().min(0).max(100).optional(),
});

export const createMilestoneSchema = z.object({
  title: z.string().min(1, "Milestone adı gerekli").max(100),
  description: z.string().max(300).optional(),
  dueDate: z.string().optional(),
});

const labelSchema = z.object({
  id: z.number().int(),
  name: z.string().max(50),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});

const subtaskSchema = z.object({
  id: z.number().int().optional(),
  title: z.string().min(1).max(200),
  completed: z.boolean().optional(),
  order: z.number().int().optional(),
});

export const createTaskSchema = z.object({
  projectId: z.number().int().positive().optional().nullable(),
  title: z.string().min(1, "Görev başlığı gerekli").max(200),
  description: z.string().max(2000).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  status: z.enum(["todo", "in_progress", "review", "done", "cancelled"]).optional(),
  dueDate: z.string().optional(),
  startDate: z.string().optional(),
  order: z.number().int().optional(),
  labels: z.array(labelSchema).optional(),
  subtasks: z.array(subtaskSchema).optional(),
  timeEstimate: z.number().int().min(0).max(99999).optional().nullable(),
  timeSpent: z.number().int().min(0).max(99999).optional().nullable(),
  assignee: z.string().max(100).optional().nullable(),
});

export const updateTaskSchema = createTaskSchema.partial();

export const moveTaskSchema = z.object({
  status: z.enum(["todo", "in_progress", "review", "done", "cancelled"]),
  order: z.number().int().min(0),
});

export const addCommentSchema = z.object({
  text: z.string().min(1, "Yorum boş olamaz").max(1000),
  author: z.string().max(100).optional(),
});

export const addSubtaskSchema = z.object({
  title: z.string().min(1, "Alt görev başlığı gerekli").max(200),
});

export const logTimeSchema = z.object({
  minutes: z.number().int().min(1).max(1440),
});

export const setReminderSchema = z.object({
  time: z.string().min(1, "Hatırlatma zamanı gerekli"),
  message: z.string().max(200).optional(),
});

export const createHabitSchema = z.object({
  name: z.string().min(1, "Alışkanlık adı gerekli").max(100),
  description: z.string().max(300).optional(),
  icon: z.string().max(50).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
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
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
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

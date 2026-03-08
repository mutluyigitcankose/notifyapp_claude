import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  date,
  jsonb,
  real,
  uniqueIndex,
  index,
  pgEnum,
} from "drizzle-orm/pg-core";

// ── Enums ──────────────────────────────────────────────────────────────
export const projectStatusEnum = pgEnum("project_status", [
  "active",
  "paused",
  "completed",
  "archived",
]);

export const taskPriorityEnum = pgEnum("task_priority", [
  "low",
  "medium",
  "high",
  "urgent",
]);

export const taskStatusEnum = pgEnum("task_status", [
  "todo",
  "in_progress",
  "done",
  "cancelled",
]);

export const habitFrequencyEnum = pgEnum("habit_frequency", [
  "daily",
  "weekly",
  "monthly",
]);

// ── Reusable Timestamps ────────────────────────────────────────────────
const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

// ── Table 1: Projects ──────────────────────────────────────────────────
export const projects = pgTable("projects", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  description: text("description"),
  status: projectStatusEnum("status").notNull().default("active"),
  color: text("color").notNull().default("#3B82F6"),
  icon: text("icon").notNull().default("folder"),
  progress: integer("progress").notNull().default(0), // 0-100
  deadline: date("deadline"),
  ...timestamps,
});

// ── Table 2: Tasks ─────────────────────────────────────────────────────
export const tasks = pgTable(
  "tasks",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    projectId: integer("project_id").references(() => projects.id, {
      onDelete: "cascade",
    }),
    title: text("title").notNull(),
    description: text("description"),
    priority: taskPriorityEnum("priority").notNull().default("medium"),
    status: taskStatusEnum("status").notNull().default("todo"),
    dueDate: date("due_date"),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    order: integer("order").notNull().default(0),
    ...timestamps,
  },
  (table) => [
    index("tasks_project_idx").on(table.projectId),
    index("tasks_status_idx").on(table.status),
    index("tasks_due_date_idx").on(table.dueDate),
  ]
);

// ── Table 3: Habits ────────────────────────────────────────────────────
export const habits = pgTable("habits", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  description: text("description"),
  icon: text("icon").notNull().default("target"),
  color: text("color").notNull().default("#10B981"),
  frequency: habitFrequencyEnum("frequency").notNull().default("daily"),
  targetCount: integer("target_count").notNull().default(1),
  isActive: boolean("is_active").notNull().default(true),
  ...timestamps,
});

// ── Table 4: Habit Logs ────────────────────────────────────────────────
export const habitLogs = pgTable(
  "habit_logs",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    habitId: integer("habit_id")
      .notNull()
      .references(() => habits.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    count: integer("count").notNull().default(1),
    note: text("note"),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("habit_logs_unique_idx").on(table.habitId, table.date),
    index("habit_logs_date_idx").on(table.date),
  ]
);

// ── Table 5: Notes / Journal ───────────────────────────────────────────
export const notes = pgTable(
  "notes",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    title: text("title").notNull(),
    content: text("content").notNull().default(""),
    isPinned: boolean("is_pinned").notNull().default(false),
    color: text("color").notNull().default("#FFFFFF"),
    tags: text("tags")
      .array()
      .notNull()
      .default([]),
    ...timestamps,
  },
  (table) => [index("notes_pinned_idx").on(table.isPinned)]
);

// ── Table 6: Finance Watchlist ─────────────────────────────────────────
export const financeWatchlist = pgTable(
  "finance_watchlist",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    symbol: text("symbol").notNull(),
    name: text("name").notNull(),
    type: text("type").notNull().default("crypto"), // crypto | stock | forex
    order: integer("order").notNull().default(0),
    ...timestamps,
  },
  (table) => [uniqueIndex("finance_watchlist_symbol_idx").on(table.symbol)]
);

// ── Table 7: Daily Summaries (cached external data) ────────────────────
export const dailySummaries = pgTable(
  "daily_summaries",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    date: date("date").notNull(),
    type: text("type").notNull(), // news | weather | finance | quote
    data: jsonb("data").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("daily_summaries_date_type_idx").on(table.date, table.type),
    index("daily_summaries_expires_idx").on(table.expiresAt),
  ]
);

// ── Table 8: User Settings ─────────────────────────────────────────────
export const userSettings = pgTable("user_settings", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  key: text("key").notNull().unique(),
  value: jsonb("value").notNull(),
  ...timestamps,
});

// ── Table 9: Pomodoro Sessions ─────────────────────────────────────────
export const pomodoroSessions = pgTable(
  "pomodoro_sessions",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    taskId: integer("task_id").references(() => tasks.id, {
      onDelete: "set null",
    }),
    duration: integer("duration").notNull().default(25), // minutes
    type: text("type").notNull().default("work"), // work | short_break | long_break
    completedAt: timestamp("completed_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    index("pomodoro_task_idx").on(table.taskId),
    index("pomodoro_completed_idx").on(table.completedAt),
  ]
);

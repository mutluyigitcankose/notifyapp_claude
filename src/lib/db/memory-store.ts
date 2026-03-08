// In-memory fallback store when PostgreSQL is not available
// This allows the app to work without a database for demo/dev purposes

import type { Task, Project, Habit, HabitLog, Note } from "@/types";
import { format, subDays } from "date-fns";

let nextId = 100;
const getId = () => nextId++;

// ── Projects ───────────────────────────────────────────────────────────
const initialProjects: Project[] = [
  {
    id: 1,
    name: "Command Center",
    description: "Kişisel dashboard web uygulaması",
    status: "active",
    color: "#6366F1",
    icon: "command",
    progress: 75,
    deadline: "2026-04-01",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Mobil Uygulama",
    description: "React Native mobil uygulama projesi",
    status: "active",
    color: "#EC4899",
    icon: "smartphone",
    progress: 30,
    deadline: "2026-06-15",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 3,
    name: "Blog Sitesi",
    description: "Kişisel blog ve portföy",
    status: "active",
    color: "#10B981",
    icon: "globe",
    progress: 90,
    deadline: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// ── Tasks ──────────────────────────────────────────────────────────────
const today = format(new Date(), "yyyy-MM-dd");
const initialTasks: Task[] = [
  {
    id: 1,
    projectId: 1,
    title: "Dashboard widget'larını tamamla",
    description: null,
    priority: "high",
    status: "in_progress",
    dueDate: today,
    completedAt: null,
    order: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    projectName: "Command Center",
    projectColor: "#6366F1",
  },
  {
    id: 2,
    projectId: 1,
    title: "API rate limiting testlerini yaz",
    description: null,
    priority: "medium",
    status: "done",
    dueDate: null,
    completedAt: new Date().toISOString(),
    order: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    projectName: "Command Center",
    projectColor: "#6366F1",
  },
  {
    id: 3,
    projectId: null,
    title: "Haftalık rapor hazırla",
    description: null,
    priority: "urgent",
    status: "todo",
    dueDate: today,
    completedAt: null,
    order: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    projectName: null,
    projectColor: null,
  },
  {
    id: 4,
    projectId: 2,
    title: "React Native proje kurulumu",
    description: null,
    priority: "high",
    status: "todo",
    dueDate: format(subDays(new Date(), -3), "yyyy-MM-dd"),
    completedAt: null,
    order: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    projectName: "Mobil Uygulama",
    projectColor: "#EC4899",
  },
  {
    id: 5,
    projectId: null,
    title: "Kitap okuma listesini güncelle",
    description: null,
    priority: "low",
    status: "todo",
    dueDate: null,
    completedAt: null,
    order: 4,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    projectName: null,
    projectColor: null,
  },
  {
    id: 6,
    projectId: 1,
    title: "Dark mode ince ayarlar",
    description: null,
    priority: "low",
    status: "todo",
    dueDate: null,
    completedAt: null,
    order: 3,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    projectName: "Command Center",
    projectColor: "#6366F1",
  },
];

// ── Habits ─────────────────────────────────────────────────────────────
function generateHabitLogs(habitId: number): HabitLog[] {
  const logs: HabitLog[] = [];
  for (let i = 0; i < 7; i++) {
    if (Math.random() > 0.3) {
      logs.push({
        id: getId(),
        habitId,
        date: format(subDays(new Date(), i), "yyyy-MM-dd"),
        count: 1,
        note: null,
      });
    }
  }
  return logs;
}

const initialHabits: Habit[] = [
  {
    id: 1,
    name: "30 dk egzersiz",
    description: null,
    icon: "dumbbell",
    color: "#EF4444",
    frequency: "daily",
    targetCount: 1,
    isActive: true,
    recentLogs: generateHabitLogs(1),
    todayCompleted: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Kitap okuma",
    description: null,
    icon: "book-open",
    color: "#3B82F6",
    frequency: "daily",
    targetCount: 1,
    isActive: true,
    recentLogs: generateHabitLogs(2),
    todayCompleted: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 3,
    name: "Meditasyon",
    description: null,
    icon: "brain",
    color: "#8B5CF6",
    frequency: "daily",
    targetCount: 1,
    isActive: true,
    recentLogs: generateHabitLogs(3),
    todayCompleted: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 4,
    name: "Su iç (8 bardak)",
    description: null,
    icon: "droplets",
    color: "#06B6D4",
    frequency: "daily",
    targetCount: 8,
    isActive: true,
    recentLogs: generateHabitLogs(4),
    todayCompleted: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 5,
    name: "Kod yazma",
    description: null,
    icon: "code",
    color: "#10B981",
    frequency: "daily",
    targetCount: 1,
    isActive: true,
    recentLogs: generateHabitLogs(5),
    todayCompleted: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// Set todayCompleted based on logs
initialHabits.forEach((h) => {
  h.todayCompleted = h.recentLogs.some((l) => l.date === today);
});

// ── Notes ──────────────────────────────────────────────────────────────
const initialNotes: Note[] = [
  {
    id: 1,
    title: "Proje Fikirleri",
    content:
      "1. AI destekli not alma uygulaması\n2. Spor takip uygulaması\n3. Yemek tarifi platformu",
    isPinned: true,
    color: "#FEF3C7",
    tags: ["fikirler", "projeler"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: "Haftalık Hedefler",
    content:
      "- Dashboard'ı bitir\n- 3 bölüm kitap oku\n- 5 gün spor yap",
    isPinned: true,
    color: "#DBEAFE",
    tags: ["hedefler"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 3,
    title: "Okunan Kitaplar",
    content:
      "Atomic Habits - James Clear\nDeep Work - Cal Newport\nThe Pragmatic Programmer",
    isPinned: false,
    color: "#F3E8FF",
    tags: ["kitaplar"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// ── Store Class ────────────────────────────────────────────────────────
class MemoryStore {
  projects: Project[] = [...initialProjects];
  tasks: Task[] = [...initialTasks];
  habits: Habit[] = [...initialHabits];
  notes: Note[] = [...initialNotes];

  // Projects
  getProjects() {
    return this.projects.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  addProject(data: Partial<Project>): Project {
    const p: Project = {
      id: getId(),
      name: data.name || "Yeni Proje",
      description: data.description || null,
      status: "active",
      color: data.color || "#6366F1",
      icon: data.icon || "folder",
      progress: 0,
      deadline: data.deadline || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.projects.push(p);
    return p;
  }

  updateProject(id: number, data: Partial<Project>): Project | null {
    const idx = this.projects.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    this.projects[idx] = {
      ...this.projects[idx],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return this.projects[idx];
  }

  deleteProject(id: number): boolean {
    const idx = this.projects.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    this.projects.splice(idx, 1);
    this.tasks = this.tasks.filter((t) => t.projectId !== id);
    return true;
  }

  // Tasks
  getTasks(filters?: { status?: string; projectId?: number }) {
    let result = [...this.tasks];
    if (filters?.status) result = result.filter((t) => t.status === filters.status);
    if (filters?.projectId) result = result.filter((t) => t.projectId === filters.projectId);
    return result.sort((a, b) => a.order - b.order);
  }

  addTask(data: Partial<Task>): Task {
    const project = data.projectId
      ? this.projects.find((p) => p.id === data.projectId)
      : null;
    const t: Task = {
      id: getId(),
      projectId: data.projectId || null,
      title: data.title || "Yeni Görev",
      description: data.description || null,
      priority: (data.priority as any) || "medium",
      status: "todo",
      dueDate: data.dueDate || null,
      completedAt: null,
      order: data.order || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      projectName: project?.name || null,
      projectColor: project?.color || null,
    };
    this.tasks.push(t);
    return t;
  }

  updateTask(id: number, data: Partial<Task>): Task | null {
    const idx = this.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    if (data.status === "done" && this.tasks[idx].status !== "done") {
      data.completedAt = new Date().toISOString();
    } else if (data.status && data.status !== "done") {
      data.completedAt = null;
    }
    this.tasks[idx] = {
      ...this.tasks[idx],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return this.tasks[idx];
  }

  deleteTask(id: number): boolean {
    const idx = this.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return false;
    this.tasks.splice(idx, 1);
    return true;
  }

  // Habits
  getHabits() {
    const todayStr = format(new Date(), "yyyy-MM-dd");
    return this.habits.map((h) => ({
      ...h,
      todayCompleted: h.recentLogs.some((l) => l.date === todayStr),
    }));
  }

  addHabit(data: Partial<Habit>): Habit {
    const h: Habit = {
      id: getId(),
      name: data.name || "Yeni Alışkanlık",
      description: data.description || null,
      icon: data.icon || "target",
      color: data.color || "#10B981",
      frequency: "daily",
      targetCount: data.targetCount || 1,
      isActive: true,
      recentLogs: [],
      todayCompleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.habits.push(h);
    return h;
  }

  logHabit(habitId: number, dateStr?: string): HabitLog | null {
    const habit = this.habits.find((h) => h.id === habitId);
    if (!habit) return null;
    const d = dateStr || format(new Date(), "yyyy-MM-dd");
    const existing = habit.recentLogs.find((l) => l.date === d);
    if (existing) {
      existing.count++;
      return existing;
    }
    const log: HabitLog = {
      id: getId(),
      habitId,
      date: d,
      count: 1,
      note: null,
    };
    habit.recentLogs.push(log);
    habit.todayCompleted = true;
    return log;
  }

  unlogHabit(habitId: number, dateStr?: string): boolean {
    const habit = this.habits.find((h) => h.id === habitId);
    if (!habit) return false;
    const d = dateStr || format(new Date(), "yyyy-MM-dd");
    habit.recentLogs = habit.recentLogs.filter((l) => l.date !== d);
    if (d === format(new Date(), "yyyy-MM-dd")) {
      habit.todayCompleted = false;
    }
    return true;
  }

  // Notes
  getNotes() {
    return [...this.notes].sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }

  addNote(data: Partial<Note>): Note {
    const n: Note = {
      id: getId(),
      title: data.title || "Yeni Not",
      content: data.content || "",
      isPinned: data.isPinned || false,
      color: data.color || "#FFFFFF",
      tags: data.tags || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.notes.push(n);
    return n;
  }

  updateNote(id: number, data: Partial<Note>): Note | null {
    const idx = this.notes.findIndex((n) => n.id === id);
    if (idx === -1) return null;
    this.notes[idx] = {
      ...this.notes[idx],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return this.notes[idx];
  }

  deleteNote(id: number): boolean {
    const idx = this.notes.findIndex((n) => n.id === id);
    if (idx === -1) return false;
    this.notes.splice(idx, 1);
    return true;
  }

  // Dashboard stats
  getStats() {
    const todayStr = format(new Date(), "yyyy-MM-dd");
    const tasksByStatus = this.tasks.reduce(
      (acc, t) => {
        acc[t.status] = (acc[t.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );
    return {
      tasks: {
        todo: tasksByStatus["todo"] || 0,
        inProgress: tasksByStatus["in_progress"] || 0,
        done: tasksByStatus["done"] || 0,
        cancelled: tasksByStatus["cancelled"] || 0,
        total: this.tasks.filter((t) => t.status !== "cancelled").length,
      },
      projects: {
        active: this.projects.filter((p) => p.status === "active").length,
      },
      habits: {
        completedToday: this.habits.filter((h) =>
          h.recentLogs.some((l) => l.date === todayStr)
        ).length,
        totalActive: this.habits.filter((h) => h.isActive).length,
      },
      notes: { total: this.notes.length },
      urgentTasks: this.tasks.filter(
        (t) => t.priority === "urgent" && t.status !== "done" && t.status !== "cancelled"
      ),
    };
  }
}

// Singleton
export const store = new MemoryStore();

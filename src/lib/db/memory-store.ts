// In-memory fallback store when PostgreSQL is not available
// This allows the app to work without a database for demo/dev purposes

import type {
  Task,
  Project,
  Habit,
  HabitLog,
  Note,
  Label,
  Subtask,
  Comment,
  ActivityLog,
  Reminder,
  Milestone,
  AppNotification,
  CalendarEvent,
} from "@/types";
import { format, subDays, addDays } from "date-fns";

let nextId = 100;
const getId = () => nextId++;

// ── Default Labels ──────────────────────────────────────────────────────
const defaultLabels: Label[] = [
  { id: 1, name: "Frontend", color: "#3B82F6" },
  { id: 2, name: "Backend", color: "#10B981" },
  { id: 3, name: "Tasarım", color: "#EC4899" },
  { id: 4, name: "Bug", color: "#EF4444" },
  { id: 5, name: "Özellik", color: "#8B5CF6" },
  { id: 6, name: "Dokümantasyon", color: "#F59E0B" },
  { id: 7, name: "Test", color: "#06B6D4" },
  { id: 8, name: "Araştırma", color: "#6366F1" },
  { id: 9, name: "DevOps", color: "#84CC16" },
  { id: 10, name: "UX", color: "#F97316" },
];

// ── Projects ───────────────────────────────────────────────────────────
const initialProjects: Project[] = [
  {
    id: 1,
    name: "Command Center",
    description: "Kişisel dashboard web uygulaması — görev yönetimi, analitik, canlı veri akışı",
    status: "active",
    color: "#6366F1",
    icon: "command",
    progress: 75,
    deadline: "2026-04-01",
    startDate: "2026-02-15",
    milestones: [
      {
        id: 1, projectId: 1, title: "MVP Tamamla", description: "Temel görev ve proje yönetimi",
        dueDate: "2026-03-01", completed: true, completedAt: "2026-02-28T10:00:00Z", order: 0,
      },
      {
        id: 2, projectId: 1, title: "Kanban Board", description: "Sürükle-bırak görev tahtası",
        dueDate: "2026-03-15", completed: false, completedAt: null, order: 1,
      },
      {
        id: 3, projectId: 1, title: "Bildirim Sistemi", description: "Tarayıcı bildirimleri ve hatırlatıcılar",
        dueDate: "2026-03-25", completed: false, completedAt: null, order: 2,
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Mobil Uygulama",
    description: "React Native ile cross-platform mobil uygulama geliştirme projesi",
    status: "active",
    color: "#EC4899",
    icon: "smartphone",
    progress: 30,
    deadline: "2026-06-15",
    startDate: "2026-03-01",
    milestones: [
      {
        id: 4, projectId: 2, title: "Wireframe", description: "Ekran tasarımları ve akışlar",
        dueDate: "2026-03-20", completed: false, completedAt: null, order: 0,
      },
      {
        id: 5, projectId: 2, title: "API Entegrasyonu", description: "Backend servisleri bağla",
        dueDate: "2026-04-15", completed: false, completedAt: null, order: 1,
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 3,
    name: "Blog Sitesi",
    description: "Kişisel blog ve portföy sitesi — MDX içerik yönetimi",
    status: "active",
    color: "#10B981",
    icon: "globe",
    progress: 90,
    deadline: null,
    startDate: "2026-01-10",
    milestones: [
      {
        id: 6, projectId: 3, title: "Yayınla", description: "Siteyi canlıya al",
        dueDate: "2026-03-10", completed: false, completedAt: null, order: 0,
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// ── Tasks ──────────────────────────────────────────────────────────────
const today = format(new Date(), "yyyy-MM-dd");
const tomorrow = format(addDays(new Date(), 1), "yyyy-MM-dd");
const nextWeek = format(addDays(new Date(), 7), "yyyy-MM-dd");
const yesterday = format(subDays(new Date(), 1), "yyyy-MM-dd");

const initialTasks: Task[] = [
  {
    id: 1,
    projectId: 1,
    title: "Kanban board sürükle-bırak özelliği",
    description: "Görevleri sütunlar arasında sürükle-bırak ile taşıma. React DnD kullanılacak.",
    priority: "high",
    status: "in_progress",
    dueDate: today,
    startDate: yesterday,
    completedAt: null,
    order: 1,
    labels: [defaultLabels[0], defaultLabels[4]],
    subtasks: [
      { id: 1, title: "Sütun bileşenleri oluştur", completed: true, order: 0 },
      { id: 2, title: "Drag & Drop entegrasyonu", completed: false, order: 1 },
      { id: 3, title: "Animasyonları ekle", completed: false, order: 2 },
    ],
    comments: [
      { id: 1, taskId: 1, text: "react-beautiful-dnd yerine @hello-pangea/dnd kullanılabilir, daha güncel.", author: "Komutan", createdAt: subDays(new Date(), 1).toISOString() },
    ],
    activityLog: [
      { id: 1, taskId: 1, action: "created", detail: "Görev oluşturuldu", createdAt: subDays(new Date(), 2).toISOString() },
      { id: 2, taskId: 1, action: "status_changed", detail: "Yapılacak → Devam Ediyor", createdAt: subDays(new Date(), 1).toISOString() },
    ],
    timeEstimate: 480,
    timeSpent: 180,
    reminder: null,
    assignee: "Komutan",
    createdAt: subDays(new Date(), 2).toISOString(),
    updatedAt: new Date().toISOString(),
    projectName: "Command Center",
    projectColor: "#6366F1",
  },
  {
    id: 2,
    projectId: 1,
    title: "API rate limiting testlerini yaz",
    description: "Tüm endpoint'ler için rate limit testleri yazılmalı.",
    priority: "medium",
    status: "done",
    dueDate: null,
    startDate: subDays(new Date(), 5).toISOString().split("T")[0],
    completedAt: subDays(new Date(), 1).toISOString(),
    order: 2,
    labels: [defaultLabels[1], defaultLabels[6]],
    subtasks: [
      { id: 4, title: "Test framework kur", completed: true, order: 0 },
      { id: 5, title: "Rate limit testleri yaz", completed: true, order: 1 },
    ],
    comments: [],
    activityLog: [
      { id: 3, taskId: 2, action: "created", detail: "Görev oluşturuldu", createdAt: subDays(new Date(), 5).toISOString() },
      { id: 4, taskId: 2, action: "status_changed", detail: "Devam Ediyor → Tamamlandı", createdAt: subDays(new Date(), 1).toISOString() },
    ],
    timeEstimate: 240,
    timeSpent: 200,
    reminder: null,
    assignee: "Komutan",
    createdAt: subDays(new Date(), 5).toISOString(),
    updatedAt: subDays(new Date(), 1).toISOString(),
    projectName: "Command Center",
    projectColor: "#6366F1",
  },
  {
    id: 3,
    projectId: null,
    title: "Haftalık rapor hazırla",
    description: "Haftalık sprint özeti, tamamlanan ve kalan görevler.",
    priority: "urgent",
    status: "todo",
    dueDate: today,
    startDate: null,
    completedAt: null,
    order: 0,
    labels: [defaultLabels[5]],
    subtasks: [
      { id: 6, title: "Verileri topla", completed: false, order: 0 },
      { id: 7, title: "Rapor taslağı yaz", completed: false, order: 1 },
      { id: 8, title: "Grafikleri ekle", completed: false, order: 2 },
    ],
    comments: [],
    activityLog: [
      { id: 5, taskId: 3, action: "created", detail: "Görev oluşturuldu", createdAt: subDays(new Date(), 1).toISOString() },
    ],
    timeEstimate: 120,
    timeSpent: 0,
    reminder: {
      id: 1, taskId: 3, time: new Date().toISOString(), message: "Haftalık rapor bugün teslim!", triggered: false,
    },
    assignee: "Komutan",
    createdAt: subDays(new Date(), 1).toISOString(),
    updatedAt: new Date().toISOString(),
    projectName: null,
    projectColor: null,
  },
  {
    id: 4,
    projectId: 2,
    title: "React Native proje kurulumu",
    description: "Expo + TypeScript + Navigation yapısı.",
    priority: "high",
    status: "todo",
    dueDate: format(addDays(new Date(), 3), "yyyy-MM-dd"),
    startDate: null,
    completedAt: null,
    order: 1,
    labels: [defaultLabels[0], defaultLabels[8]],
    subtasks: [
      { id: 9, title: "Expo projesi oluştur", completed: false, order: 0 },
      { id: 10, title: "Navigation kur", completed: false, order: 1 },
      { id: 11, title: "Tema ve stil sistemi", completed: false, order: 2 },
    ],
    comments: [],
    activityLog: [
      { id: 6, taskId: 4, action: "created", detail: "Görev oluşturuldu", createdAt: subDays(new Date(), 3).toISOString() },
    ],
    timeEstimate: 360,
    timeSpent: 0,
    reminder: null,
    assignee: "Komutan",
    createdAt: subDays(new Date(), 3).toISOString(),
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
    dueDate: nextWeek,
    startDate: null,
    completedAt: null,
    order: 4,
    labels: [],
    subtasks: [],
    comments: [],
    activityLog: [
      { id: 7, taskId: 5, action: "created", detail: "Görev oluşturuldu", createdAt: subDays(new Date(), 7).toISOString() },
    ],
    timeEstimate: null,
    timeSpent: null,
    reminder: null,
    assignee: null,
    createdAt: subDays(new Date(), 7).toISOString(),
    updatedAt: new Date().toISOString(),
    projectName: null,
    projectColor: null,
  },
  {
    id: 6,
    projectId: 1,
    title: "Dark mode ince ayarlar",
    description: "Renk kontrastı ve geçiş animasyonlarını düzelt.",
    priority: "low",
    status: "todo",
    dueDate: null,
    startDate: null,
    completedAt: null,
    order: 3,
    labels: [defaultLabels[2], defaultLabels[9]],
    subtasks: [],
    comments: [],
    activityLog: [
      { id: 8, taskId: 6, action: "created", detail: "Görev oluşturuldu", createdAt: subDays(new Date(), 4).toISOString() },
    ],
    timeEstimate: 120,
    timeSpent: null,
    reminder: null,
    assignee: null,
    createdAt: subDays(new Date(), 4).toISOString(),
    updatedAt: new Date().toISOString(),
    projectName: "Command Center",
    projectColor: "#6366F1",
  },
  {
    id: 7,
    projectId: 1,
    title: "Bildirim sistemi entegrasyonu",
    description: "Browser Notification API ile bildirim gönderme, hatırlatıcı sistemi.",
    priority: "high",
    status: "review",
    dueDate: tomorrow,
    startDate: subDays(new Date(), 2).toISOString().split("T")[0],
    completedAt: null,
    order: 5,
    labels: [defaultLabels[0], defaultLabels[1]],
    subtasks: [
      { id: 12, title: "Notification API izin yönetimi", completed: true, order: 0 },
      { id: 13, title: "Bildirim bileşeni", completed: true, order: 1 },
      { id: 14, title: "Hatırlatıcı zamanlayıcı", completed: false, order: 2 },
    ],
    comments: [
      { id: 2, taskId: 7, text: "Service Worker olmadan da çalışıyor, push notification için gerekli olacak.", author: "Komutan", createdAt: subDays(new Date(), 1).toISOString() },
    ],
    activityLog: [
      { id: 9, taskId: 7, action: "created", detail: "Görev oluşturuldu", createdAt: subDays(new Date(), 3).toISOString() },
      { id: 10, taskId: 7, action: "status_changed", detail: "Yapılacak → İnceleme", createdAt: new Date().toISOString() },
    ],
    timeEstimate: 300,
    timeSpent: 240,
    reminder: null,
    assignee: "Komutan",
    createdAt: subDays(new Date(), 3).toISOString(),
    updatedAt: new Date().toISOString(),
    projectName: "Command Center",
    projectColor: "#6366F1",
  },
  {
    id: 8,
    projectId: 2,
    title: "UI/UX tasarım dökümanı hazırla",
    description: "Wireframe ve komponent kütüphanesi tanımları.",
    priority: "medium",
    status: "in_progress",
    dueDate: format(addDays(new Date(), 5), "yyyy-MM-dd"),
    startDate: yesterday,
    completedAt: null,
    order: 6,
    labels: [defaultLabels[2], defaultLabels[9]],
    subtasks: [
      { id: 15, title: "Renk paleti belirle", completed: true, order: 0 },
      { id: 16, title: "Tipografi sistemi", completed: true, order: 1 },
      { id: 17, title: "Bileşen kütüphanesi", completed: false, order: 2 },
      { id: 18, title: "Ekran akış diyagramı", completed: false, order: 3 },
    ],
    comments: [],
    activityLog: [],
    timeEstimate: 480,
    timeSpent: 120,
    reminder: null,
    assignee: "Komutan",
    createdAt: subDays(new Date(), 2).toISOString(),
    updatedAt: new Date().toISOString(),
    projectName: "Mobil Uygulama",
    projectColor: "#EC4899",
  },
  {
    id: 9,
    projectId: 3,
    title: "SEO optimizasyonu",
    description: "Meta etiketleri, Open Graph, sitemap ve robots.txt yapılandırması.",
    priority: "medium",
    status: "todo",
    dueDate: format(addDays(new Date(), 4), "yyyy-MM-dd"),
    startDate: null,
    completedAt: null,
    order: 7,
    labels: [defaultLabels[1], defaultLabels[8]],
    subtasks: [],
    comments: [],
    activityLog: [],
    timeEstimate: 180,
    timeSpent: null,
    reminder: null,
    assignee: null,
    createdAt: subDays(new Date(), 1).toISOString(),
    updatedAt: new Date().toISOString(),
    projectName: "Blog Sitesi",
    projectColor: "#10B981",
  },
  {
    id: 10,
    projectId: 1,
    title: "Performans optimizasyonu",
    description: "Lighthouse skoru 90+ hedefi. Bundle analizi ve lazy loading.",
    priority: "medium",
    status: "todo",
    dueDate: format(addDays(new Date(), 10), "yyyy-MM-dd"),
    startDate: null,
    completedAt: null,
    order: 8,
    labels: [defaultLabels[0], defaultLabels[7]],
    subtasks: [
      { id: 19, title: "Bundle analizi yap", completed: false, order: 0 },
      { id: 20, title: "Lazy loading ekle", completed: false, order: 1 },
      { id: 21, title: "Image optimizasyonu", completed: false, order: 2 },
    ],
    comments: [],
    activityLog: [],
    timeEstimate: 360,
    timeSpent: null,
    reminder: null,
    assignee: "Komutan",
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
    id: 1, name: "30 dk egzersiz", description: null, icon: "dumbbell", color: "#EF4444",
    frequency: "daily", targetCount: 1, isActive: true, recentLogs: generateHabitLogs(1),
    todayCompleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 2, name: "Kitap okuma", description: null, icon: "book-open", color: "#3B82F6",
    frequency: "daily", targetCount: 1, isActive: true, recentLogs: generateHabitLogs(2),
    todayCompleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 3, name: "Meditasyon", description: null, icon: "brain", color: "#8B5CF6",
    frequency: "daily", targetCount: 1, isActive: true, recentLogs: generateHabitLogs(3),
    todayCompleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 4, name: "Su iç (8 bardak)", description: null, icon: "droplets", color: "#06B6D4",
    frequency: "daily", targetCount: 8, isActive: true, recentLogs: generateHabitLogs(4),
    todayCompleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 5, name: "Kod yazma", description: null, icon: "code", color: "#10B981",
    frequency: "daily", targetCount: 1, isActive: true, recentLogs: generateHabitLogs(5),
    todayCompleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
];

initialHabits.forEach((h) => {
  h.todayCompleted = h.recentLogs.some((l) => l.date === today);
});

// ── Notes ──────────────────────────────────────────────────────────────
const initialNotes: Note[] = [
  {
    id: 1, title: "Proje Fikirleri",
    content: "1. AI destekli not alma uygulaması\n2. Spor takip uygulaması\n3. Yemek tarifi platformu",
    isPinned: true, color: "#FEF3C7", tags: ["fikirler", "projeler"],
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 2, title: "Haftalık Hedefler",
    content: "- Dashboard'ı bitir\n- 3 bölüm kitap oku\n- 5 gün spor yap",
    isPinned: true, color: "#DBEAFE", tags: ["hedefler"],
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 3, title: "Okunan Kitaplar",
    content: "Atomic Habits - James Clear\nDeep Work - Cal Newport\nThe Pragmatic Programmer",
    isPinned: false, color: "#F3E8FF", tags: ["kitaplar"],
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
];

// ── Notifications ──────────────────────────────────────────────────────
const initialNotifications: AppNotification[] = [
  {
    id: 1, title: "Acil görev yaklaşıyor", message: "\"Haftalık rapor hazırla\" görevi bugün bitiyor!",
    type: "warning", read: false, link: "/tasks", createdAt: new Date().toISOString(),
  },
  {
    id: 2, title: "Milestone tamamlandı", message: "Command Center projesinde \"MVP Tamamla\" milestone'u tamamlandı.",
    type: "success", read: false, link: "/projects", createdAt: subDays(new Date(), 1).toISOString(),
  },
  {
    id: 3, title: "Görev inceleme bekliyor", message: "\"Bildirim sistemi entegrasyonu\" inceleme aşamasında.",
    type: "info", read: true, link: "/tasks", createdAt: subDays(new Date(), 1).toISOString(),
  },
];

// ── Store Class ────────────────────────────────────────────────────────
class MemoryStore {
  projects: Project[] = [...initialProjects];
  tasks: Task[] = [...initialTasks];
  habits: Habit[] = [...initialHabits];
  notes: Note[] = [...initialNotes];
  labels: Label[] = [...defaultLabels];
  notifications: AppNotification[] = [...initialNotifications];

  // ══════ Labels ══════
  getLabels() {
    return [...this.labels];
  }

  addLabel(data: { name: string; color: string }): Label {
    const l: Label = { id: getId(), name: data.name, color: data.color };
    this.labels.push(l);
    return l;
  }

  // ══════ Notifications ══════
  getNotifications() {
    return [...this.notifications].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  addNotification(data: Partial<AppNotification>): AppNotification {
    const n: AppNotification = {
      id: getId(),
      title: data.title || "Bildirim",
      message: data.message || "",
      type: data.type || "info",
      read: false,
      link: data.link,
      createdAt: new Date().toISOString(),
    };
    this.notifications.push(n);
    return n;
  }

  markNotificationRead(id: number): boolean {
    const n = this.notifications.find((n) => n.id === id);
    if (!n) return false;
    n.read = true;
    return true;
  }

  markAllNotificationsRead(): void {
    this.notifications.forEach((n) => (n.read = true));
  }

  deleteNotification(id: number): boolean {
    const idx = this.notifications.findIndex((n) => n.id === id);
    if (idx === -1) return false;
    this.notifications.splice(idx, 1);
    return true;
  }

  // ══════ Projects ══════
  getProjects() {
    return this.projects
      .map((p) => {
        const projectTasks = this.tasks.filter((t) => t.projectId === p.id);
        return {
          ...p,
          taskCounts: {
            todo: projectTasks.filter((t) => t.status === "todo").length,
            inProgress: projectTasks.filter((t) => t.status === "in_progress" || t.status === "review").length,
            done: projectTasks.filter((t) => t.status === "done").length,
          },
        };
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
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
      startDate: data.startDate || format(new Date(), "yyyy-MM-dd"),
      milestones: [],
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

  // Milestones
  addMilestone(projectId: number, data: Partial<Milestone>): Milestone | null {
    const project = this.projects.find((p) => p.id === projectId);
    if (!project) return null;
    const m: Milestone = {
      id: getId(),
      projectId,
      title: data.title || "Yeni Milestone",
      description: data.description || null,
      dueDate: data.dueDate || null,
      completed: false,
      completedAt: null,
      order: project.milestones.length,
    };
    project.milestones.push(m);
    return m;
  }

  toggleMilestone(projectId: number, milestoneId: number): Milestone | null {
    const project = this.projects.find((p) => p.id === projectId);
    if (!project) return null;
    const m = project.milestones.find((m) => m.id === milestoneId);
    if (!m) return null;
    m.completed = !m.completed;
    m.completedAt = m.completed ? new Date().toISOString() : null;
    return m;
  }

  deleteMilestone(projectId: number, milestoneId: number): boolean {
    const project = this.projects.find((p) => p.id === projectId);
    if (!project) return false;
    const idx = project.milestones.findIndex((m) => m.id === milestoneId);
    if (idx === -1) return false;
    project.milestones.splice(idx, 1);
    return true;
  }

  // ══════ Tasks ══════
  getTasks(filters?: { status?: string; projectId?: number; priority?: string; label?: string }) {
    let result = [...this.tasks];
    if (filters?.status) result = result.filter((t) => t.status === filters.status);
    if (filters?.projectId) result = result.filter((t) => t.projectId === filters.projectId);
    if (filters?.priority) result = result.filter((t) => t.priority === filters.priority);
    if (filters?.label) result = result.filter((t) => t.labels.some((l) => l.name === filters.label));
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
      priority: (data.priority as Task["priority"]) || "medium",
      status: (data.status as Task["status"]) || "todo",
      dueDate: data.dueDate || null,
      startDate: data.startDate || null,
      completedAt: null,
      order: data.order ?? this.tasks.length,
      labels: data.labels || [],
      subtasks: data.subtasks || [],
      comments: [],
      activityLog: [
        { id: getId(), taskId: 0, action: "created", detail: "Görev oluşturuldu", createdAt: new Date().toISOString() },
      ],
      timeEstimate: data.timeEstimate || null,
      timeSpent: data.timeSpent || null,
      reminder: data.reminder || null,
      assignee: data.assignee || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      projectName: project?.name || null,
      projectColor: project?.color || null,
    };
    t.activityLog[0].taskId = t.id;
    this.tasks.push(t);
    return t;
  }

  updateTask(id: number, data: Partial<Task>): Task | null {
    const idx = this.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;

    const old = this.tasks[idx];

    // Track status changes in activity log
    if (data.status && data.status !== old.status) {
      const statusNames: Record<string, string> = {
        todo: "Yapılacak", in_progress: "Devam Ediyor", review: "İnceleme", done: "Tamamlandı", cancelled: "İptal",
      };
      old.activityLog.push({
        id: getId(), taskId: id, action: "status_changed",
        detail: `${statusNames[old.status] || old.status} → ${statusNames[data.status] || data.status}`,
        createdAt: new Date().toISOString(),
      });
      // Auto notification for review
      if (data.status === "review") {
        this.addNotification({
          title: "Görev inceleme bekliyor",
          message: `"${old.title}" inceleme aşamasına taşındı.`,
          type: "info",
          link: "/tasks",
        });
      }
    }

    if (data.status === "done" && old.status !== "done") {
      data.completedAt = new Date().toISOString();
    } else if (data.status && data.status !== "done") {
      data.completedAt = null;
    }

    // Track priority changes
    if (data.priority && data.priority !== old.priority) {
      old.activityLog.push({
        id: getId(), taskId: id, action: "priority_changed",
        detail: `Öncelik: ${old.priority} → ${data.priority}`,
        createdAt: new Date().toISOString(),
      });
    }

    this.tasks[idx] = {
      ...old,
      ...data,
      activityLog: old.activityLog,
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

  // Subtask operations
  addSubtask(taskId: number, title: string): Subtask | null {
    const task = this.tasks.find((t) => t.id === taskId);
    if (!task) return null;
    const s: Subtask = {
      id: getId(), title, completed: false, order: task.subtasks.length,
    };
    task.subtasks.push(s);
    task.activityLog.push({
      id: getId(), taskId, action: "subtask_added",
      detail: `Alt görev eklendi: "${title}"`,
      createdAt: new Date().toISOString(),
    });
    return s;
  }

  toggleSubtask(taskId: number, subtaskId: number): Subtask | null {
    const task = this.tasks.find((t) => t.id === taskId);
    if (!task) return null;
    const s = task.subtasks.find((s) => s.id === subtaskId);
    if (!s) return null;
    s.completed = !s.completed;
    task.activityLog.push({
      id: getId(), taskId, action: s.completed ? "subtask_completed" : "subtask_uncompleted",
      detail: `"${s.title}" ${s.completed ? "tamamlandı" : "geri alındı"}`,
      createdAt: new Date().toISOString(),
    });
    return s;
  }

  deleteSubtask(taskId: number, subtaskId: number): boolean {
    const task = this.tasks.find((t) => t.id === taskId);
    if (!task) return false;
    const idx = task.subtasks.findIndex((s) => s.id === subtaskId);
    if (idx === -1) return false;
    task.subtasks.splice(idx, 1);
    return true;
  }

  // Comment operations
  addComment(taskId: number, text: string, author: string = "Komutan"): Comment | null {
    const task = this.tasks.find((t) => t.id === taskId);
    if (!task) return null;
    const c: Comment = {
      id: getId(), taskId, text, author, createdAt: new Date().toISOString(),
    };
    task.comments.push(c);
    task.activityLog.push({
      id: getId(), taskId, action: "comment_added",
      detail: `Yorum eklendi`,
      createdAt: new Date().toISOString(),
    });
    return c;
  }

  deleteComment(taskId: number, commentId: number): boolean {
    const task = this.tasks.find((t) => t.id === taskId);
    if (!task) return false;
    const idx = task.comments.findIndex((c) => c.id === commentId);
    if (idx === -1) return false;
    task.comments.splice(idx, 1);
    return true;
  }

  // Time tracking
  logTime(taskId: number, minutes: number): Task | null {
    const task = this.tasks.find((t) => t.id === taskId);
    if (!task) return null;
    task.timeSpent = (task.timeSpent || 0) + minutes;
    task.activityLog.push({
      id: getId(), taskId, action: "time_logged",
      detail: `${minutes} dakika süre kaydedildi`,
      createdAt: new Date().toISOString(),
    });
    return task;
  }

  // Reminder operations
  setReminder(taskId: number, time: string, message: string): Reminder | null {
    const task = this.tasks.find((t) => t.id === taskId);
    if (!task) return null;
    const r: Reminder = {
      id: getId(), taskId, time, message, triggered: false,
    };
    task.reminder = r;
    return r;
  }

  clearReminder(taskId: number): boolean {
    const task = this.tasks.find((t) => t.id === taskId);
    if (!task) return false;
    task.reminder = null;
    return true;
  }

  getTriggeredReminders(): Reminder[] {
    const now = new Date();
    const reminders: Reminder[] = [];
    for (const task of this.tasks) {
      if (task.reminder && !task.reminder.triggered && new Date(task.reminder.time) <= now) {
        task.reminder.triggered = true;
        reminders.push(task.reminder);
        this.addNotification({
          title: "Hatırlatıcı",
          message: task.reminder.message || `"${task.title}" için hatırlatma`,
          type: "reminder",
          link: "/tasks",
        });
      }
    }
    return reminders;
  }

  // Bulk status update for Kanban drag
  moveTask(taskId: number, newStatus: Task["status"], newOrder: number): Task | null {
    const task = this.tasks.find((t) => t.id === taskId);
    if (!task) return null;
    const oldStatus = task.status;
    task.status = newStatus;
    task.order = newOrder;
    task.updatedAt = new Date().toISOString();

    if (oldStatus !== newStatus) {
      const statusNames: Record<string, string> = {
        todo: "Yapılacak", in_progress: "Devam Ediyor", review: "İnceleme", done: "Tamamlandı", cancelled: "İptal",
      };
      task.activityLog.push({
        id: getId(), taskId, action: "status_changed",
        detail: `${statusNames[oldStatus]} → ${statusNames[newStatus]}`,
        createdAt: new Date().toISOString(),
      });
      if (newStatus === "done") {
        task.completedAt = new Date().toISOString();
      } else {
        task.completedAt = null;
      }
    }
    return task;
  }

  // ══════ Calendar Events ══════
  getCalendarEvents(month?: number, year?: number): CalendarEvent[] {
    const events: CalendarEvent[] = [];

    // Tasks with due dates
    for (const task of this.tasks) {
      if (task.dueDate) {
        events.push({
          id: `task-due-${task.id}`,
          title: task.title,
          date: task.dueDate,
          type: "task_due",
          color: task.projectColor || "#6366F1",
          taskId: task.id,
          projectId: task.projectId || undefined,
          priority: task.priority,
          status: task.status,
        });
      }
      if (task.startDate) {
        events.push({
          id: `task-start-${task.id}`,
          title: `Başlangıç: ${task.title}`,
          date: task.startDate,
          type: "task_start",
          color: (task.projectColor || "#6366F1") + "80",
          taskId: task.id,
        });
      }
    }

    // Project deadlines
    for (const project of this.projects) {
      if (project.deadline) {
        events.push({
          id: `project-${project.id}`,
          title: `Son Tarih: ${project.name}`,
          date: project.deadline,
          type: "project_deadline",
          color: project.color,
          projectId: project.id,
        });
      }
      // Milestones
      for (const m of project.milestones) {
        if (m.dueDate) {
          events.push({
            id: `milestone-${m.id}`,
            title: `🏁 ${m.title}`,
            date: m.dueDate,
            type: "milestone",
            color: project.color,
            projectId: project.id,
          });
        }
      }
    }

    // Reminders
    for (const task of this.tasks) {
      if (task.reminder && !task.reminder.triggered) {
        const rDate = task.reminder.time.split("T")[0];
        events.push({
          id: `reminder-${task.reminder.id}`,
          title: `⏰ ${task.reminder.message || task.title}`,
          date: rDate,
          type: "reminder",
          color: "#F59E0B",
          taskId: task.id,
        });
      }
    }

    return events;
  }

  // ══════ Habits ══════
  getHabits() {
    const todayStr = format(new Date(), "yyyy-MM-dd");
    return this.habits.map((h) => ({
      ...h,
      todayCompleted: h.recentLogs.some((l) => l.date === todayStr),
    }));
  }

  addHabit(data: Partial<Habit>): Habit {
    const h: Habit = {
      id: getId(), name: data.name || "Yeni Alışkanlık", description: data.description || null,
      icon: data.icon || "target", color: data.color || "#10B981", frequency: "daily",
      targetCount: data.targetCount || 1, isActive: true, recentLogs: [], todayCompleted: false,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    this.habits.push(h);
    return h;
  }

  logHabit(habitId: number, dateStr?: string): HabitLog | null {
    const habit = this.habits.find((h) => h.id === habitId);
    if (!habit) return null;
    const d = dateStr || format(new Date(), "yyyy-MM-dd");
    const existing = habit.recentLogs.find((l) => l.date === d);
    if (existing) { existing.count++; return existing; }
    const log: HabitLog = { id: getId(), habitId, date: d, count: 1, note: null };
    habit.recentLogs.push(log);
    habit.todayCompleted = true;
    return log;
  }

  unlogHabit(habitId: number, dateStr?: string): boolean {
    const habit = this.habits.find((h) => h.id === habitId);
    if (!habit) return false;
    const d = dateStr || format(new Date(), "yyyy-MM-dd");
    habit.recentLogs = habit.recentLogs.filter((l) => l.date !== d);
    if (d === format(new Date(), "yyyy-MM-dd")) habit.todayCompleted = false;
    return true;
  }

  // ══════ Notes ══════
  getNotes() {
    return [...this.notes].sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }

  addNote(data: Partial<Note>): Note {
    const n: Note = {
      id: getId(), title: data.title || "Yeni Not", content: data.content || "",
      isPinned: data.isPinned || false, color: data.color || "#FFFFFF", tags: data.tags || [],
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    this.notes.push(n);
    return n;
  }

  updateNote(id: number, data: Partial<Note>): Note | null {
    const idx = this.notes.findIndex((n) => n.id === id);
    if (idx === -1) return null;
    this.notes[idx] = { ...this.notes[idx], ...data, updatedAt: new Date().toISOString() };
    return this.notes[idx];
  }

  deleteNote(id: number): boolean {
    const idx = this.notes.findIndex((n) => n.id === id);
    if (idx === -1) return false;
    this.notes.splice(idx, 1);
    return true;
  }

  // ══════ Dashboard Stats ══════
  getStats() {
    const todayStr = format(new Date(), "yyyy-MM-dd");
    const tasksByStatus = this.tasks.reduce(
      (acc, t) => { acc[t.status] = (acc[t.status] || 0) + 1; return acc; },
      {} as Record<string, number>
    );

    const overdueTasks = this.tasks.filter(
      (t) => t.dueDate && t.dueDate < todayStr && t.status !== "done" && t.status !== "cancelled"
    );

    const upcomingDeadlines = this.tasks
      .filter((t) => t.dueDate && t.dueDate >= todayStr && t.status !== "done" && t.status !== "cancelled")
      .sort((a, b) => (a.dueDate || "").localeCompare(b.dueDate || ""))
      .slice(0, 5);

    return {
      tasks: {
        todo: tasksByStatus["todo"] || 0,
        inProgress: tasksByStatus["in_progress"] || 0,
        review: tasksByStatus["review"] || 0,
        done: tasksByStatus["done"] || 0,
        cancelled: tasksByStatus["cancelled"] || 0,
        total: this.tasks.filter((t) => t.status !== "cancelled").length,
        overdue: overdueTasks.length,
      },
      projects: {
        active: this.projects.filter((p) => p.status === "active").length,
      },
      habits: {
        completedToday: this.habits.filter((h) => h.recentLogs.some((l) => l.date === todayStr)).length,
        totalActive: this.habits.filter((h) => h.isActive).length,
      },
      notes: { total: this.notes.length },
      urgentTasks: this.tasks.filter(
        (t) => t.priority === "urgent" && t.status !== "done" && t.status !== "cancelled"
      ),
      upcomingDeadlines,
      notifications: {
        unread: this.notifications.filter((n) => !n.read).length,
      },
    };
  }
}

// Singleton
export const store = new MemoryStore();

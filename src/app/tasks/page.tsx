"use client";

import { Header } from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useFetch, useMutation } from "@/hooks/use-fetch";
import type { Task, Project, Label } from "@/types";
import {
  ListTodo, Plus, CheckCircle2, Circle, Clock, AlertTriangle, Loader2,
  Trash2, Columns3, List, Search, Timer, MessageSquare,
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TaskDetailModal } from "@/components/tasks/task-detail-modal";

const priorityConfig = {
  low: { label: "Düşük", color: "text-blue-400", bg: "bg-blue-500/15", icon: Circle, order: 3 },
  medium: { label: "Orta", color: "text-amber-400", bg: "bg-amber-500/15", icon: Clock, order: 2 },
  high: { label: "Yüksek", color: "text-orange-500", bg: "bg-orange-500/15", icon: AlertTriangle, order: 1 },
  urgent: { label: "Acil", color: "text-red-500", bg: "bg-red-500/15", icon: AlertTriangle, order: 0 },
};

const kanbanColumns = [
  { id: "todo", title: "Yapılacak", status: "todo" as const, color: "#94A3B8", icon: "📋" },
  { id: "in_progress", title: "Devam Ediyor", status: "in_progress" as const, color: "#3B82F6", icon: "🔨" },
  { id: "review", title: "İnceleme", status: "review" as const, color: "#8B5CF6", icon: "🔍" },
  { id: "done", title: "Tamamlandı", status: "done" as const, color: "#10B981", icon: "✅" },
];

type ViewMode = "kanban" | "list";

export default function TasksPage() {
  const { data: tasks, loading, refetch } = useFetch<Task[]>("/api/tasks");
  const { data: projects } = useFetch<Project[]>("/api/projects");
  const { data: labels } = useFetch<Label[]>("/api/labels");
  const { mutate: createTask, loading: creating } = useMutation<Task>("/api/tasks");
  const { mutate: updateTask } = useMutation<Task>("", "PATCH");
  const { mutate: deleteTask } = useMutation("", "DELETE");
  const { mutate: moveTask } = useMutation<Task>("", "PATCH");
  const { mutate: postComment } = useMutation("", "POST");
  const { mutate: postSubtask } = useMutation("", "POST");
  const { mutate: toggleSubtaskMut } = useMutation("", "PATCH");
  const { mutate: deleteSubtaskMut } = useMutation("", "DELETE");
  const { mutate: logTimeMut } = useMutation("", "POST");

  const [viewMode, setViewMode] = useState<ViewMode>("kanban");
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState<string>("medium");
  const [newProjectId, setNewProjectId] = useState<string>("");
  const [newDescription, setNewDescription] = useState("");
  const [newDueDate, setNewDueDate] = useState("");
  const [newLabels, setNewLabels] = useState<Label[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [draggedTaskId, setDraggedTaskId] = useState<number | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

  const handleAdd = async () => {
    if (!newTitle.trim()) return;
    await createTask({
      title: newTitle.trim(),
      description: newDescription.trim() || undefined,
      priority: newPriority,
      projectId: newProjectId ? parseInt(newProjectId) : undefined,
      dueDate: newDueDate || undefined,
      labels: newLabels,
    } as any);
    setNewTitle("");
    setNewDescription("");
    setNewDueDate("");
    setNewLabels([]);
    setShowForm(false);
    refetch();
  };

  const handleStatusChange = async (taskId: number, newStatus: string) => {
    await moveTask({ status: newStatus, order: 0 }, `/api/tasks/${taskId}/move`);
    refetch();
  };

  const handleDelete = async (id: number) => {
    await deleteTask(undefined, `/api/tasks/${id}`);
    refetch();
  };

  const handleUpdateTask = async (data: Partial<Task>) => {
    if (!selectedTask) return;
    await updateTask(data, `/api/tasks/${selectedTask.id}`);
    refetch();
  };

  const handleAddComment = async (text: string) => {
    if (!selectedTask) return;
    await postComment({ text }, `/api/tasks/${selectedTask.id}/comments`);
    refetch();
  };

  const handleAddSubtask = async (title: string) => {
    if (!selectedTask) return;
    await postSubtask({ title }, `/api/tasks/${selectedTask.id}/subtasks`);
    refetch();
  };

  const handleToggleSubtask = async (subtaskId: number) => {
    if (!selectedTask) return;
    await toggleSubtaskMut({}, `/api/tasks/${selectedTask.id}/subtasks/${subtaskId}`);
    refetch();
  };

  const handleDeleteSubtask = async (subtaskId: number) => {
    if (!selectedTask) return;
    await deleteSubtaskMut(undefined, `/api/tasks/${selectedTask.id}/subtasks/${subtaskId}`);
    refetch();
  };

  const handleLogTime = async (minutes: number) => {
    if (!selectedTask) return;
    await logTimeMut({ minutes }, `/api/tasks/${selectedTask.id}/time`);
    refetch();
  };

  // Drag & Drop
  const handleDragStart = (taskId: number) => setDraggedTaskId(taskId);
  const handleDragOver = (e: React.DragEvent, columnId: string) => { e.preventDefault(); setDragOverColumn(columnId); };
  const handleDragLeave = () => setDragOverColumn(null);
  const handleDrop = async (e: React.DragEvent, columnStatus: string) => {
    e.preventDefault();
    setDragOverColumn(null);
    if (draggedTaskId === null) return;
    await moveTask({ status: columnStatus, order: 0 }, `/api/tasks/${draggedTaskId}/move`);
    setDraggedTaskId(null);
    refetch();
  };
  const handleDragEnd = () => { setDraggedTaskId(null); setDragOverColumn(null); };

  // Filtering
  const allTasks = tasks || [];
  const filteredTasks = allTasks.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
    if (searchQuery && !t.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const getColumnTasks = (status: string) =>
    filteredTasks
      .filter((t) => t.status === status)
      .sort((a, b) => (priorityConfig[a.priority]?.order ?? 99) - (priorityConfig[b.priority]?.order ?? 99));

  const toggleLabel = (label: Label) => {
    if (newLabels.find((l) => l.id === label.id)) {
      setNewLabels(newLabels.filter((l) => l.id !== label.id));
    } else {
      setNewLabels([...newLabels, label]);
    }
  };

  // Keep selectedTask in sync
  const syncedSelectedTask = selectedTask ? allTasks.find((t) => t.id === selectedTask.id) || selectedTask : null;

  const overdueTasks = allTasks.filter(
    (t) => t.dueDate && t.dueDate < new Date().toISOString().split("T")[0] && t.status !== "done" && t.status !== "cancelled"
  );

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header />
      <main className={`mx-auto px-4 sm:px-6 py-6 ${viewMode === "kanban" ? "max-w-[1400px]" : "max-w-[900px]"}`}>
        {/* Page Header */}
        <motion.div className="mb-4 flex items-center justify-between flex-wrap gap-3" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-blue-500/20 to-indigo-500/20 p-2.5">
              <ListTodo className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Görev Yönetimi</h2>
              <div className="flex items-center gap-3 text-sm text-[var(--muted-foreground)]">
                <span>{allTasks.filter((t) => t.status !== "done" && t.status !== "cancelled").length} aktif</span>
                {overdueTasks.length > 0 && (
                  <span className="text-red-400 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" /> {overdueTasks.length} gecikmiş
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex bg-[var(--secondary)] rounded-lg p-0.5">
              <button onClick={() => setViewMode("kanban")} className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer ${viewMode === "kanban" ? "bg-[var(--card)] shadow-sm text-[var(--foreground)]" : "text-[var(--muted-foreground)]"}`}>
                <Columns3 className="h-3.5 w-3.5" /> Kanban
              </button>
              <button onClick={() => setViewMode("list")} className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer ${viewMode === "list" ? "bg-[var(--card)] shadow-sm text-[var(--foreground)]" : "text-[var(--muted-foreground)]"}`}>
                <List className="h-3.5 w-3.5" /> Liste
              </button>
            </div>
            <Button onClick={() => setShowForm(!showForm)} size="sm">
              <Plus className="h-4 w-4 mr-1.5" /> Yeni Görev
            </Button>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          {kanbanColumns.map((col) => {
            const count = allTasks.filter((t) => t.status === col.status).length;
            return (
              <div key={col.id} className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-2.5 text-center">
                <p className="text-lg font-bold" style={{ color: col.color }}>{count}</p>
                <p className="text-[10px] text-[var(--muted-foreground)]">{col.title}</p>
              </div>
            );
          })}
        </div>

        {/* Search & Filters */}
        <div className="flex gap-2 mb-4 flex-wrap items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--muted-foreground)]" />
            <Input placeholder="Görev ara..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="h-8 text-sm pl-8" />
          </div>
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="h-8 px-2 rounded-lg bg-[var(--secondary)] text-xs border border-[var(--border)] outline-none">
            <option value="all">Tüm Öncelikler</option>
            <option value="urgent">Acil</option>
            <option value="high">Yüksek</option>
            <option value="medium">Orta</option>
            <option value="low">Düşük</option>
          </select>
          {viewMode === "list" && (
            <div className="flex gap-1">
              {["all", "todo", "in_progress", "review", "done"].map((key) => {
                const statusLabels: Record<string, string> = { all: "Tümü", todo: "Yapılacak", in_progress: "Devam Eden", review: "İnceleme", done: "Tamamlanan" };
                return (
                  <button key={key} onClick={() => setStatusFilter(key)} className={`px-2.5 py-1 rounded-full text-[10px] font-medium transition-all cursor-pointer ${statusFilter === key ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "bg-[var(--secondary)] text-[var(--muted-foreground)]"}`}>
                    {statusLabels[key]}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* New Task Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-4 overflow-hidden">
              <Card>
                <CardContent className="p-4 space-y-3">
                  <Input placeholder="Görev başlığı..." value={newTitle} onChange={(e) => setNewTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAdd()} autoFocus />
                  <textarea placeholder="Açıklama (isteğe bağlı)..." value={newDescription} onChange={(e) => setNewDescription(e.target.value)} className="flex w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm placeholder:text-[var(--muted-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] min-h-[50px] resize-none" />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs text-[var(--muted-foreground)] mb-1 block">Öncelik</label>
                      <div className="flex gap-1">
                        {Object.entries(priorityConfig).map(([key, cfg]) => (
                          <button key={key} onClick={() => setNewPriority(key)} className={`flex-1 px-1.5 py-1.5 rounded-lg text-[10px] font-medium transition-all cursor-pointer ${newPriority === key ? `${cfg.bg} ${cfg.color}` : "bg-[var(--secondary)] text-[var(--muted-foreground)]"}`}>
                            {cfg.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-[var(--muted-foreground)] mb-1 block">Proje</label>
                      <select value={newProjectId} onChange={(e) => setNewProjectId(e.target.value)} className="w-full px-2 py-1.5 rounded-lg bg-[var(--secondary)] text-sm border border-[var(--border)] outline-none">
                        <option value="">Proje yok</option>
                        {(projects || []).map((p) => (<option key={p.id} value={p.id}>{p.name}</option>))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-[var(--muted-foreground)] mb-1 block">Son Tarih</label>
                      <Input type="date" value={newDueDate} onChange={(e) => setNewDueDate(e.target.value)} className="h-8 text-sm" />
                    </div>
                  </div>
                  {(labels || []).length > 0 && (
                    <div>
                      <label className="text-xs text-[var(--muted-foreground)] mb-1 block">Etiketler</label>
                      <div className="flex gap-1 flex-wrap">
                        {(labels || []).map((label) => (
                          <button key={label.id} onClick={() => toggleLabel(label)} className={`px-2 py-0.5 rounded-full text-[10px] font-medium transition-all cursor-pointer border ${newLabels.find((l) => l.id === label.id) ? "border-transparent text-white" : "border-[var(--border)] text-[var(--muted-foreground)]"}`} style={newLabels.find((l) => l.id === label.id) ? { backgroundColor: label.color } : {}}>
                            {label.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>İptal</Button>
                    <Button size="sm" onClick={handleAdd} disabled={creating || !newTitle.trim()}>
                      {creating && <Loader2 className="h-4 w-4 animate-spin mr-1.5" />} Oluştur
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading */}
        {loading ? (
          <div className={viewMode === "kanban" ? "grid grid-cols-4 gap-4" : "space-y-2"}>
            {[1, 2, 3, 4].map((i) => (<div key={i} className="h-48 rounded-xl bg-[var(--card)] border border-[var(--border)] shimmer" />))}
          </div>
        ) : viewMode === "kanban" ? (
          /* ═══════ KANBAN VIEW ═══════ */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {kanbanColumns.map((column) => {
              const columnTasks = getColumnTasks(column.status);
              const isOver = dragOverColumn === column.id;
              return (
                <div
                  key={column.id}
                  className={`bg-[var(--secondary)]/50 rounded-xl p-2 transition-colors min-h-[200px] ${isOver ? "ring-2 ring-[var(--primary)] bg-[var(--primary)]/5" : ""}`}
                  onDragOver={(e) => handleDragOver(e, column.id)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, column.status)}
                >
                  <div className="flex items-center justify-between px-2 py-1.5 mb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm">{column.icon}</span>
                      <span className="text-xs font-semibold">{column.title}</span>
                      <span className="text-[10px] bg-[var(--card)] px-1.5 py-0.5 rounded-full font-mono" style={{ color: column.color }}>{columnTasks.length}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {columnTasks.map((task) => {
                      const config = priorityConfig[task.priority];
                      const completedSubs = task.subtasks.filter((s) => s.completed).length;
                      const isOverdue = task.dueDate && task.dueDate < new Date().toISOString().split("T")[0] && task.status !== "done";
                      return (
                        <motion.div
                          key={task.id}
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: draggedTaskId === task.id ? 0.5 : 1, scale: 1 }}
                          className={`bg-[var(--card)] border border-[var(--border)] rounded-lg p-3 cursor-grab active:cursor-grabbing hover:border-[var(--primary)]/30 transition-all group ${isOverdue ? "border-red-500/30" : ""}`}
                          draggable
                          onDragStart={() => handleDragStart(task.id)}
                          onDragEnd={handleDragEnd}
                          onClick={() => setSelectedTask(task)}
                        >
                          <div className="flex items-center gap-1 mb-1.5 flex-wrap">
                            <span className={`text-[9px] font-bold uppercase ${config.color}`}>{config.label}</span>
                            {task.labels.slice(0, 2).map((l) => (
                              <span key={l.id} className="px-1.5 py-0 rounded text-[8px] font-medium text-white" style={{ backgroundColor: l.color }}>{l.name}</span>
                            ))}
                            {task.labels.length > 2 && <span className="text-[8px] text-[var(--muted-foreground)]">+{task.labels.length - 2}</span>}
                          </div>
                          <p className={`text-sm font-medium leading-snug mb-1.5 ${task.status === "done" ? "line-through opacity-60" : ""}`}>{task.title}</p>
                          {task.subtasks.length > 0 && (
                            <div className="flex items-center gap-1.5 mb-1.5">
                              <Progress value={(completedSubs / task.subtasks.length) * 100} className="h-1 flex-1" />
                              <span className="text-[9px] text-[var(--muted-foreground)] font-mono">{completedSubs}/{task.subtasks.length}</span>
                            </div>
                          )}
                          <div className="flex items-center justify-between text-[10px] text-[var(--muted-foreground)]">
                            <div className="flex items-center gap-2">
                              {task.projectName && (
                                <span className="flex items-center gap-0.5">
                                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: task.projectColor || "#6366f1" }} />{task.projectName}
                                </span>
                              )}
                              {task.dueDate && (
                                <span className={`flex items-center gap-0.5 ${isOverdue ? "text-red-400 font-semibold" : ""}`}>
                                  <Clock className="h-2.5 w-2.5" />{new Date(task.dueDate).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5">
                              {task.comments.length > 0 && (<span className="flex items-center gap-0.5"><MessageSquare className="h-2.5 w-2.5" /> {task.comments.length}</span>)}
                              {task.timeSpent != null && task.timeSpent > 0 && (<span className="flex items-center gap-0.5"><Timer className="h-2.5 w-2.5" />{Math.floor(task.timeSpent / 60)}s</span>)}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                    {columnTasks.length === 0 && <div className="text-center py-6 text-[10px] text-[var(--muted-foreground)]">Görev yok</div>}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ═══════ LIST VIEW ═══════ */
          <div className="space-y-1.5">
            {filteredTasks.filter((t) => statusFilter === "all" ? t.status !== "cancelled" : true).map((task, i) => {
              const config = priorityConfig[task.priority];
              const PriorityIcon = config.icon;
              const completedSubs = task.subtasks.filter((s) => s.completed).length;
              const isOverdue = task.dueDate && task.dueDate < new Date().toISOString().split("T")[0] && task.status !== "done";
              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className={`flex items-center gap-3 p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)]/30 transition-all group cursor-pointer ${isOverdue ? "border-red-500/20" : ""} ${task.status === "done" ? "opacity-50" : ""}`}
                  onClick={() => setSelectedTask(task)}
                >
                  <button onClick={(e) => { e.stopPropagation(); handleStatusChange(task.id, task.status === "done" ? "todo" : "done"); }} className="shrink-0 cursor-pointer">
                    {task.status === "done" ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <Circle className="h-5 w-5 text-[var(--muted-foreground)] group-hover:text-[var(--primary)] transition-colors" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${task.status === "done" ? "line-through" : ""}`}>{task.title}</p>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      {task.projectName && (<span className="text-[10px] text-[var(--muted-foreground)] flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: task.projectColor || "#6366f1" }} />{task.projectName}</span>)}
                      {task.dueDate && (<span className={`text-[10px] ${isOverdue ? "text-red-400 font-semibold" : "text-[var(--muted-foreground)]"}`}>{new Date(task.dueDate).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}</span>)}
                      {task.subtasks.length > 0 && (<span className="text-[10px] text-[var(--muted-foreground)] flex items-center gap-0.5"><CheckCircle2 className="h-2.5 w-2.5" /> {completedSubs}/{task.subtasks.length}</span>)}
                      {task.labels.slice(0, 3).map((l) => (<span key={l.id} className="px-1.5 py-0 rounded text-[8px] font-medium text-white" style={{ backgroundColor: l.color }}>{l.name}</span>))}
                    </div>
                  </div>
                  <Badge variant="outline" className={`text-[10px] ${config.color} shrink-0`}><PriorityIcon className="h-2.5 w-2.5 mr-0.5" />{config.label}</Badge>
                  {task.status !== "done" && (
                    <select value={task.status} onClick={(e) => e.stopPropagation()} onChange={(e) => handleStatusChange(task.id, e.target.value)} className="text-[10px] bg-[var(--secondary)] px-1.5 py-0.5 rounded border border-[var(--border)] outline-none shrink-0">
                      <option value="todo">Yapılacak</option>
                      <option value="in_progress">Devam Ediyor</option>
                      <option value="review">İnceleme</option>
                      <option value="done">Tamamlandı</option>
                    </select>
                  )}
                  <button onClick={(e) => { e.stopPropagation(); handleDelete(task.id); }} className="p-1.5 rounded-lg hover:bg-red-500/15 opacity-0 group-hover:opacity-100 transition-all cursor-pointer shrink-0">
                    <Trash2 className="h-3.5 w-3.5 text-red-400" />
                  </button>
                </motion.div>
              );
            })}
            {filteredTasks.length === 0 && (
              <div className="text-center py-12">
                <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-3 opacity-40" />
                <p className="text-lg font-medium text-[var(--muted-foreground)]">{searchQuery ? "Arama sonucu bulunamadı" : "Henüz görev eklenmedi"}</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Task Detail Modal */}
      <AnimatePresence>
        {syncedSelectedTask && (
          <TaskDetailModal
            task={syncedSelectedTask}
            onClose={() => setSelectedTask(null)}
            onUpdate={handleUpdateTask}
            onAddComment={handleAddComment}
            onAddSubtask={handleAddSubtask}
            onToggleSubtask={handleToggleSubtask}
            onDeleteSubtask={handleDeleteSubtask}
            onLogTime={handleLogTime}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

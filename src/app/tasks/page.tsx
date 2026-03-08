"use client";

import { Header } from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useFetch, useMutation } from "@/hooks/use-fetch";
import type { Task, Project } from "@/types";
import {
  ListTodo,
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  AlertTriangle,
  Loader2,
  Trash2,
  Filter,
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const priorityConfig = {
  low: { label: "Düşük", color: "text-blue-400", bg: "bg-blue-500/15", icon: Circle },
  medium: { label: "Orta", color: "text-amber-400", bg: "bg-amber-500/15", icon: Clock },
  high: { label: "Yüksek", color: "text-orange-500", bg: "bg-orange-500/15", icon: AlertTriangle },
  urgent: { label: "Acil", color: "text-red-500", bg: "bg-red-500/15", icon: AlertTriangle },
};

const statusLabels: Record<string, string> = {
  all: "Tümü",
  todo: "Yapılacak",
  in_progress: "Devam Eden",
  done: "Tamamlanan",
};

export default function TasksPage() {
  const { data: tasks, loading, refetch } = useFetch<Task[]>("/api/tasks");
  const { data: projects } = useFetch<Project[]>("/api/projects");
  const { mutate: createTask, loading: creating } = useMutation<Task>("/api/tasks");
  const { mutate: updateTask } = useMutation<Task>("", "PATCH");
  const { mutate: deleteTask } = useMutation("", "DELETE");

  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState<string>("medium");
  const [newProjectId, setNewProjectId] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState("all");

  const handleAdd = async () => {
    if (!newTitle.trim()) return;
    await createTask({
      title: newTitle.trim(),
      priority: newPriority,
      projectId: newProjectId ? parseInt(newProjectId) : undefined,
    });
    setNewTitle("");
    setShowForm(false);
    refetch();
  };

  const handleToggle = async (task: Task) => {
    const newStatus = task.status === "done" ? "todo" : "done";
    await updateTask({ status: newStatus }, `/api/tasks/${task.id}`);
    refetch();
  };

  const handleDelete = async (id: number) => {
    await deleteTask(undefined, `/api/tasks/${id}`);
    refetch();
  };

  const filteredTasks = (tasks || []).filter(
    (t) => statusFilter === "all" || t.status === statusFilter
  );

  const activeTasks = filteredTasks.filter(
    (t) => t.status !== "done" && t.status !== "cancelled"
  );
  const completedTasks = filteredTasks.filter((t) => t.status === "done");

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header />
      <main className="max-w-[900px] mx-auto px-4 sm:px-6 py-8">
        {/* Başlık */}
        <motion.div
          className="mb-6 flex items-center justify-between"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-blue-500/20 to-indigo-500/20 p-2.5">
              <ListTodo className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Görevlerim</h2>
              <p className="text-sm text-[var(--muted-foreground)]">
                {(tasks || []).filter((t) => t.status !== "done" && t.status !== "cancelled").length} aktif görev
              </p>
            </div>
          </div>
          <Button onClick={() => setShowForm(!showForm)} size="sm">
            <Plus className="h-4 w-4 mr-1.5" />
            Yeni Görev
          </Button>
        </motion.div>

        {/* Yeni Görev Formu */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <Card>
                <CardContent className="p-4 space-y-3">
                  <Input
                    placeholder="Görev başlığı..."
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                    autoFocus
                  />
                  <div className="flex gap-3 flex-wrap">
                    <div className="flex-1 min-w-[150px]">
                      <label className="text-xs text-[var(--muted-foreground)] mb-1 block">
                        Öncelik
                      </label>
                      <div className="flex gap-1">
                        {Object.entries(priorityConfig).map(([key, cfg]) => (
                          <button
                            key={key}
                            onClick={() => setNewPriority(key)}
                            className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                              newPriority === key
                                ? `${cfg.bg} ${cfg.color}`
                                : "bg-[var(--secondary)] text-[var(--muted-foreground)]"
                            }`}
                          >
                            {cfg.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    {(projects || []).length > 0 && (
                      <div className="min-w-[150px]">
                        <label className="text-xs text-[var(--muted-foreground)] mb-1 block">
                          Proje
                        </label>
                        <select
                          value={newProjectId}
                          onChange={(e) => setNewProjectId(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg bg-[var(--secondary)] text-sm border border-[var(--border)] outline-none"
                        >
                          <option value="">Proje seçin...</option>
                          {(projects || []).map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowForm(false)}
                    >
                      İptal
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleAdd}
                      disabled={creating || !newTitle.trim()}
                    >
                      {creating ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                      ) : null}
                      Ekle
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filtre */}
        <div className="flex gap-1 mb-4 flex-wrap">
          <Filter className="h-4 w-4 text-[var(--muted-foreground)] mr-1 mt-1.5" />
          {Object.entries(statusLabels).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setStatusFilter(key)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                statusFilter === key
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                  : "bg-[var(--secondary)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Görev Listesi */}
        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-14 rounded-xl bg-[var(--card)] border border-[var(--border)] shimmer"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {activeTasks.map((task, i) => {
              const config = priorityConfig[task.priority];
              const PriorityIcon = config.icon;
              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)]/30 transition-all group"
                >
                  <button
                    onClick={() => handleToggle(task)}
                    className="shrink-0 cursor-pointer"
                  >
                    <Circle className="h-5 w-5 text-[var(--muted-foreground)] group-hover:text-[var(--primary)] transition-colors" />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{task.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {task.projectName && (
                        <span className="text-[10px] text-[var(--muted-foreground)] flex items-center gap-1">
                          <span
                            className="h-1.5 w-1.5 rounded-full inline-block"
                            style={{ backgroundColor: task.projectColor || "#6366f1" }}
                          />
                          {task.projectName}
                        </span>
                      )}
                      {task.dueDate && (
                        <span className="text-[10px] text-[var(--muted-foreground)]">
                          {new Date(task.dueDate).toLocaleDateString("tr-TR")}
                        </span>
                      )}
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-[10px] ${config.color} shrink-0`}
                  >
                    <PriorityIcon className="h-2.5 w-2.5 mr-0.5" />
                    {config.label}
                  </Badge>
                  <button
                    onClick={() => handleDelete(task.id)}
                    className="p-1.5 rounded-lg hover:bg-red-500/15 opacity-0 group-hover:opacity-100 transition-all cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-400" />
                  </button>
                </motion.div>
              );
            })}

            {/* Tamamlanan Görevler */}
            {completedTasks.length > 0 && statusFilter !== "todo" && statusFilter !== "in_progress" && (
              <div className="mt-6">
                <p className="text-xs text-[var(--muted-foreground)] uppercase tracking-wider mb-2 px-1 font-medium">
                  Tamamlanan ({completedTasks.length})
                </p>
                {completedTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] opacity-50 hover:opacity-70 transition-all group mb-2"
                  >
                    <button
                      onClick={() => handleToggle(task)}
                      className="shrink-0 cursor-pointer"
                    >
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    </button>
                    <p className="text-sm line-through flex-1">{task.title}</p>
                    <button
                      onClick={() => handleDelete(task.id)}
                      className="p-1.5 rounded-lg hover:bg-red-500/15 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-400" />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}

            {filteredTasks.length === 0 && (
              <div className="text-center py-12">
                <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-3 opacity-40" />
                <p className="text-lg font-medium text-[var(--muted-foreground)]">
                  {statusFilter === "all"
                    ? "Henüz görev eklenmedi"
                    : "Bu kategoride görev yok"}
                </p>
                <p className="text-sm text-[var(--muted-foreground)] mt-1">
                  Yeni bir görev ekleyerek başlayın
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

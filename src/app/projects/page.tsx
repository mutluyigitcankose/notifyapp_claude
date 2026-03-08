"use client";

import { Header } from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useFetch, useMutation } from "@/hooks/use-fetch";
import type { Project, Task, Milestone } from "@/types";
import {
  FolderKanban, Plus, Loader2, Trash2, Calendar, CheckCircle2,
  Circle, Target, ChevronDown, ChevronUp, Clock, ListTodo,
  Flag, Milestone as MilestoneIcon,
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format, differenceInDays } from "date-fns";
import { tr } from "date-fns/locale";

const statusLabels: Record<string, { label: string; variant: "success" | "warning" | "outline" | "default" }> = {
  active: { label: "Aktif", variant: "success" },
  paused: { label: "Duraklatılmış", variant: "warning" },
  completed: { label: "Tamamlandı", variant: "default" },
  archived: { label: "Arşiv", variant: "outline" },
};

const projectColors = ["#6366F1", "#EC4899", "#10B981", "#F59E0B", "#3B82F6", "#8B5CF6", "#EF4444", "#06B6D4"];

export default function ProjectsPage() {
  const { data: projects, loading, refetch } = useFetch<Project[]>("/api/projects");
  const { data: tasks } = useFetch<Task[]>("/api/tasks");
  const { mutate: createProject, loading: creating } = useMutation<Project>("/api/projects");
  const { mutate: updateProject } = useMutation<Project>("", "PATCH");
  const { mutate: deleteProject } = useMutation("", "DELETE");
  const { mutate: createMilestone } = useMutation("", "POST");
  const { mutate: toggleMilestone } = useMutation("", "PATCH");
  const { mutate: deleteMilestone } = useMutation("", "DELETE");

  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newColor, setNewColor] = useState("#6366F1");
  const [newDeadline, setNewDeadline] = useState("");
  const [expandedProject, setExpandedProject] = useState<number | null>(null);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState("");
  const [newMilestoneDate, setNewMilestoneDate] = useState("");

  const handleAdd = async () => {
    if (!newName.trim()) return;
    await createProject({
      name: newName.trim(),
      description: newDesc.trim() || undefined,
      color: newColor,
      deadline: newDeadline || undefined,
    });
    setNewName(""); setNewDesc(""); setNewDeadline("");
    setShowForm(false);
    refetch();
  };

  const handleProgress = async (id: number, progress: number) => {
    await updateProject({ progress, status: progress >= 100 ? "completed" : "active" }, `/api/projects/${id}`);
    refetch();
  };

  const handleDelete = async (id: number) => {
    await deleteProject(undefined, `/api/projects/${id}`);
    refetch();
  };

  const handleStatusChange = async (id: number, status: string) => {
    await updateProject({ status } as any, `/api/projects/${id}`);
    refetch();
  };

  const handleAddMilestone = async (projectId: number) => {
    if (!newMilestoneTitle.trim()) return;
    await createMilestone(
      { title: newMilestoneTitle.trim(), dueDate: newMilestoneDate || undefined },
      `/api/projects/${projectId}/milestones`
    );
    setNewMilestoneTitle(""); setNewMilestoneDate("");
    refetch();
  };

  const handleToggleMilestone = async (projectId: number, milestoneId: number) => {
    await toggleMilestone({}, `/api/projects/${projectId}/milestones/${milestoneId}`);
    refetch();
  };

  const handleDeleteMilestone = async (projectId: number, milestoneId: number) => {
    await deleteMilestone(undefined, `/api/projects/${projectId}/milestones/${milestoneId}`);
    refetch();
  };

  const getProjectTasks = (projectId: number) => (tasks || []).filter((t) => t.projectId === projectId);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header />
      <main className="max-w-[1100px] mx-auto px-4 sm:px-6 py-6">
        <motion.div className="mb-6 flex items-center justify-between" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 p-2.5">
              <FolderKanban className="h-6 w-6 text-purple-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Projelerim</h2>
              <p className="text-sm text-[var(--muted-foreground)]">Proje yönetimi, milestone&apos;lar ve görev takibi</p>
            </div>
          </div>
          <Button onClick={() => setShowForm(!showForm)} size="sm">
            <Plus className="h-4 w-4 mr-1.5" /> Yeni Proje
          </Button>
        </motion.div>

        {/* New Project Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-6 overflow-hidden">
              <Card>
                <CardContent className="p-4 space-y-3">
                  <Input placeholder="Proje adı..." value={newName} onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAdd()} autoFocus />
                  <textarea placeholder="Açıklama (isteğe bağlı)..." value={newDesc} onChange={(e) => setNewDesc(e.target.value)} className="flex w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm placeholder:text-[var(--muted-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] min-h-[50px] resize-none" />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-[var(--muted-foreground)] mb-1.5 block">Renk</label>
                      <div className="flex gap-2">
                        {projectColors.map((color) => (
                          <button key={color} onClick={() => setNewColor(color)} className={`h-7 w-7 rounded-full cursor-pointer transition-transform ${newColor === color ? "ring-2 ring-offset-2 ring-[var(--primary)] ring-offset-[var(--card)] scale-110" : "hover:scale-105"}`} style={{ backgroundColor: color }} />
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-[var(--muted-foreground)] mb-1.5 block">Son Tarih</label>
                      <Input type="date" value={newDeadline} onChange={(e) => setNewDeadline(e.target.value)} className="h-8 text-sm" />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>İptal</Button>
                    <Button size="sm" onClick={handleAdd} disabled={creating || !newName.trim()}>
                      {creating && <Loader2 className="h-4 w-4 animate-spin mr-1.5" />} Oluştur
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Projects */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (<div key={i} className="h-40 rounded-xl bg-[var(--card)] border border-[var(--border)] shimmer" />))}
          </div>
        ) : (
          <div className="space-y-4">
            {(projects || []).map((project, i) => {
              const status = statusLabels[project.status] || statusLabels.active;
              const isExpanded = expandedProject === project.id;
              const projectTasks = getProjectTasks(project.id);
              const taskCounts = project.taskCounts || { todo: 0, inProgress: 0, done: 0 };
              const totalTasks = taskCounts.todo + taskCounts.inProgress + taskCounts.done;
              const completedMilestones = (project.milestones || []).filter((m) => m.completed).length;
              const daysLeft = project.deadline ? differenceInDays(new Date(project.deadline), new Date()) : null;

              return (
                <motion.div key={project.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                  <Card className="card-hover group relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1.5 h-full" style={{ backgroundColor: project.color }} />
                    <CardContent className="p-5 pl-6">
                      {/* Project Header */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-lg flex items-center justify-center text-white font-bold text-sm" style={{ backgroundColor: project.color }}>
                            {project.name.charAt(0)}
                          </div>
                          <div>
                            <h3 className="text-base font-semibold">{project.name}</h3>
                            {project.description && <p className="text-[10px] text-[var(--muted-foreground)] line-clamp-1 mt-0.5">{project.description}</p>}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Badge variant={status.variant} className="text-[10px]">{status.label}</Badge>
                          <select
                            value={project.status}
                            onChange={(e) => handleStatusChange(project.id, e.target.value)}
                            className="text-[10px] bg-[var(--secondary)] px-1.5 py-0.5 rounded border border-[var(--border)] outline-none opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <option value="active">Aktif</option>
                            <option value="paused">Duraklatılmış</option>
                            <option value="completed">Tamamlandı</option>
                            <option value="archived">Arşiv</option>
                          </select>
                          <button onClick={() => handleDelete(project.id)} className="p-1 rounded-lg hover:bg-red-500/15 opacity-0 group-hover:opacity-100 transition-all cursor-pointer">
                            <Trash2 className="h-3.5 w-3.5 text-red-400" />
                          </button>
                        </div>
                      </div>

                      {/* Progress */}
                      <div className="flex items-center gap-2 mb-2">
                        <Progress value={project.progress} className="flex-1 h-2" />
                        <span className="text-xs font-mono text-[var(--muted-foreground)] w-10 text-right">%{project.progress}</span>
                      </div>
                      <div className="flex gap-1 mb-3">
                        {[0, 25, 50, 75, 100].map((val) => (
                          <button key={val} onClick={() => handleProgress(project.id, val)} className={`flex-1 py-1 rounded text-[10px] font-medium transition-colors cursor-pointer ${project.progress >= val ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "bg-[var(--secondary)] text-[var(--muted-foreground)] hover:bg-[var(--accent)]"}`}>
                            %{val}
                          </button>
                        ))}
                      </div>

                      {/* Meta Info */}
                      <div className="flex items-center gap-4 text-[10px] text-[var(--muted-foreground)] mb-2 flex-wrap">
                        {totalTasks > 0 && (
                          <span className="flex items-center gap-1">
                            <ListTodo className="h-3 w-3" />
                            {taskCounts.done}/{totalTasks} görev
                          </span>
                        )}
                        {(project.milestones || []).length > 0 && (
                          <span className="flex items-center gap-1">
                            <Flag className="h-3 w-3" />
                            {completedMilestones}/{project.milestones.length} milestone
                          </span>
                        )}
                        {project.deadline && (
                          <span className={`flex items-center gap-1 ${daysLeft != null && daysLeft < 0 ? "text-red-400" : daysLeft != null && daysLeft <= 7 ? "text-amber-400" : ""}`}>
                            <Calendar className="h-3 w-3" />
                            {daysLeft != null && daysLeft < 0 ? `${Math.abs(daysLeft)} gün gecikmiş` : daysLeft != null ? `${daysLeft} gün kaldı` : ""}
                            {" · "}
                            {new Date(project.deadline).toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" })}
                          </span>
                        )}
                      </div>

                      {/* Task Status Bar */}
                      {totalTasks > 0 && (
                        <div className="flex h-1.5 rounded-full overflow-hidden bg-[var(--secondary)] mb-2">
                          <div className="bg-emerald-500 transition-all" style={{ width: `${(taskCounts.done / totalTasks) * 100}%` }} />
                          <div className="bg-blue-500 transition-all" style={{ width: `${(taskCounts.inProgress / totalTasks) * 100}%` }} />
                          <div className="bg-slate-400 transition-all" style={{ width: `${(taskCounts.todo / totalTasks) * 100}%` }} />
                        </div>
                      )}

                      {/* Expand/Collapse */}
                      <button
                        onClick={() => setExpandedProject(isExpanded ? null : project.id)}
                        className="flex items-center gap-1 text-[10px] text-[var(--primary)] hover:underline cursor-pointer mt-1"
                      >
                        {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                        {isExpanded ? "Daralt" : "Milestone'lar ve Görevler"}
                      </button>

                      {/* Expanded Section */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-3 pt-3 border-t border-[var(--border)] overflow-hidden"
                          >
                            {/* Milestones */}
                            <div className="mb-4">
                              <h4 className="text-xs font-semibold mb-2 flex items-center gap-1">
                                <Flag className="h-3 w-3 text-[var(--primary)]" /> Milestone&apos;lar
                              </h4>
                              <div className="space-y-1.5">
                                {(project.milestones || []).map((milestone) => (
                                  <div key={milestone.id} className="flex items-center gap-2 p-2 rounded-lg bg-[var(--secondary)] group/ms">
                                    <button onClick={() => handleToggleMilestone(project.id, milestone.id)} className="shrink-0 cursor-pointer">
                                      {milestone.completed ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <Circle className="h-4 w-4 text-[var(--muted-foreground)]" />}
                                    </button>
                                    <div className="flex-1 min-w-0">
                                      <p className={`text-xs font-medium ${milestone.completed ? "line-through text-[var(--muted-foreground)]" : ""}`}>{milestone.title}</p>
                                      {milestone.dueDate && (
                                        <p className="text-[9px] text-[var(--muted-foreground)]">
                                          {new Date(milestone.dueDate).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}
                                        </p>
                                      )}
                                    </div>
                                    <button onClick={() => handleDeleteMilestone(project.id, milestone.id)} className="p-1 rounded hover:bg-red-500/15 opacity-0 group-hover/ms:opacity-100 cursor-pointer transition-all">
                                      <Trash2 className="h-3 w-3 text-red-400" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                              <div className="flex gap-2 mt-2">
                                <Input placeholder="Yeni milestone..." value={newMilestoneTitle} onChange={(e) => setNewMilestoneTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAddMilestone(project.id)} className="h-7 text-xs" />
                                <Input type="date" value={newMilestoneDate} onChange={(e) => setNewMilestoneDate(e.target.value)} className="h-7 text-xs w-32" />
                                <Button size="sm" onClick={() => handleAddMilestone(project.id)} disabled={!newMilestoneTitle.trim()} className="h-7 px-2 text-xs">
                                  <Plus className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>

                            {/* Project Tasks */}
                            <div>
                              <h4 className="text-xs font-semibold mb-2 flex items-center gap-1">
                                <ListTodo className="h-3 w-3 text-[var(--primary)]" /> Proje Görevleri
                              </h4>
                              {projectTasks.length === 0 ? (
                                <p className="text-[10px] text-[var(--muted-foreground)] text-center py-3">Bu projede görev yok</p>
                              ) : (
                                <div className="space-y-1">
                                  {projectTasks.slice(0, 8).map((task) => {
                                    const priorityColors: Record<string, string> = { urgent: "text-red-400", high: "text-orange-400", medium: "text-amber-400", low: "text-blue-400" };
                                    return (
                                      <div key={task.id} className="flex items-center gap-2 text-xs p-1.5 rounded hover:bg-[var(--accent)] transition-colors">
                                        {task.status === "done" ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" /> : <Circle className="h-3.5 w-3.5 text-[var(--muted-foreground)] shrink-0" />}
                                        <span className={`flex-1 truncate ${task.status === "done" ? "line-through text-[var(--muted-foreground)]" : ""}`}>{task.title}</span>
                                        <span className={`text-[9px] font-medium ${priorityColors[task.priority] || ""}`}>{task.priority === "urgent" ? "Acil" : task.priority === "high" ? "Yüksek" : task.priority === "medium" ? "Orta" : "Düşük"}</span>
                                      </div>
                                    );
                                  })}
                                  {projectTasks.length > 8 && (
                                    <p className="text-[10px] text-[var(--muted-foreground)] text-center py-1">+{projectTasks.length - 8} daha</p>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Timeline */}
                            {project.startDate && project.deadline && (
                              <div className="mt-3 pt-3 border-t border-[var(--border)]">
                                <h4 className="text-xs font-semibold mb-2 flex items-center gap-1">
                                  <Clock className="h-3 w-3 text-[var(--primary)]" /> Zaman Çizelgesi
                                </h4>
                                <div className="relative">
                                  <div className="flex justify-between text-[9px] text-[var(--muted-foreground)] mb-1">
                                    <span>{new Date(project.startDate).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}</span>
                                    <span>{new Date(project.deadline).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}</span>
                                  </div>
                                  <div className="h-2 bg-[var(--secondary)] rounded-full overflow-hidden">
                                    {(() => {
                                      const start = new Date(project.startDate!).getTime();
                                      const end = new Date(project.deadline!).getTime();
                                      const now = Date.now();
                                      const elapsed = Math.min(Math.max(((now - start) / (end - start)) * 100, 0), 100);
                                      return <div className="h-full rounded-full transition-all" style={{ width: `${elapsed}%`, backgroundColor: project.color }} />;
                                    })()}
                                  </div>
                                  {/* Milestones on timeline */}
                                  <div className="relative h-3 mt-0.5">
                                    {(project.milestones || []).filter((m) => m.dueDate).map((m) => {
                                      const start = new Date(project.startDate!).getTime();
                                      const end = new Date(project.deadline!).getTime();
                                      const mDate = new Date(m.dueDate!).getTime();
                                      const pos = Math.min(Math.max(((mDate - start) / (end - start)) * 100, 0), 100);
                                      return (
                                        <div key={m.id} className="absolute -top-0.5" style={{ left: `${pos}%`, transform: "translateX(-50%)" }} title={m.title}>
                                          <div className={`h-3 w-3 rounded-full border-2 ${m.completed ? "bg-emerald-500 border-emerald-400" : "bg-[var(--card)] border-[var(--muted-foreground)]"}`} />
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}

            {(projects || []).length === 0 && (
              <div className="text-center py-12">
                <FolderKanban className="h-12 w-12 text-[var(--muted-foreground)] mx-auto mb-3 opacity-40" />
                <p className="text-lg font-medium text-[var(--muted-foreground)]">Henüz proje eklenmedi</p>
                <p className="text-sm text-[var(--muted-foreground)] mt-1">Yeni bir proje oluşturarak başlayın</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

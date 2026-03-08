"use client";

import type { Task, Subtask, Comment } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  X, CheckCircle2, Circle, Plus, Trash2, Clock, MessageSquare,
  AlertTriangle, Timer, CalendarDays, Tag, User, Send, Activity,
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";

const priorityConfig = {
  low: { label: "Düşük", color: "text-blue-400", bg: "bg-blue-500/15" },
  medium: { label: "Orta", color: "text-amber-400", bg: "bg-amber-500/15" },
  high: { label: "Yüksek", color: "text-orange-500", bg: "bg-orange-500/15" },
  urgent: { label: "Acil", color: "text-red-500", bg: "bg-red-500/15" },
};

const statusConfig: Record<string, { label: string; color: string }> = {
  todo: { label: "Yapılacak", color: "text-slate-400" },
  in_progress: { label: "Devam Ediyor", color: "text-blue-400" },
  review: { label: "İnceleme", color: "text-purple-400" },
  done: { label: "Tamamlandı", color: "text-emerald-400" },
  cancelled: { label: "İptal", color: "text-red-400" },
};

interface TaskDetailModalProps {
  task: Task;
  onClose: () => void;
  onUpdate: (data: Partial<Task>) => void;
  onAddComment: (text: string) => void;
  onAddSubtask: (title: string) => void;
  onToggleSubtask: (subtaskId: number) => void;
  onDeleteSubtask: (subtaskId: number) => void;
  onLogTime: (minutes: number) => void;
}

export function TaskDetailModal({
  task,
  onClose,
  onUpdate,
  onAddComment,
  onAddSubtask,
  onToggleSubtask,
  onDeleteSubtask,
  onLogTime,
}: TaskDetailModalProps) {
  const [newComment, setNewComment] = useState("");
  const [newSubtask, setNewSubtask] = useState("");
  const [logMinutes, setLogMinutes] = useState("");
  const [activeTab, setActiveTab] = useState<"details" | "comments" | "activity">("details");

  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
  const subtaskProgress = task.subtasks.length > 0 ? (completedSubtasks / task.subtasks.length) * 100 : 0;

  const timeProgress = task.timeEstimate && task.timeSpent
    ? Math.min((task.timeSpent / task.timeEstimate) * 100, 100)
    : 0;

  const formatMinutes = (m: number | null) => {
    if (!m) return "—";
    const h = Math.floor(m / 60);
    const min = m % 60;
    if (h === 0) return `${min}dk`;
    return min > 0 ? `${h}s ${min}dk` : `${h}s`;
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    onAddComment(newComment.trim());
    setNewComment("");
  };

  const handleAddSubtask = () => {
    if (!newSubtask.trim()) return;
    onAddSubtask(newSubtask.trim());
    setNewSubtask("");
  };

  const handleLogTime = () => {
    const mins = parseInt(logMinutes);
    if (!mins || mins <= 0) return;
    onLogTime(mins);
    setLogMinutes("");
  };

  const priority = priorityConfig[task.priority];
  const status = statusConfig[task.status] || statusConfig.todo;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <motion.div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-2xl mx-4"
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        style={{ scrollbarWidth: "thin" }}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-[var(--card)] border-b border-[var(--border)] p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <Badge className={`text-[10px] ${priority.bg} ${priority.color}`}>
                  {priority.label}
                </Badge>
                <Badge variant="outline" className={`text-[10px] ${status.color}`}>
                  {status.label}
                </Badge>
                {task.projectName && (
                  <Badge variant="outline" className="text-[10px]">
                    <span className="h-1.5 w-1.5 rounded-full inline-block mr-1" style={{ backgroundColor: task.projectColor || "#6366f1" }} />
                    {task.projectName}
                  </Badge>
                )}
              </div>
              <h2 className="text-lg font-bold">{task.title}</h2>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[var(--accent)] transition-colors cursor-pointer shrink-0">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1 px-4 pt-3 border-b border-[var(--border)]">
          {[
            { key: "details", label: "Detaylar", icon: Activity },
            { key: "comments", label: `Yorumlar (${task.comments.length})`, icon: MessageSquare },
            { key: "activity", label: "Geçmiş", icon: Clock },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-all cursor-pointer ${
                  activeTab === tab.key
                    ? "border-[var(--primary)] text-[var(--primary)]"
                    : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-4 space-y-4">
          {activeTab === "details" && (
            <>
              {/* Description */}
              {task.description && (
                <div>
                  <p className="text-xs font-medium text-[var(--muted-foreground)] mb-1">Açıklama</p>
                  <p className="text-sm leading-relaxed bg-[var(--secondary)] rounded-lg p-3">{task.description}</p>
                </div>
              )}

              {/* Meta Info Grid */}
              <div className="grid grid-cols-2 gap-3">
                {task.assignee && (
                  <div className="flex items-center gap-2 bg-[var(--secondary)] rounded-lg p-2.5">
                    <User className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                    <div>
                      <p className="text-[10px] text-[var(--muted-foreground)]">Atanan</p>
                      <p className="text-xs font-medium">{task.assignee}</p>
                    </div>
                  </div>
                )}
                {task.dueDate && (
                  <div className="flex items-center gap-2 bg-[var(--secondary)] rounded-lg p-2.5">
                    <CalendarDays className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                    <div>
                      <p className="text-[10px] text-[var(--muted-foreground)]">Son Tarih</p>
                      <p className="text-xs font-medium">
                        {new Date(task.dueDate).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Labels */}
              {task.labels.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-[var(--muted-foreground)] mb-1.5 flex items-center gap-1">
                    <Tag className="h-3 w-3" /> Etiketler
                  </p>
                  <div className="flex gap-1.5 flex-wrap">
                    {task.labels.map((label) => (
                      <span
                        key={label.id}
                        className="px-2 py-0.5 rounded-full text-[10px] font-medium text-white"
                        style={{ backgroundColor: label.color }}
                      >
                        {label.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Subtasks */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-medium text-[var(--muted-foreground)] flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    Alt Görevler ({completedSubtasks}/{task.subtasks.length})
                  </p>
                  {task.subtasks.length > 0 && (
                    <span className="text-[10px] text-[var(--muted-foreground)]">%{Math.round(subtaskProgress)}</span>
                  )}
                </div>
                {task.subtasks.length > 0 && (
                  <Progress value={subtaskProgress} className="h-1.5 mb-2" />
                )}
                <div className="space-y-1">
                  {task.subtasks.map((sub) => (
                    <div key={sub.id} className="flex items-center gap-2 group p-1.5 rounded-lg hover:bg-[var(--secondary)] transition-colors">
                      <button onClick={() => onToggleSubtask(sub.id)} className="shrink-0 cursor-pointer">
                        {sub.completed ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <Circle className="h-4 w-4 text-[var(--muted-foreground)]" />
                        )}
                      </button>
                      <span className={`text-sm flex-1 ${sub.completed ? "line-through text-[var(--muted-foreground)]" : ""}`}>
                        {sub.title}
                      </span>
                      <button
                        onClick={() => onDeleteSubtask(sub.id)}
                        className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-red-500/15 transition-all cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3 text-red-400" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 mt-2">
                  <Input
                    placeholder="Alt görev ekle..."
                    value={newSubtask}
                    onChange={(e) => setNewSubtask(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddSubtask()}
                    className="h-8 text-sm"
                  />
                  <Button size="sm" onClick={handleAddSubtask} disabled={!newSubtask.trim()} className="h-8 px-3">
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {/* Time Tracking */}
              <div>
                <p className="text-xs font-medium text-[var(--muted-foreground)] mb-2 flex items-center gap-1">
                  <Timer className="h-3 w-3" /> Süre Takibi
                </p>
                <div className="flex items-center gap-3 bg-[var(--secondary)] rounded-lg p-3">
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-1">
                      <span>Harcanan: <strong>{formatMinutes(task.timeSpent)}</strong></span>
                      <span>Tahmini: <strong>{formatMinutes(task.timeEstimate)}</strong></span>
                    </div>
                    {task.timeEstimate && <Progress value={timeProgress} className="h-1.5" />}
                  </div>
                </div>
                <div className="flex gap-2 mt-2">
                  <Input
                    type="number"
                    placeholder="Dakika..."
                    value={logMinutes}
                    onChange={(e) => setLogMinutes(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleLogTime()}
                    className="h-8 text-sm w-24"
                    min="1"
                  />
                  <div className="flex gap-1">
                    {[15, 30, 60].map((m) => (
                      <Button key={m} variant="outline" size="sm" onClick={() => onLogTime(m)} className="h-8 text-[10px] px-2">
                        +{m}dk
                      </Button>
                    ))}
                  </div>
                  <Button size="sm" onClick={handleLogTime} disabled={!logMinutes} className="h-8 px-3">
                    Kaydet
                  </Button>
                </div>
              </div>

              {/* Priority Change */}
              <div>
                <p className="text-xs font-medium text-[var(--muted-foreground)] mb-2">Öncelik Değiştir</p>
                <div className="flex gap-1">
                  {(Object.entries(priorityConfig) as [Task["priority"], typeof priorityConfig.low][]).map(([key, cfg]) => (
                    <button
                      key={key}
                      onClick={() => onUpdate({ priority: key })}
                      className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                        task.priority === key ? `${cfg.bg} ${cfg.color}` : "bg-[var(--secondary)] text-[var(--muted-foreground)]"
                      }`}
                    >
                      {cfg.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Status Change */}
              <div>
                <p className="text-xs font-medium text-[var(--muted-foreground)] mb-2">Durum Değiştir</p>
                <div className="flex gap-1 flex-wrap">
                  {(Object.entries(statusConfig) as [Task["status"], typeof statusConfig.todo][]).map(([key, cfg]) => (
                    <button
                      key={key}
                      onClick={() => onUpdate({ status: key })}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                        task.status === key
                          ? `bg-[var(--primary)] text-[var(--primary-foreground)]`
                          : "bg-[var(--secondary)] text-[var(--muted-foreground)]"
                      }`}
                    >
                      {cfg.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === "comments" && (
            <div className="space-y-3">
              {task.comments.length === 0 && (
                <p className="text-center text-sm text-[var(--muted-foreground)] py-6">Henüz yorum yok</p>
              )}
              {task.comments.map((comment) => (
                <div key={comment.id} className="bg-[var(--secondary)] rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="h-6 w-6 rounded-full bg-[var(--primary)] flex items-center justify-center text-[10px] font-bold text-white">
                      {comment.author.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-xs font-medium">{comment.author}</span>
                    <span className="text-[10px] text-[var(--muted-foreground)]">
                      {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true, locale: tr })}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed pl-8">{comment.text}</p>
                </div>
              ))}

              <div className="flex gap-2">
                <Input
                  placeholder="Yorum yaz..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddComment()}
                  className="h-9 text-sm"
                />
                <Button size="sm" onClick={handleAddComment} disabled={!newComment.trim()} className="h-9 px-3">
                  <Send className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}

          {activeTab === "activity" && (
            <div className="space-y-1">
              {task.activityLog.length === 0 && (
                <p className="text-center text-sm text-[var(--muted-foreground)] py-6">Aktivite geçmişi boş</p>
              )}
              {[...task.activityLog].reverse().map((log) => (
                <div key={log.id} className="flex items-start gap-2 py-2 border-b border-[var(--border)] last:border-0">
                  <div className="h-1.5 w-1.5 rounded-full bg-[var(--muted-foreground)] mt-2 shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs">{log.detail}</p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">
                      {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true, locale: tr })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

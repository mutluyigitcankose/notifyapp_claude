"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useFetch, useMutation } from "@/hooks/use-fetch";
import type { Task } from "@/types";
import {
  CheckCircle2,
  Circle,
  Clock,
  AlertTriangle,
  Plus,
  ListTodo,
  Loader2,
} from "lucide-react";
import { useState } from "react";

const priorityConfig = {
  low: { label: "Düşük", color: "text-blue-400", icon: Circle },
  medium: { label: "Orta", color: "text-amber-400", icon: Clock },
  high: { label: "Yüksek", color: "text-orange-500", icon: AlertTriangle },
  urgent: { label: "Acil", color: "text-red-500", icon: AlertTriangle },
};

export function TasksWidget() {
  const { data: tasks, loading, refetch } = useFetch<Task[]>("/api/tasks");
  const { mutate: createTask, loading: creating } = useMutation<Task>(
    "/api/tasks"
  );
  const { mutate: updateTask } = useMutation<Task>("", "PATCH");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [showInput, setShowInput] = useState(false);

  const handleAddTask = async () => {
    if (!newTaskTitle.trim()) return;
    const result = await createTask({ title: newTaskTitle.trim() });
    if (result) {
      setNewTaskTitle("");
      setShowInput(false);
      refetch();
    }
  };

  const handleToggleTask = async (task: Task) => {
    const newStatus = task.status === "done" ? "todo" : "done";
    await updateTask(
      { status: newStatus },
      `/api/tasks/${task.id}`
    );
    refetch();
  };

  if (loading) {
    return (
      <Card className="card-hover">
        <CardHeader>
          <CardTitle>Görevler</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  const activeTasks = (tasks || []).filter(
    (t) => t.status !== "done" && t.status !== "cancelled"
  );
  const completedToday = (tasks || []).filter(
    (t) =>
      t.status === "done" &&
      t.completedAt &&
      new Date(t.completedAt).toDateString() === new Date().toDateString()
  );

  return (
    <Card className="card-hover">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ListTodo className="h-4 w-4" />
            <span>Görevler</span>
            <Badge variant="outline">{activeTasks.length}</Badge>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowInput(!showInput)}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Add new task */}
        {showInput && (
          <div className="flex gap-2 mb-3">
            <Input
              placeholder="Yeni görev ekle..."
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
              autoFocus
            />
            <Button
              size="sm"
              onClick={handleAddTask}
              disabled={creating || !newTaskTitle.trim()}
            >
              {creating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Ekle"
              )}
            </Button>
          </div>
        )}

        {/* Task list */}
        <div className="space-y-1 max-h-[320px] overflow-y-auto">
          {activeTasks.slice(0, 8).map((task) => {
            const config = priorityConfig[task.priority];
            const PriorityIcon = config.icon;

            return (
              <div
                key={task.id}
                className="flex items-center gap-2 p-2 rounded-lg hover:bg-[var(--accent)] transition-colors group"
              >
                <button
                  onClick={() => handleToggleTask(task)}
                  className="shrink-0 cursor-pointer"
                >
                  <Circle className="h-4 w-4 text-[var(--muted-foreground)] group-hover:text-[var(--primary)] transition-colors" />
                </button>
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{task.title}</p>
                  {task.projectName && (
                    <p className="text-[10px] text-[var(--muted-foreground)]">
                      <span
                        className="inline-block h-1.5 w-1.5 rounded-full mr-1"
                        style={{ backgroundColor: task.projectColor || "#6366f1" }}
                      />
                      {task.projectName}
                    </p>
                  )}
                </div>
                <PriorityIcon className={`h-3 w-3 shrink-0 ${config.color}`} />
              </div>
            );
          })}

          {completedToday.length > 0 && (
            <div className="pt-2 mt-2 border-t border-[var(--border)]">
              <p className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-wider mb-1 px-2">
                Bugün Tamamlanan ({completedToday.length})
              </p>
              {completedToday.slice(0, 3).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-2 p-2 rounded-lg opacity-60"
                >
                  <button
                    onClick={() => handleToggleTask(task)}
                    className="shrink-0 cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  </button>
                  <p className="text-sm line-through truncate">{task.title}</p>
                </div>
              ))}
            </div>
          )}

          {activeTasks.length === 0 && !showInput && (
            <div className="text-center py-6">
              <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
              <p className="text-sm text-[var(--muted-foreground)]">
                Tüm görevler tamamlandı!
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

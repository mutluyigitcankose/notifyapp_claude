"use client";

import { Header } from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useFetch } from "@/hooks/use-fetch";
import type { DashboardStats, Task, Habit } from "@/types";
import {
  BarChart3,
  TrendingUp,
  CheckCircle2,
  Target,
  Flame,
  Calendar,
  Award,
  Zap,
} from "lucide-react";
import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.4, ease: "easeOut" as const },
  }),
};

function MiniBar({
  value,
  max,
  color,
}: {
  value: number;
  max: number;
  color: string;
}) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div className="h-2 bg-[var(--secondary)] rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-700 ${color}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export default function AnalyticsPage() {
  const { data: stats } = useFetch<DashboardStats>("/api/dashboard");
  const { data: tasks } = useFetch<Task[]>("/api/tasks");
  const { data: habits } = useFetch<Habit[]>("/api/habits");

  const completedTasks = (tasks || []).filter((t) => t.status === "done");
  const activeTasks = (tasks || []).filter(
    (t) => t.status !== "done" && t.status !== "cancelled"
  );
  const urgentTasks = activeTasks.filter((t) => t.priority === "urgent");
  const highTasks = activeTasks.filter((t) => t.priority === "high");

  // Alışkanlık istatistikleri
  const activeHabits = (habits || []).filter((h) => h.isActive);
  const todayCompleted = activeHabits.filter((h) => h.todayCompleted).length;
  const habitRate =
    activeHabits.length > 0
      ? Math.round((todayCompleted / activeHabits.length) * 100)
      : 0;

  // Öncelik dağılımı
  const priorityDist = {
    urgent: activeTasks.filter((t) => t.priority === "urgent").length,
    high: activeTasks.filter((t) => t.priority === "high").length,
    medium: activeTasks.filter((t) => t.priority === "medium").length,
    low: activeTasks.filter((t) => t.priority === "low").length,
  };

  // Durum dağılımı
  const statusDist = {
    todo: (tasks || []).filter((t) => t.status === "todo").length,
    in_progress: (tasks || []).filter((t) => t.status === "in_progress").length,
    review: (tasks || []).filter((t) => t.status === "review").length,
    done: completedTasks.length,
    cancelled: (tasks || []).filter((t) => t.status === "cancelled").length,
  };

  // Time tracking stats
  const totalTimeSpent = (tasks || []).reduce((sum, t) => sum + (t.timeSpent || 0), 0);
  const totalTimeEstimate = (tasks || []).reduce((sum, t) => sum + (t.timeEstimate || 0), 0);
  const overdueTasks = activeTasks.filter((t) => t.dueDate && t.dueDate < new Date().toISOString().split("T")[0]);

  const totalTasks = (tasks || []).length;
  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header />
      <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8">
        <motion.div
          className="mb-8"
          initial="hidden"
          animate="visible"
          custom={0}
          variants={fadeUp}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 p-2.5">
              <BarChart3 className="h-6 w-6 text-violet-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Analitik</h2>
              <p className="text-sm text-[var(--muted-foreground)]">
                Verimlilik ve ilerleme istatistiklerin
              </p>
            </div>
          </div>
        </motion.div>

        {/* Özet Kartları */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            {
              label: "Tamamlanma Oranı",
              value: `%${completionRate}`,
              sub: `${completedTasks.length}/${totalTasks} görev`,
              icon: TrendingUp,
              iconColor: "text-emerald-400",
              bg: "bg-emerald-500/15",
            },
            {
              label: "Aktif Görev",
              value: activeTasks.length,
              sub: `${urgentTasks.length} acil`,
              icon: Zap,
              iconColor: "text-amber-400",
              bg: "bg-amber-500/15",
            },
            {
              label: "Bugünkü Alışkanlık",
              value: `%${habitRate}`,
              sub: `${todayCompleted}/${activeHabits.length} tamamlandı`,
              icon: Target,
              iconColor: "text-blue-400",
              bg: "bg-blue-500/15",
            },
            {
              label: "Verimlilik Skoru",
              value: Math.round(completionRate * 0.5 + habitRate * 0.5),
              sub: "genel performans",
              icon: Award,
              iconColor: "text-purple-400",
              bg: "bg-purple-500/15",
            },
          ].map((item, i) => (
            <motion.div
              key={item.label}
              initial="hidden"
              animate="visible"
              custom={i + 1}
              variants={fadeUp}
            >
              <Card className="card-hover">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className={`rounded-xl p-2 ${item.bg}`}>
                      <item.icon className={`h-5 w-5 ${item.iconColor}`} />
                    </div>
                  </div>
                  <p className="text-2xl font-bold">{item.value}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {item.label}
                  </p>
                  <p className="text-[10px] text-[var(--muted-foreground)] mt-0.5">
                    {item.sub}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Görev Öncelik Dağılımı */}
          <motion.div
            initial="hidden"
            animate="visible"
            custom={5}
            variants={fadeUp}
          >
            <Card className="card-hover">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Zap className="h-4 w-4 text-amber-400" />
                  Görev Öncelik Dağılımı
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  {
                    label: "Acil",
                    value: priorityDist.urgent,
                    color: "bg-red-500",
                    dotColor: "bg-red-500",
                  },
                  {
                    label: "Yüksek",
                    value: priorityDist.high,
                    color: "bg-orange-500",
                    dotColor: "bg-orange-500",
                  },
                  {
                    label: "Orta",
                    value: priorityDist.medium,
                    color: "bg-amber-500",
                    dotColor: "bg-amber-500",
                  },
                  {
                    label: "Düşük",
                    value: priorityDist.low,
                    color: "bg-blue-500",
                    dotColor: "bg-blue-500",
                  },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <div
                          className={`h-2.5 w-2.5 rounded-full ${item.dotColor}`}
                        />
                        <span className="text-sm">{item.label}</span>
                      </div>
                      <span className="text-sm font-mono font-medium">
                        {item.value}
                      </span>
                    </div>
                    <MiniBar
                      value={item.value}
                      max={Math.max(
                        priorityDist.urgent,
                        priorityDist.high,
                        priorityDist.medium,
                        priorityDist.low,
                        1
                      )}
                      color={item.color}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          {/* Görev Durum Dağılımı */}
          <motion.div
            initial="hidden"
            animate="visible"
            custom={6}
            variants={fadeUp}
          >
            <Card className="card-hover">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Görev Durum Dağılımı
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  {
                    label: "Yapılacak",
                    value: statusDist.todo,
                    color: "bg-slate-400",
                    dotColor: "bg-slate-400",
                  },
                  {
                    label: "Devam Eden",
                    value: statusDist.in_progress,
                    color: "bg-blue-500",
                    dotColor: "bg-blue-500",
                  },
                  {
                    label: "İnceleme",
                    value: statusDist.review,
                    color: "bg-purple-500",
                    dotColor: "bg-purple-500",
                  },
                  {
                    label: "Tamamlanan",
                    value: statusDist.done,
                    color: "bg-emerald-500",
                    dotColor: "bg-emerald-500",
                  },
                  {
                    label: "İptal",
                    value: statusDist.cancelled,
                    color: "bg-red-400",
                    dotColor: "bg-red-400",
                  },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <div
                          className={`h-2.5 w-2.5 rounded-full ${item.dotColor}`}
                        />
                        <span className="text-sm">{item.label}</span>
                      </div>
                      <span className="text-sm font-mono font-medium">
                        {item.value}
                      </span>
                    </div>
                    <MiniBar
                      value={item.value}
                      max={totalTasks || 1}
                      color={item.color}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          {/* Alışkanlık Durumu */}
          <motion.div
            initial="hidden"
            animate="visible"
            custom={7}
            variants={fadeUp}
          >
            <Card className="card-hover">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Flame className="h-4 w-4 text-orange-400" />
                  Alışkanlık Durumu
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {activeHabits.map((habit) => {
                    const streak = habit.recentLogs
                      .sort(
                        (a, b) =>
                          new Date(b.date).getTime() -
                          new Date(a.date).getTime()
                      )
                      .reduce((count, log, i) => {
                        const today = new Date();
                        const logDate = new Date(log.date);
                        const diff = Math.floor(
                          (today.getTime() - logDate.getTime()) /
                            (1000 * 60 * 60 * 24)
                        );
                        if (diff === i || (i === 0 && diff <= 1))
                          return count + 1;
                        return count;
                      }, 0);

                    return (
                      <div
                        key={habit.id}
                        className="flex items-center justify-between p-2 rounded-lg hover:bg-[var(--accent)] transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: habit.color }}
                          />
                          <span className="text-sm">{habit.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-4">
                            {/* Son 7 gün */}
                            <div className="flex gap-0.5">
                              {Array.from({ length: 7 }, (_, i) => {
                                const date = new Date();
                                date.setDate(date.getDate() - (6 - i));
                                const dateStr = date
                                  .toISOString()
                                  .split("T")[0];
                                const completed = habit.recentLogs.some(
                                  (l) => l.date === dateStr
                                );
                                return (
                                  <div
                                    key={i}
                                    className={`h-3 w-3 rounded-sm transition-colors ${
                                      completed
                                        ? "bg-emerald-500"
                                        : "bg-[var(--secondary)]"
                                    }`}
                                    title={dateStr}
                                  />
                                );
                              })}
                            </div>
                          </div>
                          {streak > 1 && (
                            <div className="flex items-center gap-0.5 text-xs text-amber-500">
                              <Flame className="h-3 w-3" />
                              <span>{streak}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {activeHabits.length === 0 && (
                    <p className="text-sm text-[var(--muted-foreground)] text-center py-4">
                      Henüz alışkanlık eklenmedi
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Acil Görevler */}
          <motion.div
            initial="hidden"
            animate="visible"
            custom={8}
            variants={fadeUp}
          >
            <Card className="card-hover">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-red-400" />
                  Acil ve Yaklaşan Görevler
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {[...urgentTasks, ...highTasks].slice(0, 6).map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between p-2.5 rounded-lg border border-[var(--border)] hover:bg-[var(--accent)] transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className={`h-2 w-2 rounded-full shrink-0 ${
                            task.priority === "urgent"
                              ? "bg-red-500 animate-pulse"
                              : "bg-orange-500"
                          }`}
                        />
                        <span className="text-sm truncate">{task.title}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-2">
                        {task.projectName && (
                          <span className="text-[10px] text-[var(--muted-foreground)] bg-[var(--secondary)] px-1.5 py-0.5 rounded">
                            {task.projectName}
                          </span>
                        )}
                        {task.dueDate && (
                          <span className="text-[10px] text-[var(--muted-foreground)]">
                            {new Date(task.dueDate).toLocaleDateString("tr-TR", {
                              day: "numeric",
                              month: "short",
                            })}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                  {urgentTasks.length === 0 && highTasks.length === 0 && (
                    <div className="text-center py-6">
                      <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
                      <p className="text-sm text-[var(--muted-foreground)]">
                        Acil görev yok, harika!
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
}

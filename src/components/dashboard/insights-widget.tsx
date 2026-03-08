"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useFetch } from "@/hooks/use-fetch";
import type { Task, Habit, DashboardStats } from "@/types";
import {
  Brain, TrendingUp, AlertTriangle, CheckCircle2, Clock, Flame,
  Lightbulb, ArrowRight, Target, Zap, Calendar,
} from "lucide-react";
import { useMemo } from "react";
import Link from "next/link";

interface Insight {
  id: string;
  icon: typeof Brain;
  iconColor: string;
  iconBg: string;
  title: string;
  description: string;
  type: "warning" | "success" | "tip" | "info";
  link?: string;
  linkText?: string;
}

export function InsightsWidget() {
  const { data: stats } = useFetch<DashboardStats>("/api/dashboard");
  const { data: tasks } = useFetch<Task[]>("/api/tasks");
  const { data: habits } = useFetch<Habit[]>("/api/habits");

  const insights = useMemo<Insight[]>(() => {
    if (!tasks || !habits || !stats) return [];

    const allInsights: Insight[] = [];
    const today = new Date().toISOString().split("T")[0];

    // 1. Overdue tasks warning
    const overdueTasks = tasks.filter(
      (t) => t.dueDate && t.dueDate < today && t.status !== "done" && t.status !== "cancelled"
    );
    if (overdueTasks.length > 0) {
      allInsights.push({
        id: "overdue",
        icon: AlertTriangle,
        iconColor: "text-red-400",
        iconBg: "bg-red-500/15",
        title: `${overdueTasks.length} gecikmiş görev var`,
        description: `"${overdueTasks[0].title}" ${overdueTasks.length > 1 ? `ve ${overdueTasks.length - 1} diğer görev` : ""} son tarihini geçti.`,
        type: "warning",
        link: "/tasks",
        linkText: "Görevlere git",
      });
    }

    // 2. High productivity day
    const completedToday = tasks.filter(
      (t) => t.completedAt && t.completedAt.split("T")[0] === today
    );
    if (completedToday.length >= 3) {
      allInsights.push({
        id: "productive-day",
        icon: Zap,
        iconColor: "text-amber-400",
        iconBg: "bg-amber-500/15",
        title: "Harika bir gün geçiriyorsun!",
        description: `Bugün ${completedToday.length} görev tamamladın. Devam et!`,
        type: "success",
      });
    }

    // 3. Habit streak warning
    const habitsWithBrokenStreak = habits.filter((h) => {
      if (!h.isActive) return false;
      const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split("T")[0];
      const hasYesterday = h.recentLogs.some((l) => l.date === yesterdayStr);
      const hasToday = h.todayCompleted;
      return hasYesterday && !hasToday;
    });
    if (habitsWithBrokenStreak.length > 0) {
      allInsights.push({
        id: "habit-streak",
        icon: Flame,
        iconColor: "text-orange-400",
        iconBg: "bg-orange-500/15",
        title: "Serilerin kırılmak üzere!",
        description: `"${habitsWithBrokenStreak[0].name}" alışkanlığını bugün henüz tamamlamadın.`,
        type: "warning",
        link: "/habits",
        linkText: "Alışkanlıklara git",
      });
    }

    // 4. All habits completed
    const activeHabits = habits.filter((h) => h.isActive);
    const allHabitsCompleted = activeHabits.length > 0 && activeHabits.every((h) => h.todayCompleted);
    if (allHabitsCompleted) {
      allInsights.push({
        id: "all-habits",
        icon: Target,
        iconColor: "text-emerald-400",
        iconBg: "bg-emerald-500/15",
        title: "Tüm alışkanlıklar tamamlandı!",
        description: `Bugün ${activeHabits.length} alışkanlığının hepsini yerine getirdin.`,
        type: "success",
      });
    }

    // 5. Upcoming deadline
    const upcomingDeadlines = tasks
      .filter((t) => t.dueDate && t.dueDate >= today && t.dueDate <= new Date(Date.now() + 2 * 86400000).toISOString().split("T")[0] && t.status !== "done" && t.status !== "cancelled")
      .sort((a, b) => (a.dueDate || "").localeCompare(b.dueDate || ""));
    if (upcomingDeadlines.length > 0 && !overdueTasks.length) {
      allInsights.push({
        id: "deadline",
        icon: Calendar,
        iconColor: "text-blue-400",
        iconBg: "bg-blue-500/15",
        title: "Yaklaşan son tarih",
        description: `"${upcomingDeadlines[0].title}" — ${upcomingDeadlines[0].dueDate === today ? "bugün" : "yarın"} bitiyor.`,
        type: "info",
        link: "/tasks",
        linkText: "Detay",
      });
    }

    // 6. Time tracking insight
    const totalTimeToday = tasks
      .filter((t) => t.completedAt && t.completedAt.split("T")[0] === today)
      .reduce((sum, t) => sum + (t.timeSpent || 0), 0);
    if (totalTimeToday > 120) {
      const hours = Math.floor(totalTimeToday / 60);
      allInsights.push({
        id: "time-tracked",
        icon: Clock,
        iconColor: "text-purple-400",
        iconBg: "bg-purple-500/15",
        title: `Bugün ${hours}+ saat çalıştın`,
        description: "Mola vermeyi unutma! Sağlıklı çalışma dengesi önemli.",
        type: "tip",
      });
    }

    // 7. No urgent tasks — relaxed tip
    const urgentActive = tasks.filter(
      (t) => t.priority === "urgent" && t.status !== "done" && t.status !== "cancelled"
    );
    if (urgentActive.length === 0 && allInsights.length < 2) {
      allInsights.push({
        id: "no-urgent",
        icon: Lightbulb,
        iconColor: "text-teal-400",
        iconBg: "bg-teal-500/15",
        title: "Acil görev yok",
        description: "Stratejik görevlere odaklanmak için ideal bir zaman.",
        type: "tip",
        link: "/focus",
        linkText: "Odak modunu başlat",
      });
    }

    // 8. Review tasks waiting
    const reviewTasks = tasks.filter((t) => t.status === "review");
    if (reviewTasks.length > 0) {
      allInsights.push({
        id: "review",
        icon: CheckCircle2,
        iconColor: "text-purple-400",
        iconBg: "bg-purple-500/15",
        title: `${reviewTasks.length} görev inceleme bekliyor`,
        description: `"${reviewTasks[0].title}" incelemeye hazır.`,
        type: "info",
        link: "/tasks",
        linkText: "İncele",
      });
    }

    return allInsights.slice(0, 4);
  }, [tasks, habits, stats]);

  // Productivity Score
  const productivityScore = useMemo(() => {
    if (!tasks || !habits) return 0;
    const today = new Date().toISOString().split("T")[0];

    const completedToday = tasks.filter((t) => t.completedAt && t.completedAt.split("T")[0] === today).length;
    const activeHabits = habits.filter((h) => h.isActive);
    const habitsCompleted = activeHabits.filter((h) => h.todayCompleted).length;
    const totalActive = tasks.filter((t) => t.status !== "done" && t.status !== "cancelled").length;
    const overdue = tasks.filter((t) => t.dueDate && t.dueDate < today && t.status !== "done" && t.status !== "cancelled").length;

    let score = 50; // base
    score += completedToday * 8; // reward completed tasks
    if (activeHabits.length > 0) score += (habitsCompleted / activeHabits.length) * 25;
    score -= overdue * 5; // penalize overdue
    if (totalActive < 5) score += 5; // manageable workload bonus

    return Math.max(0, Math.min(100, Math.round(score)));
  }, [tasks, habits]);

  const scoreColor = productivityScore >= 75 ? "text-emerald-400" : productivityScore >= 50 ? "text-amber-400" : "text-red-400";
  const scoreLabel = productivityScore >= 75 ? "Harika" : productivityScore >= 50 ? "İyi" : "Geliştirilebilir";

  if (insights.length === 0 && !tasks) return null;

  return (
    <Card className="card-hover">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-violet-400" />
            <span>Akıllı Öneriler</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-[var(--muted-foreground)]">Skor:</span>
              <span className={`text-sm font-bold ${scoreColor}`}>{productivityScore}</span>
            </div>
            <Badge variant="outline" className={`text-[9px] ${scoreColor}`}>{scoreLabel}</Badge>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Productivity Score Bar */}
        <div className="mb-3">
          <Progress value={productivityScore} className="h-1.5" />
        </div>

        {/* Insights */}
        <div className="space-y-2">
          {insights.map((insight) => {
            const Icon = insight.icon;
            return (
              <div
                key={insight.id}
                className={`flex items-start gap-2.5 p-2.5 rounded-lg border transition-colors ${
                  insight.type === "warning"
                    ? "border-amber-500/20 bg-amber-500/5"
                    : insight.type === "success"
                    ? "border-emerald-500/20 bg-emerald-500/5"
                    : "border-[var(--border)] bg-[var(--secondary)]/50"
                }`}
              >
                <div className={`rounded-md p-1 ${insight.iconBg} shrink-0 mt-0.5`}>
                  <Icon className={`h-3.5 w-3.5 ${insight.iconColor}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium leading-snug">{insight.title}</p>
                  <p className="text-[10px] text-[var(--muted-foreground)] mt-0.5">{insight.description}</p>
                </div>
                {insight.link && (
                  <Link
                    href={insight.link}
                    className="text-[10px] text-[var(--primary)] hover:underline shrink-0 flex items-center gap-0.5 mt-0.5"
                  >
                    {insight.linkText} <ArrowRight className="h-2.5 w-2.5" />
                  </Link>
                )}
              </div>
            );
          })}

          {insights.length === 0 && (
            <div className="text-center py-4">
              <Lightbulb className="h-6 w-6 text-[var(--muted-foreground)] mx-auto mb-1 opacity-30" />
              <p className="text-[10px] text-[var(--muted-foreground)]">Veriler yükleniyor...</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

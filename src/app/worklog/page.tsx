"use client";

import { useState, useMemo } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useFetch } from "@/hooks/use-fetch";
import type { Task, Habit } from "@/types";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  Target,
  TrendingUp,
  Calendar,
  Flame,
  Zap,
  BarChart3,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  format,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  addWeeks,
  subWeeks,
} from "date-fns";
import { tr } from "date-fns/locale";
import { formatDistanceToNow } from "date-fns";

// ── Animation Variants ──────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: "easeOut" as const },
  }),
};

// ── Day Labels ──────────────────────────────────────────────────────────
const DAY_LABELS = ["Pzt", "Sal", "\u00c7ar", "Per", "Cum", "Cmt", "Paz"];

// ── Bar Colors ──────────────────────────────────────────────────────────
const BAR_COLORS = [
  "from-indigo-500 to-blue-500",
  "from-blue-500 to-cyan-500",
  "from-cyan-500 to-teal-500",
  "from-teal-500 to-emerald-500",
  "from-emerald-500 to-green-500",
  "from-green-500 to-lime-500",
  "from-lime-500 to-yellow-500",
];

// ── Activity Icons ──────────────────────────────────────────────────────
function getActivityIcon(action: string) {
  switch (action) {
    case "created":
      return <Zap className="h-3.5 w-3.5 text-blue-400" />;
    case "status_changed":
      return <Activity className="h-3.5 w-3.5 text-purple-400" />;
    case "subtask_completed":
      return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />;
    case "comment_added":
      return <Target className="h-3.5 w-3.5 text-amber-400" />;
    case "priority_changed":
      return <Flame className="h-3.5 w-3.5 text-orange-400" />;
    default:
      return <Activity className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />;
  }
}

// ── Helper: Minutes to display string ───────────────────────────────────
function formatMinutes(mins: number): string {
  if (mins < 60) return `${mins}dk`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}sa ${m}dk` : `${h}sa`;
}

// ────────────────────────────────────────────────────────────────────────
// Page Component
// ────────────────────────────────────────────────────────────────────────
export default function WorklogPage() {
  const [weekOffset, setWeekOffset] = useState(0);

  const { data: tasks } = useFetch<Task[]>("/api/tasks");
  const { data: habits } = useFetch<Habit[]>("/api/habits");

  // ── Current week range ────────────────────────────────────────────────
  const currentWeekStart = useMemo(() => {
    const base = weekOffset === 0 ? new Date() : addWeeks(new Date(), weekOffset);
    return startOfWeek(base, { weekStartsOn: 1 });
  }, [weekOffset]);

  const currentWeekEnd = useMemo(
    () => endOfWeek(currentWeekStart, { weekStartsOn: 1 }),
    [currentWeekStart]
  );

  const weekDays = useMemo(
    () => eachDayOfInterval({ start: currentWeekStart, end: currentWeekEnd }),
    [currentWeekStart, currentWeekEnd]
  );

  // ── Week label ────────────────────────────────────────────────────────
  const weekLabel = useMemo(() => {
    const start = format(currentWeekStart, "d MMM", { locale: tr });
    const end = format(currentWeekEnd, "d MMM yyyy", { locale: tr });
    return `${start} - ${end}`;
  }, [currentWeekStart, currentWeekEnd]);

  // ── Daily Breakdown ───────────────────────────────────────────────────
  const dailyData = useMemo(() => {
    const allTasks = tasks || [];

    return weekDays.map((day, idx) => {
      // Tasks completed on this day
      const completedOnDay = allTasks.filter(
        (t) => t.completedAt && isSameDay(new Date(t.completedAt), day)
      );

      // Time spent: sum timeSpent of tasks completed on this day
      const timeSpent = completedOnDay.reduce(
        (sum, t) => sum + (t.timeSpent || 0),
        0
      );

      // Habits completed on this day
      const dayStr = format(day, "yyyy-MM-dd");
      const activeHabits = (habits || []).filter((h) => h.isActive);
      const habitsCompleted = activeHabits.filter((h) =>
        h.recentLogs.some((l) => l.date === dayStr)
      ).length;
      const habitsTotal = activeHabits.length;

      return {
        day,
        label: DAY_LABELS[idx],
        dateStr: dayStr,
        tasksCompleted: completedOnDay.length,
        timeSpent,
        habitsCompleted,
        habitsTotal,
      };
    });
  }, [weekDays, tasks, habits]);

  // ── Weekly Summary ────────────────────────────────────────────────────
  const weeklySummary = useMemo(() => {
    const totalTasksCompleted = dailyData.reduce(
      (s, d) => s + d.tasksCompleted,
      0
    );
    const totalTimeSpent = dailyData.reduce((s, d) => s + d.timeSpent, 0);

    // Average productivity score: weighted combination of tasks and habits
    const dailyScores = dailyData.map((d) => {
      const taskScore = Math.min(d.tasksCompleted * 20, 100);
      const habitScore =
        d.habitsTotal > 0
          ? Math.round((d.habitsCompleted / d.habitsTotal) * 100)
          : 0;
      return Math.round(taskScore * 0.6 + habitScore * 0.4);
    });
    const avgProductivity =
      dailyScores.length > 0
        ? Math.round(
            dailyScores.reduce((s, v) => s + v, 0) / dailyScores.length
          )
        : 0;

    // Habits completion rate
    const totalHabitSlots = dailyData.reduce((s, d) => s + d.habitsTotal, 0);
    const totalHabitsCompleted = dailyData.reduce(
      (s, d) => s + d.habitsCompleted,
      0
    );
    const habitRate =
      totalHabitSlots > 0
        ? Math.round((totalHabitsCompleted / totalHabitSlots) * 100)
        : 0;

    // Best day
    const bestDayIdx = dailyScores.indexOf(Math.max(...dailyScores));
    const bestDay =
      dailyScores[bestDayIdx] > 0 ? DAY_LABELS[bestDayIdx] : "-";

    return {
      totalTasksCompleted,
      totalTimeSpent,
      avgProductivity,
      habitRate,
      bestDay,
    };
  }, [dailyData]);

  // ── Chart max ─────────────────────────────────────────────────────────
  const chartMax = useMemo(
    () => Math.max(...dailyData.map((d) => d.timeSpent), 1),
    [dailyData]
  );

  // ── Activity Timeline ─────────────────────────────────────────────────
  const recentActivities = useMemo(() => {
    const allTasks = tasks || [];
    const activities = allTasks.flatMap((t) =>
      t.activityLog.map((log) => ({
        ...log,
        taskTitle: t.title,
      }))
    );
    activities.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return activities.slice(0, 15);
  }, [tasks]);

  // ── Navigation handlers ───────────────────────────────────────────────
  const goToPreviousWeek = () => setWeekOffset((p) => p - 1);
  const goToNextWeek = () => setWeekOffset((p) => p + 1);
  const goToCurrentWeek = () => setWeekOffset(0);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header />

      <main className="max-w-[1100px] mx-auto px-4 sm:px-6 py-8">
        {/* ── Page Title ──────────────────────────────────────────────── */}
        <motion.div
          className="mb-8"
          initial="hidden"
          animate="visible"
          custom={0}
          variants={fadeUp}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="rounded-xl bg-gradient-to-br from-orange-500/20 to-amber-500/20 p-2.5">
              <BarChart3 className="h-6 w-6 text-orange-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Sprint / \u00c7al\u0131\u015fma G\u00fcnl\u00fc\u011f\u00fc</h2>
              <p className="text-sm text-[var(--muted-foreground)]">
                Haftal\u0131k verimlilik ve \u00e7al\u0131\u015fma takibi
              </p>
            </div>
          </div>
        </motion.div>

        {/* ── Week Navigation ─────────────────────────────────────────── */}
        <motion.div
          className="flex items-center justify-between mb-6"
          initial="hidden"
          animate="visible"
          custom={1}
          variants={fadeUp}
        >
          <div className="flex items-center gap-2">
            <Button size="icon" variant="ghost" onClick={goToPreviousWeek}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[var(--muted-foreground)]" />
              <span className="text-sm font-medium">{weekLabel}</span>
            </div>
            <Button size="icon" variant="ghost" onClick={goToNextWeek}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          {weekOffset !== 0 && (
            <Button size="sm" variant="ghost" onClick={goToCurrentWeek}>
              Bu Hafta
            </Button>
          )}
        </motion.div>

        {/* ── Weekly Report Summary ───────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          {[
            {
              label: "Tamamlanan G\u00f6rev",
              value: weeklySummary.totalTasksCompleted,
              icon: CheckCircle2,
              iconColor: "text-emerald-400",
              bg: "bg-emerald-500/15",
            },
            {
              label: "Toplam S\u00fcre",
              value: formatMinutes(weeklySummary.totalTimeSpent),
              icon: Clock,
              iconColor: "text-blue-400",
              bg: "bg-blue-500/15",
            },
            {
              label: "Ort. Verimlilik",
              value: `%${weeklySummary.avgProductivity}`,
              icon: TrendingUp,
              iconColor: "text-violet-400",
              bg: "bg-violet-500/15",
            },
            {
              label: "Al\u0131\u015fkanl\u0131k Oran\u0131",
              value: `%${weeklySummary.habitRate}`,
              icon: Flame,
              iconColor: "text-orange-400",
              bg: "bg-orange-500/15",
            },
            {
              label: "En \u0130yi G\u00fcn",
              value: weeklySummary.bestDay,
              icon: Zap,
              iconColor: "text-amber-400",
              bg: "bg-amber-500/15",
            },
          ].map((item, i) => (
            <motion.div
              key={item.label}
              initial="hidden"
              animate="visible"
              custom={i + 2}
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
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* ── Daily Sprint Breakdown ──────────────────────────────────── */}
        <motion.div
          initial="hidden"
          animate="visible"
          custom={7}
          variants={fadeUp}
          className="mb-6"
        >
          <Card className="card-hover">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Calendar className="h-4 w-4 text-blue-400" />
                G\u00fcnl\u00fck Sprint Detay\u0131
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dailyData.map((d, idx) => {
                  const isToday = isSameDay(d.day, new Date());
                  return (
                    <motion.div
                      key={d.dateStr}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: idx * 0.05,
                        duration: 0.3,
                        ease: "easeOut" as const,
                      }}
                      className={`flex items-center gap-4 p-3 rounded-lg border transition-colors ${
                        isToday
                          ? "border-[var(--primary)]/40 bg-[var(--primary)]/5"
                          : "border-[var(--border)] hover:bg-[var(--accent)]"
                      }`}
                    >
                      {/* Day label */}
                      <div className="w-16 shrink-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-sm font-semibold ${
                              isToday
                                ? "text-[var(--primary)]"
                                : "text-[var(--foreground)]"
                            }`}
                          >
                            {d.label}
                          </span>
                          {isToday && (
                            <Badge variant="default" className="text-[10px] px-1.5 py-0">
                              Bug\u00fcn
                            </Badge>
                          )}
                        </div>
                        <span className="text-[10px] text-[var(--muted-foreground)]">
                          {format(d.day, "d MMM", { locale: tr })}
                        </span>
                      </div>

                      {/* Stats */}
                      <div className="flex items-center gap-6 flex-1 min-w-0">
                        {/* Tasks completed */}
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                          <span className="text-sm font-mono">
                            {d.tasksCompleted}
                          </span>
                          <span className="text-[10px] text-[var(--muted-foreground)]">
                            g\u00f6rev
                          </span>
                        </div>

                        {/* Time spent */}
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-blue-400" />
                          <span className="text-sm font-mono">
                            {formatMinutes(d.timeSpent)}
                          </span>
                        </div>

                        {/* Habits */}
                        <div className="flex items-center gap-1.5">
                          <Target className="h-3.5 w-3.5 text-orange-400" />
                          <span className="text-sm font-mono">
                            {d.habitsCompleted}/{d.habitsTotal}
                          </span>
                          <span className="text-[10px] text-[var(--muted-foreground)]">
                            al\u0131\u015fkanl\u0131k
                          </span>
                        </div>
                      </div>

                      {/* Mini progress */}
                      <div className="w-24 shrink-0">
                        <Progress
                          value={d.habitsCompleted}
                          max={Math.max(d.habitsTotal, 1)}
                          className="h-1.5"
                          indicatorClassName={
                            d.habitsTotal > 0 &&
                            d.habitsCompleted === d.habitsTotal
                              ? "bg-emerald-500"
                              : "bg-blue-500"
                          }
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* ── Productivity Chart ──────────────────────────────────────── */}
          <motion.div
            initial="hidden"
            animate="visible"
            custom={8}
            variants={fadeUp}
          >
            <Card className="card-hover h-full">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-indigo-400" />
                  G\u00fcnl\u00fck \u00c7al\u0131\u015fma S\u00fcresi
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {dailyData.map((d, idx) => {
                    const pct =
                      chartMax > 0
                        ? Math.round((d.timeSpent / chartMax) * 100)
                        : 0;
                    return (
                      <div key={d.dateStr} className="flex items-center gap-3">
                        <span className="text-xs font-medium w-8 shrink-0 text-[var(--muted-foreground)]">
                          {d.label}
                        </span>
                        <div className="flex-1 h-6 bg-[var(--secondary)] rounded-full overflow-hidden relative">
                          <motion.div
                            className={`h-full rounded-full bg-gradient-to-r ${BAR_COLORS[idx]}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{
                              delay: idx * 0.08,
                              duration: 0.6,
                              ease: "easeOut" as const,
                            }}
                          />
                          {d.timeSpent > 0 && (
                            <span className="absolute inset-y-0 right-2 flex items-center text-[10px] font-mono text-[var(--muted-foreground)]">
                              {formatMinutes(d.timeSpent)}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Total */}
                <div className="mt-4 pt-4 border-t border-[var(--border)] flex items-center justify-between">
                  <span className="text-xs text-[var(--muted-foreground)]">
                    Toplam
                  </span>
                  <span className="text-sm font-semibold">
                    {formatMinutes(weeklySummary.totalTimeSpent)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* ── Activity Timeline ──────────────────────────────────────── */}
          <motion.div
            initial="hidden"
            animate="visible"
            custom={9}
            variants={fadeUp}
          >
            <Card className="card-hover h-full">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Activity className="h-4 w-4 text-purple-400" />
                  Son Aktiviteler
                </CardTitle>
              </CardHeader>
              <CardContent>
                {recentActivities.length === 0 ? (
                  <div className="text-center py-8">
                    <Activity className="h-8 w-8 text-[var(--muted-foreground)] mx-auto mb-2 opacity-40" />
                    <p className="text-sm text-[var(--muted-foreground)]">
                      Hen\u00fcz aktivite kayd\u0131 yok
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1 max-h-[420px] overflow-y-auto pr-1" style={{ scrollbarWidth: "thin" }}>
                    {recentActivities.map((act, idx) => (
                      <motion.div
                        key={`${act.id}-${act.taskId}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: idx * 0.03,
                          duration: 0.25,
                          ease: "easeOut" as const,
                        }}
                        className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-[var(--accent)] transition-colors"
                      >
                        <div className="mt-0.5 shrink-0">
                          {getActivityIcon(act.action)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm leading-snug">
                            <span className="font-medium truncate">
                              {act.taskTitle}
                            </span>
                          </p>
                          <p className="text-xs text-[var(--muted-foreground)] truncate">
                            {act.detail}
                          </p>
                        </div>
                        <span className="text-[10px] text-[var(--muted-foreground)] shrink-0 whitespace-nowrap mt-0.5">
                          {formatDistanceToNow(new Date(act.createdAt), {
                            addSuffix: true,
                            locale: tr,
                          })}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
}

"use client";

import { Header } from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFetch, useMutation } from "@/hooks/use-fetch";
import type { Habit } from "@/types";
import {
  Target,
  Plus,
  Check,
  Flame,
  Loader2,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function HabitsPage() {
  const { data: habits, loading, refetch } = useFetch<Habit[]>("/api/habits");
  const { mutate: logHabit } = useMutation("", "POST");
  const { mutate: unlogHabit } = useMutation("", "DELETE");
  const { mutate: createHabit, loading: creating } = useMutation<Habit>(
    "/api/habits"
  );

  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");

  const handleToggle = async (habit: Habit) => {
    if (habit.todayCompleted) {
      await unlogHabit(undefined, `/api/habits/${habit.id}/log`);
    } else {
      await logHabit({}, `/api/habits/${habit.id}/log`);
    }
    refetch();
  };

  const handleAdd = async () => {
    if (!newName.trim()) return;
    await createHabit({ name: newName.trim() });
    setNewName("");
    setShowForm(false);
    refetch();
  };

  const activeHabits = (habits || []).filter((h) => h.isActive);
  const completedCount = activeHabits.filter((h) => h.todayCompleted).length;
  const totalCount = activeHabits.length;
  const completionRate =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const getStreak = (habit: Habit): number => {
    const logs = [...habit.recentLogs].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < logs.length; i++) {
      const logDate = new Date(logs[i].date);
      const diff = Math.floor(
        (today.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diff === i || (i === 0 && diff <= 1)) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header />
      <main className="max-w-[900px] mx-auto px-4 sm:px-6 py-8">
        <motion.div
          className="mb-6 flex items-center justify-between"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 p-2.5">
              <Target className="h-6 w-6 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Alışkanlıklarım</h2>
              <p className="text-sm text-[var(--muted-foreground)]">
                Günlük alışkanlıklarını takip et, seriyi koru
              </p>
            </div>
          </div>
          <Button onClick={() => setShowForm(!showForm)} size="sm">
            <Plus className="h-4 w-4 mr-1.5" />
            Yeni Alışkanlık
          </Button>
        </motion.div>

        {/* Günlük Özet */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Card className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border-emerald-500/20">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-emerald-400" />
                  <span className="text-sm font-medium">Bugünkü İlerleme</span>
                </div>
                <span className="text-2xl font-bold text-emerald-400">
                  %{completionRate}
                </span>
              </div>
              <div className="h-3 bg-[var(--background)]/50 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${completionRate}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" as const }}
                />
              </div>
              <p className="text-xs text-[var(--muted-foreground)] mt-2">
                {completedCount}/{totalCount} alışkanlık tamamlandı
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Yeni Alışkanlık Formu */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <Card>
                <CardContent className="p-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Alışkanlık adı..."
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                      autoFocus
                    />
                    <Button
                      size="sm"
                      onClick={handleAdd}
                      disabled={creating || !newName.trim()}
                    >
                      {creating ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Ekle"
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Alışkanlık Listesi */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-20 rounded-xl bg-[var(--card)] border border-[var(--border)] shimmer"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {activeHabits.map((habit, i) => {
              const streak = getStreak(habit);
              return (
                <motion.div
                  key={habit.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                >
                  <Card className="card-hover">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleToggle(habit)}
                            className={`h-8 w-8 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
                              habit.todayCompleted
                                ? "border-emerald-500 bg-emerald-500 shadow-lg shadow-emerald-500/25"
                                : "border-[var(--border)] hover:border-emerald-500 hover:shadow-sm"
                            }`}
                          >
                            {habit.todayCompleted && (
                              <Check className="h-4 w-4 text-white" />
                            )}
                          </button>
                          <div>
                            <p
                              className={`text-sm font-medium ${
                                habit.todayCompleted
                                  ? "text-[var(--muted-foreground)]"
                                  : ""
                              }`}
                            >
                              {habit.name}
                            </p>
                            {streak > 1 && (
                              <div className="flex items-center gap-1 text-xs text-amber-500 mt-0.5">
                                <Flame className="h-3 w-3" />
                                <span>{streak} günlük seri</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Son 7 gün */}
                      <div className="flex gap-1 justify-end">
                        {Array.from({ length: 7 }, (_, idx) => {
                          const date = new Date();
                          date.setDate(date.getDate() - (6 - idx));
                          const dateStr = date.toISOString().split("T")[0];
                          const completed = habit.recentLogs.some(
                            (l) => l.date === dateStr
                          );
                          const dayName = date.toLocaleDateString("tr-TR", {
                            weekday: "short",
                          });
                          return (
                            <div key={idx} className="flex flex-col items-center gap-1">
                              <span className="text-[9px] text-[var(--muted-foreground)]">
                                {idx === 6 ? "Bugün" : dayName}
                              </span>
                              <div
                                className={`h-5 w-5 rounded-md transition-colors ${
                                  completed
                                    ? "bg-emerald-500 shadow-sm"
                                    : "bg-[var(--secondary)]"
                                }`}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}

            {activeHabits.length === 0 && (
              <div className="text-center py-12">
                <Target className="h-12 w-12 text-[var(--muted-foreground)] mx-auto mb-3 opacity-40" />
                <p className="text-lg font-medium text-[var(--muted-foreground)]">
                  Henüz alışkanlık eklenmedi
                </p>
                <p className="text-sm text-[var(--muted-foreground)] mt-1">
                  Yeni bir alışkanlık ekleyerek başlayın
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

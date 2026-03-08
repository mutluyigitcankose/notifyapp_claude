"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useFetch, useMutation } from "@/hooks/use-fetch";
import type { Habit } from "@/types";
import { Target, Check, Flame, Plus, Loader2 } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";

export function HabitsWidget() {
  const { data: habits, loading, refetch } = useFetch<Habit[]>("/api/habits");
  const { mutate: logHabit } = useMutation("", "POST");
  const { mutate: unlogHabit } = useMutation("", "DELETE");
  const { mutate: createHabit, loading: creating } = useMutation<Habit>(
    "/api/habits"
  );
  const [showInput, setShowInput] = useState(false);
  const [newHabitName, setNewHabitName] = useState("");

  const handleToggle = async (habit: Habit) => {
    if (habit.todayCompleted) {
      await unlogHabit(undefined, `/api/habits/${habit.id}/log`);
    } else {
      await logHabit({}, `/api/habits/${habit.id}/log`);
    }
    refetch();
  };

  const handleAddHabit = async () => {
    if (!newHabitName.trim()) return;
    const result = await createHabit({ name: newHabitName.trim() });
    if (result) {
      setNewHabitName("");
      setShowInput(false);
      refetch();
    }
  };

  if (loading) {
    return (
      <Card className="card-hover">
        <CardHeader>
          <CardTitle>Alışkanlıklar</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  const activeHabits = (habits || []).filter((h) => h.isActive);
  const completedCount = activeHabits.filter((h) => h.todayCompleted).length;
  const totalCount = activeHabits.length;

  // Calculate streak for each habit
  const getStreak = (habit: Habit): number => {
    const logs = habit.recentLogs.sort(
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
    <Card className="card-hover">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            <span>Alışkanlıklar</span>
            <span className="text-xs font-normal text-emerald-500">
              {completedCount}/{totalCount}
            </span>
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
        {/* Progress bar */}
        {totalCount > 0 && (
          <div className="mb-3">
            <div className="h-2 bg-[var(--secondary)] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
                style={{
                  width: `${(completedCount / totalCount) * 100}%`,
                }}
              />
            </div>
          </div>
        )}

        {showInput && (
          <div className="flex gap-2 mb-3">
            <Input
              placeholder="Yeni alışkanlık..."
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddHabit()}
              autoFocus
            />
            <Button
              size="sm"
              onClick={handleAddHabit}
              disabled={creating || !newHabitName.trim()}
            >
              {creating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Ekle"
              )}
            </Button>
          </div>
        )}

        <div className="space-y-1">
          {activeHabits.map((habit) => {
            const streak = getStreak(habit);
            return (
              <div
                key={habit.id}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-[var(--accent)] transition-colors"
              >
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggle(habit)}
                    className={`h-6 w-6 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
                      habit.todayCompleted
                        ? "border-emerald-500 bg-emerald-500"
                        : "border-[var(--border)] hover:border-emerald-500"
                    }`}
                  >
                    {habit.todayCompleted && (
                      <Check className="h-3 w-3 text-white" />
                    )}
                  </button>
                  <span
                    className={`text-sm ${
                      habit.todayCompleted
                        ? "text-[var(--muted-foreground)]"
                        : ""
                    }`}
                  >
                    {habit.name}
                  </span>
                </div>
                {streak > 1 && (
                  <div className="flex items-center gap-0.5 text-[10px] text-amber-500">
                    <Flame className="h-3 w-3" />
                    <span>{streak}</span>
                  </div>
                )}
              </div>
            );
          })}

          {activeHabits.length === 0 && !showInput && (
            <div className="text-center py-6">
              <Target className="h-8 w-8 text-[var(--muted-foreground)] mx-auto mb-2" />
              <p className="text-sm text-[var(--muted-foreground)]">
                Henüz alışkanlık eklenmedi
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

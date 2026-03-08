"use client";

import { useFetch } from "@/hooks/use-fetch";
import type { DashboardStats } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CheckSquare,
  FolderKanban,
  Target,
  StickyNote,
  AlertTriangle,
  Bell,
} from "lucide-react";

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  subColor?: string;
  gradient: string;
}

function StatCard({ icon, label, value, sub, subColor, gradient }: StatCardProps) {
  return (
    <div className="flex items-center gap-3 p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] card-hover">
      <div className={`rounded-xl p-2.5 ${gradient}`}>{icon}</div>
      <div>
        <p className="text-2xl font-bold tracking-tight">{value}</p>
        <p className="text-xs text-[var(--muted-foreground)]">
          {label}
          {sub && (
            <span className={`ml-1 ${subColor || "text-emerald-500"}`}>{sub}</span>
          )}
        </p>
      </div>
    </div>
  );
}

export function StatsBar() {
  const { data, loading } = useFetch<DashboardStats>("/api/dashboard");

  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
    );
  }

  if (!data) return null;

  const taskCompletion =
    data.tasks.total > 0
      ? Math.round((data.tasks.done / data.tasks.total) * 100)
      : 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
      <StatCard
        icon={<CheckSquare className="h-5 w-5 text-blue-400" />}
        label="Aktif Görev"
        value={data.tasks.todo + data.tasks.inProgress + (data.tasks.review || 0)}
        sub={data.tasks.overdue > 0 ? `${data.tasks.overdue} gecikmiş` : `%${taskCompletion} tamamlandı`}
        subColor={data.tasks.overdue > 0 ? "text-red-400" : "text-emerald-500"}
        gradient="bg-blue-500/15"
      />
      <StatCard
        icon={<FolderKanban className="h-5 w-5 text-purple-400" />}
        label="Aktif Proje"
        value={data.projects.active}
        gradient="bg-purple-500/15"
      />
      <StatCard
        icon={<Target className="h-5 w-5 text-emerald-400" />}
        label="Bugünkü Alışkanlık"
        value={`${data.habits.completedToday}/${data.habits.totalActive}`}
        gradient="bg-emerald-500/15"
      />
      <StatCard
        icon={<StickyNote className="h-5 w-5 text-amber-400" />}
        label="Not"
        value={data.notes.total}
        gradient="bg-amber-500/15"
      />
      <StatCard
        icon={<Bell className="h-5 w-5 text-red-400" />}
        label="Bildirim"
        value={data.notifications?.unread || 0}
        sub="okunmamış"
        subColor="text-red-400"
        gradient="bg-red-500/15"
      />
    </div>
  );
}

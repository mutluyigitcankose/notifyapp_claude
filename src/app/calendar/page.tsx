"use client";

import { Header } from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useFetch } from "@/hooks/use-fetch";
import type { CalendarEvent } from "@/types";
import {
  CalendarDays, ChevronLeft, ChevronRight, Clock, Flag, Target, Bell,
} from "lucide-react";
import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, isSameMonth, isSameDay, isToday, addMonths, subMonths,
} from "date-fns";
import { tr } from "date-fns/locale";

const eventTypeConfig: Record<string, { label: string; icon: typeof Clock; bg: string }> = {
  task_due: { label: "Görev", icon: Clock, bg: "bg-blue-500/15" },
  task_start: { label: "Başlangıç", icon: Flag, bg: "bg-green-500/15" },
  milestone: { label: "Milestone", icon: Target, bg: "bg-purple-500/15" },
  reminder: { label: "Hatırlatıcı", icon: Bell, bg: "bg-amber-500/15" },
  project_deadline: { label: "Proje", icon: CalendarDays, bg: "bg-red-500/15" },
};

const priorityColors: Record<string, string> = {
  urgent: "#EF4444",
  high: "#F97316",
  medium: "#F59E0B",
  low: "#3B82F6",
};

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const { data: events, loading } = useFetch<CalendarEvent[]>("/api/calendar");

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const getEventsForDate = (date: Date) => {
    if (!events) return [];
    const dateStr = format(date, "yyyy-MM-dd");
    return events.filter((e) => e.date === dateStr);
  };

  const selectedDateEvents = selectedDate ? getEventsForDate(selectedDate) : [];

  const dayNames = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

  // Stats
  const totalEvents = events?.length || 0;
  const todayEvents = getEventsForDate(new Date());
  const upcomingUrgent = (events || []).filter(
    (e) => e.priority === "urgent" && e.date >= format(new Date(), "yyyy-MM-dd")
  );

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header />
      <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6">
        {/* Page Header */}
        <motion.div
          className="mb-6 flex items-center justify-between"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 p-2.5">
              <CalendarDays className="h-6 w-6 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Takvim</h2>
              <p className="text-sm text-[var(--muted-foreground)]">
                Görev ve proje takvimini görüntüle
              </p>
            </div>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-3 text-center">
            <p className="text-xl font-bold text-blue-400">{todayEvents.length}</p>
            <p className="text-[10px] text-[var(--muted-foreground)]">Bugün</p>
          </div>
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-3 text-center">
            <p className="text-xl font-bold text-purple-400">{totalEvents}</p>
            <p className="text-[10px] text-[var(--muted-foreground)]">Toplam Etkinlik</p>
          </div>
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-3 text-center">
            <p className="text-xl font-bold text-red-400">{upcomingUrgent.length}</p>
            <p className="text-[10px] text-[var(--muted-foreground)]">Acil Görev</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar Grid */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-4">
                {/* Month Navigation */}
                <div className="flex items-center justify-between mb-4">
                  <Button variant="ghost" size="icon" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <h3 className="text-lg font-bold">
                    {format(currentMonth, "MMMM yyyy", { locale: tr })}
                  </h3>
                  <Button variant="ghost" size="icon" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>

                {/* Day Names */}
                <div className="grid grid-cols-7 gap-1 mb-1">
                  {dayNames.map((day) => (
                    <div key={day} className="text-center text-[10px] font-semibold text-[var(--muted-foreground)] py-1">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar Days */}
                <div className="grid grid-cols-7 gap-1">
                  {calendarDays.map((day) => {
                    const dayEvents = getEventsForDate(day);
                    const isCurrentMonth = isSameMonth(day, currentMonth);
                    const isSelected = selectedDate && isSameDay(day, selectedDate);
                    const isTodayDate = isToday(day);
                    const hasUrgent = dayEvents.some((e) => e.priority === "urgent");

                    return (
                      <button
                        key={day.toISOString()}
                        onClick={() => setSelectedDate(day)}
                        className={`relative aspect-square rounded-lg p-1 flex flex-col items-center justify-start transition-all cursor-pointer text-sm ${
                          !isCurrentMonth ? "opacity-30" : ""
                        } ${
                          isSelected
                            ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-lg"
                            : isTodayDate
                            ? "bg-[var(--primary)]/15 text-[var(--primary)] font-bold"
                            : "hover:bg-[var(--accent)]"
                        }`}
                      >
                        <span className="text-xs font-medium mt-0.5">{format(day, "d")}</span>
                        {dayEvents.length > 0 && (
                          <div className="flex gap-0.5 mt-auto mb-0.5 flex-wrap justify-center">
                            {dayEvents.slice(0, 3).map((e, i) => (
                              <span
                                key={i}
                                className="h-1 w-1 rounded-full"
                                style={{ backgroundColor: e.color }}
                              />
                            ))}
                            {dayEvents.length > 3 && (
                              <span className="text-[7px] text-[var(--muted-foreground)]">+{dayEvents.length - 3}</span>
                            )}
                          </div>
                        )}
                        {hasUrgent && !isSelected && (
                          <span className="absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-red-500" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Legend */}
            <div className="flex gap-3 mt-3 flex-wrap">
              {Object.entries(eventTypeConfig).map(([key, config]) => {
                const Icon = config.icon;
                return (
                  <div key={key} className="flex items-center gap-1 text-[10px] text-[var(--muted-foreground)]">
                    <Icon className="h-2.5 w-2.5" />
                    {config.label}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Day Events */}
          <div>
            <Card>
              <CardContent className="p-4">
                <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[var(--primary)]" />
                  {selectedDate
                    ? format(selectedDate, "d MMMM yyyy, EEEE", { locale: tr })
                    : "Bir gün seçin"}
                </h3>

                {selectedDateEvents.length === 0 ? (
                  <div className="text-center py-8">
                    <CalendarDays className="h-10 w-10 text-[var(--muted-foreground)] mx-auto mb-2 opacity-30" />
                    <p className="text-xs text-[var(--muted-foreground)]">Bu günde etkinlik yok</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedDateEvents.map((event) => {
                      const typeConfig = eventTypeConfig[event.type] || eventTypeConfig.task_due;
                      const Icon = typeConfig.icon;
                      return (
                        <motion.div
                          key={event.id}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="flex items-start gap-2 p-2.5 rounded-lg bg-[var(--secondary)] border-l-2"
                          style={{ borderLeftColor: event.color }}
                        >
                          <div className={`rounded-md p-1 ${typeConfig.bg} shrink-0 mt-0.5`}>
                            <Icon className="h-3 w-3" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium leading-snug">{event.title}</p>
                            <div className="flex items-center gap-1.5 mt-1">
                              <Badge variant="outline" className="text-[8px]">{typeConfig.label}</Badge>
                              {event.priority && (
                                <span
                                  className="h-1.5 w-1.5 rounded-full"
                                  style={{ backgroundColor: priorityColors[event.priority] || "#6366f1" }}
                                  title={event.priority}
                                />
                              )}
                              {event.status && event.status !== "done" && (
                                <span className="text-[8px] text-[var(--muted-foreground)]">
                                  {event.status === "in_progress" ? "Devam Ediyor" : event.status === "review" ? "İnceleme" : "Yapılacak"}
                                </span>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}

                {/* Upcoming events this week */}
                <div className="mt-4 pt-4 border-t border-[var(--border)]">
                  <h4 className="text-[10px] font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-2">Bu Hafta</h4>
                  <div className="space-y-1">
                    {(events || [])
                      .filter((e) => {
                        const eventDate = new Date(e.date);
                        const now = new Date();
                        const weekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
                        return eventDate >= now && eventDate <= weekLater;
                      })
                      .slice(0, 5)
                      .map((e) => (
                        <div key={e.id} className="flex items-center gap-2 text-[10px]">
                          <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: e.color }} />
                          <span className="flex-1 truncate">{e.title}</span>
                          <span className="text-[var(--muted-foreground)] shrink-0">
                            {new Date(e.date).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

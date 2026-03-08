"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useFetch, useMutation } from "@/hooks/use-fetch";
import type { Task } from "@/types";
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Coffee,
  Brain,
  CloudRain,
  Trees,
  Music,
  VolumeX,
  Target,
  Clock,
  CheckCircle2,
  Zap,
} from "lucide-react";
import { motion } from "framer-motion";

// ── Animasyon Tanımları ────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: "easeOut" as const },
  }),
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.5, ease: "easeOut" as const },
  },
};

// ── Pomodoro Sabitleri ─────────────────────────────────────────────────
const WORK_MINUTES = 25;
const SHORT_BREAK_MINUTES = 5;
const LONG_BREAK_MINUTES = 15;
const SESSIONS_BEFORE_LONG_BREAK = 4;

type TimerPhase = "work" | "short_break" | "long_break";

// ── Ortam Sesleri ──────────────────────────────────────────────────────
const ambientSounds = [
  { id: "rain", label: "Yağmur", icon: CloudRain, color: "text-blue-400", bg: "bg-blue-500/15" },
  { id: "forest", label: "Orman", icon: Trees, color: "text-emerald-400", bg: "bg-emerald-500/15" },
  { id: "coffee", label: "Kahve", icon: Coffee, color: "text-amber-400", bg: "bg-amber-500/15" },
  { id: "silent", label: "Sessiz", icon: VolumeX, color: "text-slate-400", bg: "bg-slate-500/15" },
] as const;

// ── Yardımcı Fonksiyonlar ──────────────────────────────────────────────
function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

function getPhaseLabel(phase: TimerPhase): string {
  switch (phase) {
    case "work":
      return "Odaklanma";
    case "short_break":
      return "Kısa Mola";
    case "long_break":
      return "Uzun Mola";
  }
}

function getPhaseDuration(phase: TimerPhase): number {
  switch (phase) {
    case "work":
      return WORK_MINUTES * 60;
    case "short_break":
      return SHORT_BREAK_MINUTES * 60;
    case "long_break":
      return LONG_BREAK_MINUTES * 60;
  }
}

function getPhaseColor(phase: TimerPhase): string {
  switch (phase) {
    case "work":
      return "var(--primary)";
    case "short_break":
      return "#22c55e";
    case "long_break":
      return "#8b5cf6";
  }
}

// ── Dairesel İlerleme Halkası ──────────────────────────────────────────
function CircularProgress({
  progress,
  size,
  strokeWidth,
  color,
  children,
}: {
  progress: number;
  size: number;
  strokeWidth: number;
  color: string;
  children: React.ReactNode;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - progress * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
        style={{ filter: `drop-shadow(0 0 8px ${color}40)` }}
      >
        {/* Arka plan halkası */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={strokeWidth}
          opacity={0.3}
        />
        {/* İlerleme halkası */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.5s ease-out" }}
        />
      </svg>
      {/* Ortadaki içerik */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {children}
      </div>
    </div>
  );
}

// ── Ana Sayfa Bileşeni ─────────────────────────────────────────────────
export default function FocusPage() {
  // Görevleri çek
  const { data: tasks, refetch: refetchTasks } = useFetch<Task[]>("/api/tasks");
  const { mutate: logTime } = useMutation<Task, { minutes: number }>(
    "/api/tasks/0/time",
    "POST"
  );

  // Zamanlayıcı durumu
  const [phase, setPhase] = useState<TimerPhase>("work");
  const [secondsLeft, setSecondsLeft] = useState(WORK_MINUTES * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Görev seçimi
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);

  // Ortam sesi
  const [activeSound, setActiveSound] = useState<string>("silent");

  // Günlük istatistikler
  const [dailyFocusMinutes, setDailyFocusMinutes] = useState(0);
  const [tasksCompletedDuringFocus, setTasksCompletedDuringFocus] = useState(0);

  // Aktif görevler (yapılmamış ve iptal edilmemiş)
  const activeTasks = (tasks || []).filter(
    (t) => t.status !== "done" && t.status !== "cancelled"
  );

  // Seçili görev
  const selectedTask = selectedTaskId
    ? (tasks || []).find((t) => t.id === selectedTaskId) || null
    : null;

  // Alt görev ilerlemesi
  const subtaskProgress = selectedTask
    ? {
        total: selectedTask.subtasks.length,
        completed: selectedTask.subtasks.filter((s) => s.completed).length,
      }
    : null;

  // Toplam süre
  const totalDuration = getPhaseDuration(phase);
  const progress = 1 - secondsLeft / totalDuration;

  // ── Zamanlayıcı Mantığı ────────────────────────────────────────────
  const handlePhaseComplete = useCallback(async () => {
    if (phase === "work") {
      const newCompleted = completedSessions + 1;
      setCompletedSessions(newCompleted);
      setDailyFocusMinutes((prev) => prev + WORK_MINUTES);

      // Seçili göreve otomatik süre kaydet
      if (selectedTaskId) {
        await logTime(
          { minutes: WORK_MINUTES },
          `/api/tasks/${selectedTaskId}/time`
        );
        refetchTasks();
      }

      // Sonraki faz
      if (newCompleted % SESSIONS_BEFORE_LONG_BREAK === 0) {
        setPhase("long_break");
        setSecondsLeft(LONG_BREAK_MINUTES * 60);
      } else {
        setPhase("short_break");
        setSecondsLeft(SHORT_BREAK_MINUTES * 60);
      }
    } else {
      // Mola bitti, tekrar çalışma
      setPhase("work");
      setSecondsLeft(WORK_MINUTES * 60);
    }
    setIsRunning(false);
  }, [phase, completedSessions, selectedTaskId, logTime, refetchTasks]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            handlePhaseComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, handlePhaseComplete]);

  // ── Kontroller ──────────────────────────────────────────────────────
  const toggleTimer = () => setIsRunning((prev) => !prev);

  const resetTimer = () => {
    setIsRunning(false);
    setPhase("work");
    setSecondsLeft(WORK_MINUTES * 60);
  };

  const toggleSound = (soundId: string) => {
    setActiveSound((prev) => (prev === soundId ? "silent" : soundId));
  };

  // ── Render ──────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header />
      <main className="max-w-[800px] mx-auto px-4 sm:px-6 py-8">
        {/* Başlık */}
        <motion.div
          className="mb-8"
          initial="hidden"
          animate="visible"
          custom={0}
          variants={fadeUp}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 p-2.5">
              <Brain className="h-6 w-6 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Odak Modu</h2>
              <p className="text-sm text-[var(--muted-foreground)]">
                Derin odaklanma ve verimli çalışma alanı
              </p>
            </div>
          </div>
        </motion.div>

        {/* Zamanlayıcı Kartı */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={scaleIn}
          className="mb-6"
        >
          <Card className="overflow-hidden">
            <CardContent className="p-6 sm:p-8">
              {/* Faz göstergeleri */}
              <div className="flex items-center justify-center gap-2 mb-6">
                {(["work", "short_break", "long_break"] as TimerPhase[]).map(
                  (p) => (
                    <Badge
                      key={p}
                      variant={phase === p ? "default" : "outline"}
                      className="cursor-default text-xs"
                    >
                      {getPhaseLabel(p)}
                    </Badge>
                  )
                )}
              </div>

              {/* Dairesel zamanlayıcı */}
              <div className="flex justify-center mb-6">
                <motion.div
                  animate={isRunning ? { scale: [1, 1.02, 1] } : {}}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeOut" as const,
                  }}
                >
                  <CircularProgress
                    progress={progress}
                    size={180}
                    strokeWidth={6}
                    color={getPhaseColor(phase)}
                  >
                    <span
                      className="text-4xl font-mono font-bold tracking-wider"
                      style={{ color: "var(--foreground)" }}
                    >
                      {formatTime(secondsLeft)}
                    </span>
                    <span
                      className="text-xs mt-1"
                      style={{ color: "var(--muted-foreground)" }}
                    >
                      {getPhaseLabel(phase)}
                    </span>
                  </CircularProgress>
                </motion.div>
              </div>

              {/* Kontrol butonları */}
              <div className="flex items-center justify-center gap-3 mb-6">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={resetTimer}
                  title="Sıfırla"
                  className="h-10 w-10 rounded-full"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
                <Button
                  onClick={toggleTimer}
                  className="h-14 w-14 rounded-full shadow-lg"
                  style={{
                    background: `linear-gradient(135deg, ${getPhaseColor(phase)}, ${getPhaseColor(phase)}cc)`,
                    color: "var(--primary-foreground)",
                  }}
                >
                  {isRunning ? (
                    <Pause className="h-6 w-6" />
                  ) : (
                    <Play className="h-6 w-6 ml-0.5" />
                  )}
                </Button>
                <div className="h-10 w-10" /> {/* Boşluk dengesi */}
              </div>

              {/* Oturum sayacı */}
              <div className="flex items-center justify-center gap-1.5">
                {Array.from({ length: SESSIONS_BEFORE_LONG_BREAK }, (_, i) => (
                  <motion.div
                    key={i}
                    className="h-2.5 w-2.5 rounded-full transition-colors"
                    style={{
                      backgroundColor:
                        i < completedSessions % SESSIONS_BEFORE_LONG_BREAK ||
                        (completedSessions > 0 &&
                          completedSessions % SESSIONS_BEFORE_LONG_BREAK === 0 &&
                          phase !== "work")
                          ? getPhaseColor("work")
                          : "var(--border)",
                    }}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      delay: i * 0.05,
                      duration: 0.3,
                      ease: "easeOut" as const,
                    }}
                  />
                ))}
                <span className="text-xs text-[var(--muted-foreground)] ml-2">
                  {completedSessions} oturum tamamlandı
                </span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Görev Seçici ve Ortam Sesleri */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {/* Görev Seçici */}
          <motion.div
            initial="hidden"
            animate="visible"
            custom={2}
            variants={fadeUp}
          >
            <Card className="h-full">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Target className="h-4 w-4 text-[var(--primary)]" />
                  <span className="text-sm font-medium">Görev Seç</span>
                </div>
                <select
                  value={selectedTaskId ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedTaskId(val ? Number(val) : null);
                  }}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:ring-2 focus:ring-[var(--primary)]/30 transition-all"
                >
                  <option value="">Görev seçin...</option>
                  {activeTasks.map((task) => (
                    <option key={task.id} value={task.id}>
                      {task.title}
                    </option>
                  ))}
                </select>

                {/* Seçili görev detayları */}
                {selectedTask && (
                  <motion.div
                    className="mt-3 space-y-2"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    transition={{
                      duration: 0.3,
                      ease: "easeOut" as const,
                    }}
                  >
                    <p className="text-sm font-medium text-[var(--foreground)] truncate">
                      {selectedTask.title}
                    </p>

                    {/* Alt görev ilerlemesi */}
                    {subtaskProgress && subtaskProgress.total > 0 && (
                      <div>
                        <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)] mb-1">
                          <span>Alt görevler</span>
                          <span>
                            {subtaskProgress.completed}/{subtaskProgress.total}
                          </span>
                        </div>
                        <Progress
                          value={subtaskProgress.completed}
                          max={subtaskProgress.total}
                        />
                      </div>
                    )}

                    {/* Zaman takibi */}
                    <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                      <Clock className="h-3 w-3" />
                      <span>
                        {selectedTask.timeSpent ?? 0} dk harcandı
                        {selectedTask.timeEstimate
                          ? ` / ${selectedTask.timeEstimate} dk tahmini`
                          : ""}
                      </span>
                    </div>

                    {/* Öncelik */}
                    <Badge
                      variant={
                        selectedTask.priority === "urgent"
                          ? "destructive"
                          : selectedTask.priority === "high"
                            ? "warning"
                            : "outline"
                      }
                    >
                      {selectedTask.priority === "urgent"
                        ? "Acil"
                        : selectedTask.priority === "high"
                          ? "Yüksek"
                          : selectedTask.priority === "medium"
                            ? "Orta"
                            : "Düşük"}
                    </Badge>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Ortam Sesleri */}
          <motion.div
            initial="hidden"
            animate="visible"
            custom={3}
            variants={fadeUp}
          >
            <Card className="h-full">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Music className="h-4 w-4 text-[var(--primary)]" />
                  <span className="text-sm font-medium">Ortam Sesi</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {ambientSounds.map((sound) => {
                    const Icon = sound.icon;
                    const isActive = activeSound === sound.id;

                    return (
                      <motion.button
                        key={sound.id}
                        onClick={() => toggleSound(sound.id)}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                          isActive
                            ? `${sound.bg} border-transparent ${sound.color}`
                            : "border-[var(--border)] text-[var(--muted-foreground)] hover:bg-[var(--accent)]"
                        }`}
                        whileTap={{ scale: 0.96 }}
                        transition={{
                          duration: 0.15,
                          ease: "easeOut" as const,
                        }}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{sound.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Bugünkü Odak Hedefi */}
        {selectedTask && (
          <motion.div
            className="mb-6"
            initial="hidden"
            animate="visible"
            custom={4}
            variants={fadeUp}
          >
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Zap className="h-4 w-4 text-amber-400" />
                  <span className="text-sm font-semibold">
                    {"Bug\u00FCnk\u00FC Odak Hedefi"}
                  </span>
                </div>

                <div className="flex items-start gap-4">
                  {/* Görev bilgisi */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-[var(--foreground)] mb-1">
                      {selectedTask.title}
                    </p>
                    {selectedTask.description && (
                      <p className="text-xs text-[var(--muted-foreground)] mb-3 line-clamp-2">
                        {selectedTask.description}
                      </p>
                    )}

                    {/* Alt görev listesi */}
                    {selectedTask.subtasks.length > 0 && (
                      <div className="space-y-1.5">
                        {selectedTask.subtasks.slice(0, 5).map((sub) => (
                          <div
                            key={sub.id}
                            className="flex items-center gap-2 text-xs"
                          >
                            <CheckCircle2
                              className={`h-3.5 w-3.5 shrink-0 ${
                                sub.completed
                                  ? "text-emerald-500"
                                  : "text-[var(--muted-foreground)]"
                              }`}
                            />
                            <span
                              className={
                                sub.completed
                                  ? "line-through text-[var(--muted-foreground)]"
                                  : "text-[var(--foreground)]"
                              }
                            >
                              {sub.title}
                            </span>
                          </div>
                        ))}
                        {selectedTask.subtasks.length > 5 && (
                          <p className="text-xs text-[var(--muted-foreground)] pl-5">
                            +{selectedTask.subtasks.length - 5} daha
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Zaman bilgisi */}
                  <div className="shrink-0 text-right">
                    <div className="flex items-center gap-1.5 text-sm font-mono text-[var(--foreground)]">
                      <Timer className="h-4 w-4 text-[var(--primary)]" />
                      <span>{selectedTask.timeSpent ?? 0} dk</span>
                    </div>
                    {selectedTask.timeEstimate && (
                      <div className="mt-1">
                        <Progress
                          value={selectedTask.timeSpent ?? 0}
                          max={selectedTask.timeEstimate}
                          className="w-20 h-1.5"
                        />
                        <p className="text-[10px] text-[var(--muted-foreground)] mt-0.5">
                          / {selectedTask.timeEstimate} dk
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Günlük İstatistikler */}
        <motion.div
          initial="hidden"
          animate="visible"
          custom={5}
          variants={fadeUp}
        >
          <div className="grid grid-cols-3 gap-4">
            {/* Toplam odak süresi */}
            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex justify-center mb-2">
                  <div className="rounded-lg bg-indigo-500/15 p-2">
                    <Clock className="h-4 w-4 text-indigo-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold font-mono">
                  {dailyFocusMinutes}
                </p>
                <p className="text-xs text-[var(--muted-foreground)]">
                  dakika odaklanma
                </p>
              </CardContent>
            </Card>

            {/* Tamamlanan oturumlar */}
            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex justify-center mb-2">
                  <div className="rounded-lg bg-emerald-500/15 p-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold font-mono">
                  {completedSessions}
                </p>
                <p className="text-xs text-[var(--muted-foreground)]">
                  oturum tamamlandı
                </p>
              </CardContent>
            </Card>

            {/* Odakta tamamlanan görevler */}
            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex justify-center mb-2">
                  <div className="rounded-lg bg-amber-500/15 p-2">
                    <Zap className="h-4 w-4 text-amber-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold font-mono">
                  {tasksCompletedDuringFocus}
                </p>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {"g\u00F6rev tamamland\u0131"}
                </p>
              </CardContent>
            </Card>
          </div>
        </motion.div>

        {/* Pomodoro Tekniği İpucu */}
        <motion.div
          initial="hidden"
          animate="visible"
          custom={6}
          variants={fadeUp}
          className="mt-6"
        >
          <div className="rounded-xl border border-[var(--border)] bg-[var(--secondary)]/30 p-4">
            <div className="flex items-start gap-3">
              <Timer className="h-4 w-4 text-[var(--muted-foreground)] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-medium text-[var(--muted-foreground)] mb-1">
                  Pomodoro Tekniği
                </p>
                <p className="text-xs text-[var(--muted-foreground)]/70 leading-relaxed">
                  25 dakika odaklanma, 5 dakika kısa mola. Her 4 oturumdan sonra
                  15 dakika uzun mola. Bu ritim, derin odaklanmayı sürdürmenize
                  yardımcı olur.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

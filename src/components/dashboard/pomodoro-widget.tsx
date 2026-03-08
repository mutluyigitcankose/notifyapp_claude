"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Timer, Play, Pause, RotateCcw, Coffee, Brain } from "lucide-react";
import { useState, useEffect, useCallback, useRef } from "react";

type PomodoroMode = "work" | "break" | "longBreak";

const modeConfig: Record<
  PomodoroMode,
  { label: string; minutes: number; color: string; icon: typeof Timer }
> = {
  work: {
    label: "Odaklan",
    minutes: 25,
    color: "from-red-500 to-orange-500",
    icon: Brain,
  },
  break: {
    label: "Kısa Mola",
    minutes: 5,
    color: "from-green-500 to-emerald-500",
    icon: Coffee,
  },
  longBreak: {
    label: "Uzun Mola",
    minutes: 15,
    color: "from-blue-500 to-indigo-500",
    icon: Coffee,
  },
};

export function PomodoroWidget() {
  const [mode, setMode] = useState<PomodoroMode>("work");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const config = modeConfig[mode];
  const totalSeconds = config.minutes * 60;
  const progress = ((totalSeconds - secondsLeft) / totalSeconds) * 100;

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  const switchMode = useCallback(
    (newMode: PomodoroMode) => {
      setMode(newMode);
      setSecondsLeft(modeConfig[newMode].minutes * 60);
      setIsRunning(false);
    },
    []
  );

  useEffect(() => {
    if (isRunning && secondsLeft > 0) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0) {
      setIsRunning(false);
      if (mode === "work") {
        setCompletedSessions((prev) => prev + 1);
        // Her 4 oturumda uzun mola
        if ((completedSessions + 1) % 4 === 0) {
          switchMode("longBreak");
        } else {
          switchMode("break");
        }
      } else {
        switchMode("work");
      }
      // Bildirim sesi
      if (typeof window !== "undefined" && "Notification" in window) {
        try {
          new Audio("/notification.mp3").play().catch(() => {});
        } catch {}
      }
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, secondsLeft, mode, completedSessions, switchMode]);

  const reset = () => {
    setSecondsLeft(config.minutes * 60);
    setIsRunning(false);
  };

  // Dairesel ilerleme SVG parametreleri
  const size = 120;
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <Card className="card-hover">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Timer className="h-4 w-4 text-red-400" />
            <span>Pomodoro</span>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-[var(--muted-foreground)]">
            <span>{completedSessions} oturum</span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Mod Seçici */}
        <div className="flex gap-1 mb-4">
          {(Object.entries(modeConfig) as [PomodoroMode, typeof config][]).map(
            ([key, cfg]) => (
              <button
                key={key}
                onClick={() => switchMode(key)}
                className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  mode === key
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm"
                    : "bg-[var(--secondary)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                }`}
              >
                {cfg.label}
              </button>
            )
          )}
        </div>

        {/* Zamanlayıcı */}
        <div className="flex flex-col items-center">
          <div className="relative">
            <svg width={size} height={size} className="-rotate-90">
              {/* Arka plan çemberi */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="var(--secondary)"
                strokeWidth={strokeWidth}
              />
              {/* İlerleme çemberi */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="var(--primary)"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-1000 ease-linear"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-mono font-bold tracking-wider">
                {String(minutes).padStart(2, "0")}:
                {String(seconds).padStart(2, "0")}
              </span>
              <span className="text-[10px] text-[var(--muted-foreground)] mt-0.5">
                {config.label}
              </span>
            </div>
          </div>

          {/* Kontroller */}
          <div className="flex items-center gap-3 mt-4">
            <Button
              size="icon"
              variant="ghost"
              onClick={reset}
              className="h-9 w-9"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              onClick={() => setIsRunning(!isRunning)}
              className="h-12 w-12 rounded-full shadow-lg"
            >
              {isRunning ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5 ml-0.5" />
              )}
            </Button>
            <div className="w-9" /> {/* Spacer */}
          </div>

          {/* Oturum noktaları (4'lü grup) */}
          <div className="flex items-center gap-1.5 mt-3">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-2 w-2 rounded-full transition-colors ${
                  i < completedSessions % 4
                    ? "bg-[var(--primary)]"
                    : "bg-[var(--secondary)]"
                }`}
              />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

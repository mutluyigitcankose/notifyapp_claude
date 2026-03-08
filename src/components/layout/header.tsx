"use client";

import { getGreeting, formatTurkishDate } from "@/lib/utils/date";
import {
  Command,
  LayoutDashboard,
  ListTodo,
  FolderKanban,
  Target,
  StickyNote,
  BarChart3,
  CalendarDays,
  Sun,
  Moon,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { GlobalSearch } from "@/components/layout/global-search";
import { NotificationCenter } from "@/components/layout/notification-center";

const navItems = [
  { href: "/", label: "Panel", icon: LayoutDashboard },
  { href: "/tasks", label: "Görevler", icon: ListTodo },
  { href: "/projects", label: "Projeler", icon: FolderKanban },
  { href: "/calendar", label: "Takvim", icon: CalendarDays },
  { href: "/habits", label: "Alışkanlıklar", icon: Target },
  { href: "/notes", label: "Notlar", icon: StickyNote },
  { href: "/analytics", label: "Analitik", icon: BarChart3 },
];

export function Header() {
  const pathname = usePathname();
  const [isDark, setIsDark] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Klavye kısayolu: Ctrl/Cmd + K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setShowSearch(true);
      }
      if (e.key === "Escape") {
        setShowSearch(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const toggleTheme = () => {
    const newDark = !isDark;
    setIsDark(newDark);
    if (newDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    try {
      localStorage.setItem("theme", newDark ? "dark" : "light");
    } catch {}
  };

  // Tema durumunu localStorage'dan yükle
  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved === "light") {
        setIsDark(false);
        document.documentElement.classList.remove("dark");
      }
    } catch {}
  }, []);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/80 backdrop-blur-xl">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          {/* Üst satır */}
          <div className="flex items-center justify-between h-14">
            <Link href="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
              <div className="rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-1.5 shadow-lg shadow-indigo-500/25">
                <Command className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight">
                  Command Center
                </h1>
                <p className="text-[10px] text-[var(--muted-foreground)] hidden sm:block">
                  {formatTurkishDate(currentTime)}
                </p>
              </div>
            </Link>

            <div className="hidden md:block text-center">
              <p className="text-sm">
                <span className="text-[var(--muted-foreground)]">
                  {getGreeting()},{" "}
                </span>
                <span className="font-semibold gradient-text">Komutan</span>
              </p>
              <p className="text-[10px] text-[var(--muted-foreground)] font-mono">
                {currentTime.toLocaleTimeString("tr-TR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>

            <div className="flex items-center gap-1">
              {/* Arama Butonu */}
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setShowSearch(true)}
                title="Ara (Ctrl+K)"
              >
                <Search className="h-4 w-4" />
              </Button>

              {/* Bildirim Merkezi */}
              <NotificationCenter />

              {/* Tema Değiştirici */}
              <Button size="icon" variant="ghost" onClick={toggleTheme}>
                {isDark ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Navigasyon Tabları */}
          <nav className="flex items-center gap-0.5 -mb-px overflow-x-auto pb-0" style={{ scrollbarWidth: "none" }}>
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium rounded-t-lg border-b-2 transition-all whitespace-nowrap ${
                    isActive
                      ? "border-[var(--primary)] text-[var(--primary)] bg-[var(--primary)]/5"
                      : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-[var(--border)]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Global Arama Modal */}
      {showSearch && <GlobalSearch onClose={() => setShowSearch(false)} />}
    </>
  );
}

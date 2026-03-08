"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useFetch } from "@/hooks/use-fetch";
import type { Task, Project, Note, Habit } from "@/types";
import {
  Search,
  ListTodo,
  FolderKanban,
  StickyNote,
  Target,
  X,
  ArrowRight,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface GlobalSearchProps {
  onClose: () => void;
}

type SearchResult = {
  type: "task" | "project" | "note" | "habit";
  id: number;
  title: string;
  subtitle?: string;
  href: string;
};

const iconMap = {
  task: ListTodo,
  project: FolderKanban,
  note: StickyNote,
  habit: Target,
};

const typeLabels = {
  task: "Görev",
  project: "Proje",
  note: "Not",
  habit: "Alışkanlık",
};

export function GlobalSearch({ onClose }: GlobalSearchProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const { data: tasks } = useFetch<Task[]>("/api/tasks");
  const { data: projects } = useFetch<Project[]>("/api/projects");
  const { data: notes } = useFetch<Note[]>("/api/notes");
  const { data: habits } = useFetch<Habit[]>("/api/habits");

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo<SearchResult[]>(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();

    const matches: SearchResult[] = [];

    (tasks || []).forEach((t) => {
      if (t.title.toLowerCase().includes(q)) {
        matches.push({
          type: "task",
          id: t.id,
          title: t.title,
          subtitle: t.projectName || undefined,
          href: "/tasks",
        });
      }
    });

    (projects || []).forEach((p) => {
      if (p.name.toLowerCase().includes(q)) {
        matches.push({
          type: "project",
          id: p.id,
          title: p.name,
          subtitle: p.description || undefined,
          href: "/projects",
        });
      }
    });

    (notes || []).forEach((n) => {
      if (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
      ) {
        matches.push({
          type: "note",
          id: n.id,
          title: n.title,
          subtitle: n.content.slice(0, 60),
          href: "/notes",
        });
      }
    });

    (habits || []).forEach((h) => {
      if (h.name.toLowerCase().includes(q)) {
        matches.push({
          type: "habit",
          id: h.id,
          title: h.name,
          href: "/habits",
        });
      }
    });

    return matches.slice(0, 10);
  }, [query, tasks, projects, notes, habits]);

  const handleSelect = (result: SearchResult) => {
    router.push(result.href);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter" && results[selectedIndex]) {
      handleSelect(results[selectedIndex]);
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Arama Kutusu */}
      <div className="relative w-full max-w-lg mx-4 bg-[var(--card)] rounded-2xl border border-[var(--border)] shadow-2xl overflow-hidden">
        {/* Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border)]">
          <Search className="h-5 w-5 text-[var(--muted-foreground)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Görev, proje, not veya alışkanlık ara..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--muted-foreground)]"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-[var(--accent)] cursor-pointer"
          >
            <X className="h-4 w-4 text-[var(--muted-foreground)]" />
          </button>
        </div>

        {/* Sonuçlar */}
        {query.trim() && (
          <div className="max-h-[300px] overflow-y-auto p-2">
            {results.length > 0 ? (
              results.map((result, i) => {
                const Icon = iconMap[result.type];
                return (
                  <button
                    key={`${result.type}-${result.id}`}
                    onClick={() => handleSelect(result)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                      i === selectedIndex
                        ? "bg-[var(--primary)]/10 text-[var(--primary)]"
                        : "hover:bg-[var(--accent)]"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {result.title}
                      </p>
                      {result.subtitle && (
                        <p className="text-[10px] text-[var(--muted-foreground)] truncate">
                          {result.subtitle}
                        </p>
                      )}
                    </div>
                    <span className="text-[10px] text-[var(--muted-foreground)] bg-[var(--secondary)] px-2 py-0.5 rounded-full shrink-0">
                      {typeLabels[result.type]}
                    </span>
                    <ArrowRight className="h-3 w-3 text-[var(--muted-foreground)] shrink-0" />
                  </button>
                );
              })
            ) : (
              <div className="text-center py-8">
                <Search className="h-8 w-8 text-[var(--muted-foreground)] mx-auto mb-2 opacity-30" />
                <p className="text-sm text-[var(--muted-foreground)]">
                  Sonuç bulunamadı
                </p>
              </div>
            )}
          </div>
        )}

        {/* Alt bilgi */}
        <div className="px-4 py-2 border-t border-[var(--border)] flex items-center gap-4 text-[10px] text-[var(--muted-foreground)]">
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-[var(--secondary)] font-mono">↑↓</kbd>{" "}
            gezin
          </span>
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-[var(--secondary)] font-mono">Enter</kbd>{" "}
            seç
          </span>
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-[var(--secondary)] font-mono">Esc</kbd>{" "}
            kapat
          </span>
        </div>
      </div>
    </div>
  );
}

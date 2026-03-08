"use client";

import { Header } from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useFetch, useMutation } from "@/hooks/use-fetch";
import type { Project } from "@/types";
import {
  FolderKanban,
  Plus,
  Loader2,
  Trash2,
  Calendar,
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const statusLabels: Record<
  string,
  { label: string; variant: "success" | "warning" | "outline" | "default" }
> = {
  active: { label: "Aktif", variant: "success" },
  paused: { label: "Duraklatılmış", variant: "warning" },
  completed: { label: "Tamamlandı", variant: "default" },
  archived: { label: "Arşiv", variant: "outline" },
};

const projectColors = [
  "#6366F1",
  "#EC4899",
  "#10B981",
  "#F59E0B",
  "#3B82F6",
  "#8B5CF6",
  "#EF4444",
  "#06B6D4",
];

export default function ProjectsPage() {
  const { data: projects, loading, refetch } = useFetch<Project[]>(
    "/api/projects"
  );
  const { mutate: createProject, loading: creating } = useMutation<Project>(
    "/api/projects"
  );
  const { mutate: updateProject } = useMutation<Project>("", "PATCH");
  const { mutate: deleteProject } = useMutation("", "DELETE");

  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newColor, setNewColor] = useState("#6366F1");

  const handleAdd = async () => {
    if (!newName.trim()) return;
    await createProject({
      name: newName.trim(),
      description: newDesc.trim() || undefined,
      color: newColor,
    });
    setNewName("");
    setNewDesc("");
    setShowForm(false);
    refetch();
  };

  const handleProgress = async (id: number, progress: number) => {
    await updateProject(
      { progress, status: progress >= 100 ? "completed" : "active" },
      `/api/projects/${id}`
    );
    refetch();
  };

  const handleDelete = async (id: number) => {
    await deleteProject(undefined, `/api/projects/${id}`);
    refetch();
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
            <div className="rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 p-2.5">
              <FolderKanban className="h-6 w-6 text-purple-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Projelerim</h2>
              <p className="text-sm text-[var(--muted-foreground)]">
                Aktif projelerini takip et, ilerleme durumunu güncelle
              </p>
            </div>
          </div>
          <Button onClick={() => setShowForm(!showForm)} size="sm">
            <Plus className="h-4 w-4 mr-1.5" />
            Yeni Proje
          </Button>
        </motion.div>

        {/* Yeni Proje Formu */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <Card>
                <CardContent className="p-4 space-y-3">
                  <Input
                    placeholder="Proje adı..."
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                    autoFocus
                  />
                  <textarea
                    placeholder="Açıklama (isteğe bağlı)..."
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="flex w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm placeholder:text-[var(--muted-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] min-h-[60px] resize-none"
                  />
                  <div>
                    <label className="text-xs text-[var(--muted-foreground)] mb-1.5 block">
                      Renk
                    </label>
                    <div className="flex gap-2">
                      {projectColors.map((color) => (
                        <button
                          key={color}
                          onClick={() => setNewColor(color)}
                          className={`h-7 w-7 rounded-full cursor-pointer transition-transform ${
                            newColor === color
                              ? "ring-2 ring-offset-2 ring-[var(--primary)] ring-offset-[var(--card)] scale-110"
                              : "hover:scale-105"
                          }`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>
                      İptal
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleAdd}
                      disabled={creating || !newName.trim()}
                    >
                      {creating && <Loader2 className="h-4 w-4 animate-spin mr-1.5" />}
                      Oluştur
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Proje Listesi */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-40 rounded-xl bg-[var(--card)] border border-[var(--border)] shimmer"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(projects || []).map((project, i) => {
              const status = statusLabels[project.status] || statusLabels.active;
              return (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Card className="card-hover group relative overflow-hidden">
                    <div
                      className="absolute top-0 left-0 w-1 h-full"
                      style={{ backgroundColor: project.color }}
                    />
                    <CardContent className="p-5 pl-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div
                            className="h-4 w-4 rounded-full"
                            style={{ backgroundColor: project.color }}
                          />
                          <h3 className="text-base font-semibold">{project.name}</h3>
                        </div>
                        <div className="flex items-center gap-1">
                          <Badge variant={status.variant} className="text-[10px]">
                            {status.label}
                          </Badge>
                          <button
                            onClick={() => handleDelete(project.id)}
                            className="p-1 rounded-lg hover:bg-red-500/15 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-red-400" />
                          </button>
                        </div>
                      </div>

                      {project.description && (
                        <p className="text-xs text-[var(--muted-foreground)] mb-3 line-clamp-2">
                          {project.description}
                        </p>
                      )}

                      <div className="flex items-center gap-2 mb-2">
                        <Progress value={project.progress} className="flex-1 h-2" />
                        <span className="text-xs font-mono text-[var(--muted-foreground)] w-10 text-right">
                          %{project.progress}
                        </span>
                      </div>

                      {/* Hızlı İlerleme Butonları */}
                      <div className="flex gap-1 mb-2">
                        {[0, 25, 50, 75, 100].map((val) => (
                          <button
                            key={val}
                            onClick={() => handleProgress(project.id, val)}
                            className={`flex-1 py-1 rounded text-[10px] font-medium transition-colors cursor-pointer ${
                              project.progress >= val
                                ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                                : "bg-[var(--secondary)] text-[var(--muted-foreground)] hover:bg-[var(--accent)]"
                            }`}
                          >
                            %{val}
                          </button>
                        ))}
                      </div>

                      {project.deadline && (
                        <div className="flex items-center gap-1 text-[10px] text-[var(--muted-foreground)]">
                          <Calendar className="h-2.5 w-2.5" />
                          <span>
                            Son tarih:{" "}
                            {new Date(project.deadline).toLocaleDateString("tr-TR", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}

            {(projects || []).length === 0 && (
              <div className="col-span-2 text-center py-12">
                <FolderKanban className="h-12 w-12 text-[var(--muted-foreground)] mx-auto mb-3 opacity-40" />
                <p className="text-lg font-medium text-[var(--muted-foreground)]">
                  Henüz proje eklenmedi
                </p>
                <p className="text-sm text-[var(--muted-foreground)] mt-1">
                  Yeni bir proje oluşturarak başlayın
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

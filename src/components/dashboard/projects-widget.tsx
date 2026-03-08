"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useFetch, useMutation } from "@/hooks/use-fetch";
import type { Project } from "@/types";
import { Folder, Plus, Loader2, Calendar } from "lucide-react";
import { useState } from "react";

const statusLabels: Record<string, { label: string; variant: "success" | "warning" | "outline" | "default" }> = {
  active: { label: "Aktif", variant: "success" },
  paused: { label: "Duraklatılmış", variant: "warning" },
  completed: { label: "Tamamlandı", variant: "default" },
  archived: { label: "Arşiv", variant: "outline" },
};

export function ProjectsWidget() {
  const { data: projects, loading, refetch } = useFetch<Project[]>(
    "/api/projects"
  );
  const { mutate: createProject, loading: creating } = useMutation<Project>(
    "/api/projects"
  );
  const { mutate: updateProject } = useMutation<Project>("", "PATCH");
  const [showInput, setShowInput] = useState(false);
  const [newName, setNewName] = useState("");

  const handleAdd = async () => {
    if (!newName.trim()) return;
    const result = await createProject({ name: newName.trim() });
    if (result) {
      setNewName("");
      setShowInput(false);
      refetch();
    }
  };

  const handleProgressUpdate = async (id: number, progress: number) => {
    await updateProject({ progress }, `/api/projects/${id}`);
    refetch();
  };

  if (loading) {
    return (
      <Card className="card-hover">
        <CardHeader>
          <CardTitle>Projeler</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  const activeProjects = (projects || []).filter(
    (p) => p.status === "active" || p.status === "paused"
  );

  return (
    <Card className="card-hover">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Folder className="h-4 w-4" />
            <span>Projeler</span>
            <Badge variant="outline">{activeProjects.length}</Badge>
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
        {showInput && (
          <div className="flex gap-2 mb-3">
            <Input
              placeholder="Yeni proje adı..."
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
        )}

        <div className="space-y-3">
          {activeProjects.slice(0, 5).map((project) => {
            const status = statusLabels[project.status];
            return (
              <div
                key={project.id}
                className="p-3 rounded-lg border border-[var(--border)] hover:bg-[var(--accent)] transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                    <span className="text-sm font-medium">{project.name}</span>
                  </div>
                  <Badge variant={status.variant} className="text-[10px]">
                    {status.label}
                  </Badge>
                </div>

                <div className="flex items-center gap-2">
                  <Progress
                    value={project.progress}
                    className="flex-1 h-1.5"
                    indicatorClassName={`bg-gradient-to-r`}
                  />
                  <span className="text-[10px] font-mono text-[var(--muted-foreground)] w-8 text-right">
                    %{project.progress}
                  </span>
                </div>

                {project.deadline && (
                  <div className="flex items-center gap-1 mt-1.5 text-[10px] text-[var(--muted-foreground)]">
                    <Calendar className="h-2.5 w-2.5" />
                    <span>
                      {new Date(project.deadline).toLocaleDateString("tr-TR")}
                    </span>
                  </div>
                )}

                {/* Quick progress buttons */}
                <div className="flex gap-1 mt-2">
                  {[25, 50, 75, 100].map((val) => (
                    <button
                      key={val}
                      onClick={() =>
                        handleProgressUpdate(project.id, val)
                      }
                      className={`px-1.5 py-0.5 rounded text-[10px] transition-colors cursor-pointer ${
                        project.progress >= val
                          ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                          : "bg-[var(--secondary)] text-[var(--muted-foreground)] hover:bg-[var(--accent)]"
                      }`}
                    >
                      %{val}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}

          {activeProjects.length === 0 && !showInput && (
            <div className="text-center py-6">
              <Folder className="h-8 w-8 text-[var(--muted-foreground)] mx-auto mb-2" />
              <p className="text-sm text-[var(--muted-foreground)]">
                Henüz proje eklenmedi
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

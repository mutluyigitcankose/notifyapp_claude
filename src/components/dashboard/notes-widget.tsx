"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useFetch, useMutation } from "@/hooks/use-fetch";
import type { Note } from "@/types";
import { StickyNote, Plus, Pin, Loader2, Trash2 } from "lucide-react";
import { useState } from "react";

export function NotesWidget() {
  const { data: notesData, loading, refetch } = useFetch<Note[]>("/api/notes");
  const { mutate: createNote, loading: creating } = useMutation<Note>(
    "/api/notes"
  );
  const { mutate: deleteNote } = useMutation("", "DELETE");
  const { mutate: updateNote } = useMutation("", "PATCH");
  const [showInput, setShowInput] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");

  const handleAdd = async () => {
    if (!newTitle.trim()) return;
    const result = await createNote({
      title: newTitle.trim(),
      content: newContent.trim(),
    });
    if (result) {
      setNewTitle("");
      setNewContent("");
      setShowInput(false);
      refetch();
    }
  };

  const handleDelete = async (id: number) => {
    await deleteNote(undefined, `/api/notes/${id}`);
    refetch();
  };

  const handlePin = async (note: Note) => {
    await updateNote({ isPinned: !note.isPinned }, `/api/notes/${note.id}`);
    refetch();
  };

  if (loading) {
    return (
      <Card className="card-hover">
        <CardHeader>
          <CardTitle>Notlar</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  const notes = notesData || [];

  return (
    <Card className="card-hover">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <StickyNote className="h-4 w-4" />
            <span>Hızlı Notlar</span>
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
          <div className="space-y-2 mb-3 p-3 rounded-lg bg-[var(--secondary)]">
            <Input
              placeholder="Not başlığı..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              autoFocus
            />
            <textarea
              placeholder="İçerik yazmın..."
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="flex w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm placeholder:text-[var(--muted-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] min-h-[60px] resize-none"
            />
            <div className="flex justify-end gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowInput(false)}
              >
                İptal
              </Button>
              <Button
                size="sm"
                onClick={handleAdd}
                disabled={creating || !newTitle.trim()}
              >
                {creating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Kaydet"
                )}
              </Button>
            </div>
          </div>
        )}

        <div className="space-y-2 max-h-[280px] overflow-y-auto">
          {notes.slice(0, 6).map((note) => (
            <div
              key={note.id}
              className="p-3 rounded-lg border border-[var(--border)] hover:bg-[var(--accent)] transition-colors group"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    {note.isPinned && (
                      <Pin className="h-3 w-3 text-amber-500 fill-amber-500" />
                    )}
                    <p className="text-sm font-medium truncate">{note.title}</p>
                  </div>
                  {note.content && (
                    <p className="text-xs text-[var(--muted-foreground)] mt-1 line-clamp-2">
                      {note.content}
                    </p>
                  )}
                </div>
                <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2">
                  <button
                    onClick={() => handlePin(note)}
                    className="p-1 rounded hover:bg-[var(--secondary)] cursor-pointer"
                  >
                    <Pin
                      className={`h-3 w-3 ${
                        note.isPinned
                          ? "text-amber-500 fill-amber-500"
                          : "text-[var(--muted-foreground)]"
                      }`}
                    />
                  </button>
                  <button
                    onClick={() => handleDelete(note.id)}
                    className="p-1 rounded hover:bg-red-500/15 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3 text-red-400" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {notes.length === 0 && !showInput && (
            <div className="text-center py-6">
              <StickyNote className="h-8 w-8 text-[var(--muted-foreground)] mx-auto mb-2" />
              <p className="text-sm text-[var(--muted-foreground)]">
                Henüz not eklenmedi
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

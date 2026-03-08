"use client";

import { Header } from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFetch, useMutation } from "@/hooks/use-fetch";
import type { Note } from "@/types";
import {
  StickyNote,
  Plus,
  Pin,
  Loader2,
  Trash2,
  Search,
} from "lucide-react";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

const noteColors = [
  { value: "#1e1e2e", label: "Varsayılan" },
  { value: "#FEF3C7", label: "Sarı" },
  { value: "#DBEAFE", label: "Mavi" },
  { value: "#F3E8FF", label: "Mor" },
  { value: "#D1FAE5", label: "Yeşil" },
  { value: "#FFE4E6", label: "Pembe" },
];

export default function NotesPage() {
  const { data: notesData, loading, refetch } = useFetch<Note[]>("/api/notes");
  const { mutate: createNote, loading: creating } = useMutation<Note>(
    "/api/notes"
  );
  const { mutate: deleteNote } = useMutation("", "DELETE");
  const { mutate: updateNote } = useMutation("", "PATCH");

  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newColor, setNewColor] = useState("#1e1e2e");
  const [searchQuery, setSearchQuery] = useState("");

  const handleAdd = async () => {
    if (!newTitle.trim()) return;
    await createNote({
      title: newTitle.trim(),
      content: newContent.trim(),
      color: newColor,
    });
    setNewTitle("");
    setNewContent("");
    setNewColor("#1e1e2e");
    setShowForm(false);
    refetch();
  };

  const handleDelete = async (id: number) => {
    await deleteNote(undefined, `/api/notes/${id}`);
    refetch();
  };

  const handlePin = async (note: Note) => {
    await updateNote({ isPinned: !note.isPinned }, `/api/notes/${note.id}`);
    refetch();
  };

  const notes = notesData || [];
  const filteredNotes = useMemo(() => {
    if (!searchQuery.trim()) return notes;
    const q = searchQuery.toLowerCase();
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
    );
  }, [notes, searchQuery]);

  const pinnedNotes = filteredNotes.filter((n) => n.isPinned);
  const otherNotes = filteredNotes.filter((n) => !n.isPinned);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header />
      <main className="max-w-[1000px] mx-auto px-4 sm:px-6 py-8">
        <motion.div
          className="mb-6 flex items-center justify-between"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 p-2.5">
              <StickyNote className="h-6 w-6 text-amber-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Notlarım</h2>
              <p className="text-sm text-[var(--muted-foreground)]">
                Hızlı notlar al, fikirleri kaydet
              </p>
            </div>
          </div>
          <Button onClick={() => setShowForm(!showForm)} size="sm">
            <Plus className="h-4 w-4 mr-1.5" />
            Yeni Not
          </Button>
        </motion.div>

        {/* Arama */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]" />
          <Input
            placeholder="Notlarda ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Yeni Not Formu */}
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
                    placeholder="Not başlığı..."
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    autoFocus
                  />
                  <textarea
                    placeholder="İçerik yazın..."
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    className="flex w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm placeholder:text-[var(--muted-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] min-h-[100px] resize-none"
                  />
                  <div>
                    <label className="text-xs text-[var(--muted-foreground)] mb-1.5 block">
                      Renk
                    </label>
                    <div className="flex gap-2">
                      {noteColors.map((color) => (
                        <button
                          key={color.value}
                          onClick={() => setNewColor(color.value)}
                          className={`h-6 w-6 rounded-full cursor-pointer border transition-transform ${
                            newColor === color.value
                              ? "ring-2 ring-offset-1 ring-[var(--primary)] ring-offset-[var(--card)] scale-110"
                              : "border-[var(--border)] hover:scale-105"
                          }`}
                          style={{ backgroundColor: color.value }}
                          title={color.label}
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
                      disabled={creating || !newTitle.trim()}
                    >
                      {creating && <Loader2 className="h-4 w-4 animate-spin mr-1.5" />}
                      Kaydet
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Not Listesi */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-32 rounded-xl bg-[var(--card)] border border-[var(--border)] shimmer"
              />
            ))}
          </div>
        ) : (
          <>
            {/* Sabitlenmiş Notlar */}
            {pinnedNotes.length > 0 && (
              <div className="mb-6">
                <p className="text-xs text-[var(--muted-foreground)] uppercase tracking-wider mb-3 px-1 font-medium flex items-center gap-1.5">
                  <Pin className="h-3 w-3" />
                  Sabitlenmiş
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {pinnedNotes.map((note, i) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      index={i}
                      onPin={handlePin}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Diğer Notlar */}
            {otherNotes.length > 0 && (
              <div>
                {pinnedNotes.length > 0 && (
                  <p className="text-xs text-[var(--muted-foreground)] uppercase tracking-wider mb-3 px-1 font-medium">
                    Diğer Notlar
                  </p>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {otherNotes.map((note, i) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      index={i}
                      onPin={handlePin}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </div>
            )}

            {filteredNotes.length === 0 && (
              <div className="text-center py-12">
                <StickyNote className="h-12 w-12 text-[var(--muted-foreground)] mx-auto mb-3 opacity-40" />
                <p className="text-lg font-medium text-[var(--muted-foreground)]">
                  {searchQuery ? "Sonuç bulunamadı" : "Henüz not eklenmedi"}
                </p>
                <p className="text-sm text-[var(--muted-foreground)] mt-1">
                  {searchQuery
                    ? "Farklı anahtar kelimelerle deneyin"
                    : "Yeni bir not ekleyerek başlayın"}
                </p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function NoteCard({
  note,
  index,
  onPin,
  onDelete,
}: {
  note: Note;
  index: number;
  onPin: (note: Note) => void;
  onDelete: (id: number) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="card-hover group h-full">
        <CardContent className="p-4 flex flex-col h-full">
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-1.5 min-w-0">
              {note.isPinned && (
                <Pin className="h-3 w-3 text-amber-500 fill-amber-500 shrink-0" />
              )}
              <h3 className="text-sm font-semibold truncate">{note.title}</h3>
            </div>
            <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2">
              <button
                onClick={() => onPin(note)}
                className="p-1 rounded hover:bg-[var(--secondary)] cursor-pointer"
                title={note.isPinned ? "Sabitlemeyi kaldır" : "Sabitle"}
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
                onClick={() => onDelete(note.id)}
                className="p-1 rounded hover:bg-red-500/15 cursor-pointer"
                title="Sil"
              >
                <Trash2 className="h-3 w-3 text-red-400" />
              </button>
            </div>
          </div>
          {note.content && (
            <p className="text-xs text-[var(--muted-foreground)] line-clamp-4 flex-1 whitespace-pre-wrap">
              {note.content}
            </p>
          )}
          <div className="flex items-center gap-2 mt-3 pt-2 border-t border-[var(--border)]">
            <span className="text-[10px] text-[var(--muted-foreground)]">
              {new Date(note.updatedAt).toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
            {note.tags && note.tags.length > 0 && (
              <div className="flex gap-1 ml-auto">
                {note.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[9px] px-1.5 py-0.5 rounded-full bg-[var(--secondary)] text-[var(--muted-foreground)]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

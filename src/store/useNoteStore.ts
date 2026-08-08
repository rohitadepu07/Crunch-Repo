import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Note } from '../types';
import { generateId } from '../utils/generateId';

interface NoteState {
  notes: Note[];
  activeNoteId: string | null;

  addNote: (title?: string) => string;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  togglePin: (id: string) => void;
  setActiveNote: (id: string | null) => void;

  searchNotes: (query: string) => Note[];
}

export const useNoteStore = create<NoteState>()(
  persist(
    (set, get) => ({
      notes: [],
      activeNoteId: null,

      addNote: (title = 'Untitled Note') => {
        const id = generateId();
        set((s) => ({
          notes: [
            {
              id,
              title,
              content: '',
              tags: [],
              pinned: false,
              createdAt: Date.now(),
              updatedAt: Date.now(),
            },
            ...s.notes,
          ],
          activeNoteId: id,
        }));
        return id;
      },

      updateNote: (id, updates) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, ...updates, updatedAt: Date.now() } : n
          ),
        })),

      deleteNote: (id) =>
        set((s) => {
          const remaining = s.notes.filter((n) => n.id !== id);
          return {
            notes: remaining,
            activeNoteId:
              s.activeNoteId === id ? remaining[0]?.id ?? null : s.activeNoteId,
          };
        }),

      togglePin: (id) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, pinned: !n.pinned, updatedAt: Date.now() } : n
          ),
        })),

      setActiveNote: (id) => set({ activeNoteId: id }),

      searchNotes: (query) => {
        const q = query.toLowerCase();
        return get().notes.filter(
          (n) =>
            n.title.toLowerCase().includes(q) ||
            n.content.toLowerCase().includes(q) ||
            n.tags.some((t) => t.toLowerCase().includes(q))
        );
      },
    }),
    { name: 'novadash-notes' }
  )
);

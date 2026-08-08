import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Todo, TodoLabel, TodoPriority } from '../types';
import { generateId } from '../utils/generateId';

interface TodoState {
  todos: Todo[];
  labels: TodoLabel[];
  filterLabel: string | null;
  filterPriority: TodoPriority | null;

  addTodo: (text: string, options?: Partial<Todo>) => void;
  updateTodo: (id: string, updates: Partial<Todo>) => void;
  deleteTodo: (id: string) => void;
  toggleComplete: (id: string) => void;
  reorderTodos: (todos: Todo[]) => void;

  addLabel: (name: string, color: string) => void;
  deleteLabel: (id: string) => void;

  setFilterLabel: (id: string | null) => void;
  setFilterPriority: (p: TodoPriority | null) => void;

  getStats: () => { total: number; completed: number; pending: number; overdue: number };
}

export const useTodoStore = create<TodoState>()(
  persist(
    (set, get) => ({
      todos: [],
      labels: [
        { id: 'lbl-work', name: 'Work', color: '#6366f1' },
        { id: 'lbl-personal', name: 'Personal', color: '#10b981' },
        { id: 'lbl-urgent', name: 'Urgent', color: '#ef4444' },
      ],
      filterLabel: null,
      filterPriority: null,

      addTodo: (text, options = {}) =>
        set((s) => ({
          todos: [
            ...s.todos,
            {
              id: generateId(),
              text,
              completed: false,
              priority: 'none',
              labels: [],
              children: [],
              order: s.todos.length,
              createdAt: Date.now(),
              updatedAt: Date.now(),
              ...options,
            },
          ],
        })),

      updateTodo: (id, updates) =>
        set((s) => ({
          todos: s.todos.map((t) =>
            t.id === id ? { ...t, ...updates, updatedAt: Date.now() } : t
          ),
        })),

      deleteTodo: (id) =>
        set((s) => {
          const todo = s.todos.find((t) => t.id === id);
          const childIds = todo?.children ?? [];
          return {
            todos: s.todos.filter((t) => t.id !== id && !childIds.includes(t.id)),
          };
        }),

      toggleComplete: (id) =>
        set((s) => ({
          todos: s.todos.map((t) =>
            t.id === id
              ? {
                  ...t,
                  completed: !t.completed,
                  completedAt: !t.completed ? Date.now() : undefined,
                  updatedAt: Date.now(),
                }
              : t
          ),
        })),

      reorderTodos: (todos) => set({ todos }),

      addLabel: (name, color) =>
        set((s) => ({
          labels: [...s.labels, { id: generateId(), name, color }],
        })),

      deleteLabel: (id) =>
        set((s) => ({
          labels: s.labels.filter((l) => l.id !== id),
          todos: s.todos.map((t) => ({
            ...t,
            labels: t.labels.filter((l) => l !== id),
          })),
        })),

      setFilterLabel: (id) => set({ filterLabel: id }),
      setFilterPriority: (p) => set({ filterPriority: p }),

      getStats: () => {
        const todos = get().todos;
        const now = Date.now();
        return {
          total: todos.length,
          completed: todos.filter((t) => t.completed).length,
          pending: todos.filter((t) => !t.completed).length,
          overdue: todos.filter(
            (t) => !t.completed && t.dueDate && t.dueDate < now
          ).length,
        };
      },
    }),
    { name: 'novadash-todos' }
  )
);

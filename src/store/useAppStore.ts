import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Board, Widget, AppSettings } from '../types';
import { generateId } from '../utils/generateId';

const DEFAULT_SETTINGS: AppSettings = {
  colorMode: 'dark',
  themeId: 'aurora',
  accentColor: '#6366f1',
  fontFamily: 'inter',
  backgroundType: 'gradient',
  backgroundGradient: 'from-slate-900 via-purple-900 to-slate-900',
  blurIntensity: 12,
  widgetOpacity: 0.75,
  widgetBlur: 12,
  cornerRadius: 16,
  animationsEnabled: true,
  gridSize: 12,
  clock24h: false,
  clockShowSeconds: true,
  defaultSearchEngine: 'google',
  trackHistory: true,
  trackProductivity: true,
  syncEnabled: false,
};

const DEFAULT_BOARD: Board = {
  id: 'board-default',
  name: 'My Dashboard',
  icon: '🏠',
  color: '#6366f1',
  widgets: [
    {
      id: 'w-clock',
      type: 'clock',
      title: 'Clock',
      position: { x: 0, y: 0, w: 3, h: 2 },
      size: 'md',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'w-search',
      type: 'search',
      title: 'Search',
      position: { x: 3, y: 0, w: 6, h: 1 },
      size: 'lg',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'w-weather',
      type: 'weather',
      title: 'Weather',
      position: { x: 9, y: 0, w: 3, h: 2 },
      size: 'md',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'w-todo',
      type: 'todo',
      title: 'Tasks',
      position: { x: 0, y: 2, w: 3, h: 4 },
      size: 'md',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'w-pomodoro',
      type: 'pomodoro',
      title: 'Pomodoro',
      position: { x: 3, y: 1, w: 3, h: 3 },
      size: 'md',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'w-quote',
      type: 'quote',
      title: 'Quote',
      position: { x: 6, y: 1, w: 3, h: 2 },
      size: 'md',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'w-bookmarks',
      type: 'bookmarks',
      title: 'Bookmarks',
      position: { x: 9, y: 2, w: 3, h: 4 },
      size: 'md',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
  ],
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

interface AppState {
  boards: Board[];
  activeBoardId: string;
  settings: AppSettings;
  isCommandPaletteOpen: boolean;
  isSettingsOpen: boolean;
  isFocusMode: boolean;
  isEditMode: boolean;

  // Board actions
  setActiveBoard: (id: string) => void;
  addBoard: (name: string, icon?: string, color?: string) => void;
  updateBoard: (id: string, updates: Partial<Board>) => void;
  deleteBoard: (id: string) => void;

  // Widget actions
  addWidget: (boardId: string, widget: Omit<Widget, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateWidget: (boardId: string, widgetId: string, updates: Partial<Widget>) => void;
  removeWidget: (boardId: string, widgetId: string) => void;
  reorderWidgets: (boardId: string, widgets: Widget[]) => void;

  // Settings
  updateSettings: (updates: Partial<AppSettings>) => void;
  resetSettings: () => void;

  // UI State
  setCommandPaletteOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setFocusMode: (active: boolean) => void;
  setEditMode: (active: boolean) => void;

  // Active board helper
  getActiveBoard: () => Board | undefined;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      boards: [DEFAULT_BOARD],
      activeBoardId: DEFAULT_BOARD.id,
      settings: DEFAULT_SETTINGS,
      isCommandPaletteOpen: false,
      isSettingsOpen: false,
      isFocusMode: false,
      isEditMode: false,

      setActiveBoard: (id) => set({ activeBoardId: id }),

      addBoard: (name, icon = '📋', color = '#6366f1') => {
        const newBoard: Board = {
          id: generateId(),
          name,
          icon,
          color,
          widgets: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set((s) => ({ boards: [...s.boards, newBoard], activeBoardId: newBoard.id }));
      },

      updateBoard: (id, updates) =>
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === id ? { ...b, ...updates, updatedAt: Date.now() } : b
          ),
        })),

      deleteBoard: (id) =>
        set((s) => {
          const remaining = s.boards.filter((b) => b.id !== id);
          return {
            boards: remaining,
            activeBoardId:
              s.activeBoardId === id ? remaining[0]?.id ?? '' : s.activeBoardId,
          };
        }),

      addWidget: (boardId, widgetData) =>
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === boardId
              ? {
                  ...b,
                  widgets: [
                    ...b.widgets,
                    {
                      ...widgetData,
                      id: generateId(),
                      createdAt: Date.now(),
                      updatedAt: Date.now(),
                    },
                  ],
                  updatedAt: Date.now(),
                }
              : b
          ),
        })),

      updateWidget: (boardId, widgetId, updates) =>
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === boardId
              ? {
                  ...b,
                  widgets: b.widgets.map((w) =>
                    w.id === widgetId
                      ? { ...w, ...updates, updatedAt: Date.now() }
                      : w
                  ),
                  updatedAt: Date.now(),
                }
              : b
          ),
        })),

      removeWidget: (boardId, widgetId) =>
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === boardId
              ? {
                  ...b,
                  widgets: b.widgets.filter((w) => w.id !== widgetId),
                  updatedAt: Date.now(),
                }
              : b
          ),
        })),

      reorderWidgets: (boardId, widgets) =>
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === boardId ? { ...b, widgets, updatedAt: Date.now() } : b
          ),
        })),

      updateSettings: (updates) =>
        set((s) => ({ settings: { ...s.settings, ...updates } })),

      resetSettings: () => set({ settings: DEFAULT_SETTINGS }),

      setCommandPaletteOpen: (open) => set({ isCommandPaletteOpen: open }),
      setSettingsOpen: (open) => set({ isSettingsOpen: open }),
      setFocusMode: (active) => set({ isFocusMode: active }),
      setEditMode: (active) => set({ isEditMode: active }),

      getActiveBoard: () => {
        const { boards, activeBoardId } = get();
        return boards.find((b) => b.id === activeBoardId);
      },
    }),
    {
      name: 'novadash-app-store',
      partialize: (s) => ({
        boards: s.boards,
        activeBoardId: s.activeBoardId,
        settings: s.settings,
      }),
    }
  )
);

// ============================================================
// NovaDash — Global TypeScript Types
// ============================================================

export type WidgetType =
  | 'clock'
  | 'weather'
  | 'calendar'
  | 'todo'
  | 'pomodoro'
  | 'notes'
  | 'quote'
  | 'habit'
  | 'countdown'
  | 'bookmarks'
  | 'recent-tabs'
  | 'calculator'
  | 'search';

export type WidgetSize = 'sm' | 'md' | 'lg' | 'xl';

export interface WidgetPosition {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Widget {
  id: string;
  type: WidgetType;
  title: string;
  position: WidgetPosition;
  size: WidgetSize;
  settings?: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
}

export interface Board {
  id: string;
  name: string;
  icon: string;
  color: string;
  widgets: Widget[];
  createdAt: number;
  updatedAt: number;
}

// ── Bookmarks ─────────────────────────────────────────────
export interface Bookmark {
  id: string;
  title: string;
  url: string;
  favicon?: string;
  folderId?: string;
  pinned: boolean;
  tags: string[];
  visitCount: number;
  lastVisited?: number;
  createdAt: number;
  updatedAt: number;
  chromeId?: string; // Chrome bookmarks API ID
}

export interface BookmarkFolder {
  id: string;
  name: string;
  parentId?: string;
  children: (Bookmark | BookmarkFolder)[];
  createdAt: number;
  chromeId?: string;
}

// ── Todos ─────────────────────────────────────────────────
export type TodoPriority = 'none' | 'low' | 'medium' | 'high' | 'urgent';

export interface TodoLabel {
  id: string;
  name: string;
  color: string;
}

export interface RecurringConfig {
  type: 'daily' | 'weekly' | 'monthly';
  interval: number;
  daysOfWeek?: number[];
}

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  priority: TodoPriority;
  labels: string[];
  dueDate?: number;
  recurring?: RecurringConfig;
  parentId?: string;
  children: string[];
  boardId?: string;
  order: number;
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
}

// ── Notes ─────────────────────────────────────────────────
export interface Note {
  id: string;
  title: string;
  content: string; // TipTap JSON string
  tags: string[];
  pinned: boolean;
  boardId?: string;
  createdAt: number;
  updatedAt: number;
}

// ── Habits ────────────────────────────────────────────────
export interface HabitEntry {
  date: string; // YYYY-MM-DD
  completed: boolean;
  value?: number;
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  frequency: 'daily' | 'weekly';
  target?: number;
  unit?: string;
  entries: HabitEntry[];
  streak: number;
  bestStreak: number;
  createdAt: number;
}

// ── Analytics ─────────────────────────────────────────────
export interface DailyStats {
  date: string;
  bookmarksOpened: number;
  focusMinutes: number;
  tasksCompleted: number;
  habitsCompleted: number;
  pomodoroSessions: number;
}

// ── Settings & Theme ──────────────────────────────────────
export type ColorMode = 'dark' | 'light' | 'system';
export type FontFamily = 'inter' | 'outfit' | 'geist' | 'jetbrains';
export type BackgroundType = 'gradient' | 'image' | 'video' | 'solid';

export interface ThemeDefinition {
  id: string;
  name: string;
  description: string;
  preview: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    gradientFrom: string;
    gradientTo: string;
    gradientVia?: string;
  };
}

export interface AppSettings {
  // Appearance
  colorMode: ColorMode;
  themeId: string;
  accentColor: string;
  fontFamily: FontFamily;

  // Background
  backgroundType: BackgroundType;
  backgroundImage?: string;
  backgroundVideo?: string;
  backgroundGradient: string;
  blurIntensity: number;

  // Widgets
  widgetOpacity: number;
  widgetBlur: number;
  cornerRadius: number;
  animationsEnabled: boolean;
  gridSize: number;

  // Wallpaper
  wallpaperCollection?: string;

  // Clock
  clock24h: boolean;
  clockShowSeconds: boolean;

  // Search
  defaultSearchEngine: string;

  // Privacy
  trackHistory: boolean;
  trackProductivity: boolean;

  // Sync
  syncEnabled: boolean;
}

// ── User / Auth ───────────────────────────────────────────
export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  provider: 'google' | 'anonymous';
}

// ── Chrome Integration ────────────────────────────────────
export interface TabInfo {
  id: number;
  title: string;
  url: string;
  favicon?: string;
  active: boolean;
  pinned: boolean;
  muted: boolean;
  groupId?: number;
}

export interface HistoryEntry {
  id: string;
  url: string;
  title: string;
  lastVisitTime: number;
  visitCount: number;
  favicon?: string;
}

// ── Search ────────────────────────────────────────────────
export interface SearchEngine {
  id: string;
  name: string;
  shortcut: string;
  url: string;
  icon: string;
  color: string;
}

// ── Widget-specific settings ──────────────────────────────
export interface PomodoroSettings {
  workDuration: number;
  shortBreak: number;
  longBreak: number;
  sessionsBeforeLong: number;
  autoStart: boolean;
  notificationsEnabled: boolean;
}

export interface WeatherSettings {
  unit: 'celsius' | 'fahrenheit';
  showForecast: boolean;
  location?: { lat: number; lon: number; name: string };
}

export interface CountdownSettings {
  targetDate: number;
  eventName: string;
  showDays: boolean;
  showHours: boolean;
  showMinutes: boolean;
  showSeconds: boolean;
}

export interface ClockSettings {
  timezone?: string;
  format: '12h' | '24h';
  showSeconds: boolean;
  showDate: boolean;
  style: 'digital' | 'minimal';
}

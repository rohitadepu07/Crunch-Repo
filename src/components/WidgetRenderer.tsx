import React, { lazy, Suspense } from 'react';
import type { Widget, WidgetType } from '../types';

const ClockWidget = lazy(() => import('../widgets/ClockWidget'));
const WeatherWidget = lazy(() => import('../widgets/WeatherWidget'));
const CalendarWidget = lazy(() => import('../widgets/CalendarWidget'));
const TodoWidget = lazy(() => import('../widgets/TodoWidget'));
const PomodoroWidget = lazy(() => import('../widgets/PomodoroWidget'));
const NotesWidget = lazy(() => import('../widgets/NotesWidget'));
const QuoteWidget = lazy(() => import('../widgets/QuoteWidget'));
const HabitWidget = lazy(() => import('../widgets/HabitWidget'));
const CountdownWidget = lazy(() => import('../widgets/CountdownWidget'));
const BookmarksWidget = lazy(() => import('../widgets/BookmarksWidget'));
const RecentTabsWidget = lazy(() => import('../widgets/RecentTabsWidget'));
const CalculatorWidget = lazy(() => import('../widgets/CalculatorWidget'));
const SearchWidget = lazy(() => import('../widgets/SearchWidget'));

interface WidgetRendererProps {
  type: WidgetType;
  settings?: Record<string, unknown>;
  widget?: Widget;
}

function WidgetSkeleton() {
  return <div className="skeleton w-full h-full rounded-2xl" />;
}

export default function WidgetRenderer({ type, settings, widget }: WidgetRendererProps) {
  return (
    <Suspense fallback={<WidgetSkeleton />}>
      {type === 'clock' && <ClockWidget settings={settings as any} />}
      {type === 'weather' && <WeatherWidget settings={settings as any} />}
      {type === 'calendar' && <CalendarWidget />}
      {type === 'todo' && <TodoWidget />}
      {type === 'pomodoro' && <PomodoroWidget />}
      {type === 'notes' && <NotesWidget />}
      {type === 'quote' && <QuoteWidget />}
      {type === 'habit' && <HabitWidget />}
      {type === 'countdown' && <CountdownWidget settings={settings as any} />}
      {type === 'bookmarks' && <BookmarksWidget widget={widget} />}
      {type === 'recent-tabs' && <RecentTabsWidget />}
      {type === 'calculator' && <CalculatorWidget />}
      {type === 'search' && <SearchWidget />}
    </Suspense>
  );
}

export const WIDGET_META: Record<WidgetType, { label: string; emoji: string; description: string; defaultSize: { w: number; h: number } }> = {
  clock: { label: 'Clock', emoji: '🕐', description: 'Digital clock with date display', defaultSize: { w: 3, h: 2 } },
  weather: { label: 'Weather', emoji: '🌤️', description: '3-day weather forecast', defaultSize: { w: 3, h: 3 } },
  calendar: { label: 'Calendar', emoji: '📅', description: 'Mini monthly calendar', defaultSize: { w: 3, h: 3 } },
  todo: { label: 'Tasks', emoji: '✅', description: 'Todo list with priorities', defaultSize: { w: 3, h: 4 } },
  pomodoro: { label: 'Pomodoro', emoji: '⏱️', description: 'Focus timer with breaks', defaultSize: { w: 3, h: 4 } },
  notes: { label: 'Notes', emoji: '📝', description: 'Rich text notes editor', defaultSize: { w: 4, h: 4 } },
  quote: { label: 'Quote', emoji: '💬', description: 'Daily inspirational quote', defaultSize: { w: 3, h: 2 } },
  habit: { label: 'Habits', emoji: '🔥', description: 'Daily habit tracker', defaultSize: { w: 3, h: 4 } },
  countdown: { label: 'Countdown', emoji: '⏳', description: 'Countdown to any event', defaultSize: { w: 4, h: 2 } },
  bookmarks: { label: 'Bookmarks', emoji: '🔖', description: 'Quick access bookmarks', defaultSize: { w: 3, h: 4 } },
  'recent-tabs': { label: 'Tabs', emoji: '🗂️', description: 'Open and recent tabs', defaultSize: { w: 3, h: 4 } },
  calculator: { label: 'Calculator', emoji: '🧮', description: 'Quick calculator', defaultSize: { w: 3, h: 4 } },
  search: { label: 'Search', emoji: '🔍', description: 'Multi-engine search bar', defaultSize: { w: 6, h: 2 } },
};

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Check, Flame } from 'lucide-react';
import { format } from 'date-fns';
import { generateId } from '../../utils/generateId';
import type { Habit, HabitEntry } from '../../types';

const HABIT_EMOJIS = ['💪', '📚', '🏃', '💧', '🧘', '🥗', '😴', '✍️', '🎯', '🌱'];
const HABIT_COLORS = ['#6366f1', '#ec4899', '#22c55e', '#3b82f6', '#f97316', '#eab308', '#a855f7', '#06b6d4'];

export default function HabitWidget() {
  const [habits, setHabits] = useState<Habit[]>([
    {
      id: 'h1', name: 'Exercise', icon: '💪', color: '#6366f1',
      frequency: 'daily', entries: [], streak: 3, bestStreak: 7, createdAt: Date.now(),
    },
    {
      id: 'h2', name: 'Reading', icon: '📚', color: '#22c55e',
      frequency: 'daily', entries: [], streak: 1, bestStreak: 14, createdAt: Date.now(),
    },
    {
      id: 'h3', name: 'Hydration', icon: '💧', color: '#3b82f6',
      frequency: 'daily', entries: [], streak: 5, bestStreak: 5, createdAt: Date.now(),
    },
  ]);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newIcon, setNewIcon] = useState(HABIT_EMOJIS[0]);
  const [newColor, setNewColor] = useState(HABIT_COLORS[0]);

  const today = format(new Date(), 'yyyy-MM-dd');

  const isCompletedToday = (habit: Habit) =>
    habit.entries.some((e) => e.date === today && e.completed);

  const toggleToday = (id: string) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const already = isCompletedToday(h);
        const entries = already
          ? h.entries.filter((e) => e.date !== today)
          : [...h.entries, { date: today, completed: true }];
        const streak = already ? Math.max(0, h.streak - 1) : h.streak + 1;
        return { ...h, entries, streak, bestStreak: Math.max(h.bestStreak, streak) };
      })
    );
  };

  const addHabit = () => {
    if (!newName.trim()) return;
    const h: Habit = {
      id: generateId(), name: newName.trim(), icon: newIcon,
      color: newColor, frequency: 'daily', entries: [],
      streak: 0, bestStreak: 0, createdAt: Date.now(),
    };
    setHabits((prev) => [...prev, h]);
    setNewName('');
    setShowAdd(false);
  };

  return (
    <div className="flex flex-col h-full gap-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-white/80">Habits</p>
        <button
          onClick={() => setShowAdd(true)}
          className="btn btn-ghost btn-icon"
          style={{ width: 26, height: 26 }}
        >
          <Plus size={13} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5">
        {habits.map((habit, idx) => {
          const done = isCompletedToday(habit);
          return (
            <motion.div
              key={habit.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-white/5 transition-colors group"
            >
              <span className="text-lg flex-shrink-0">{habit.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-white/80 truncate">{habit.name}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <Flame size={9} style={{ color: habit.color }} />
                  <span className="text-[10px]" style={{ color: habit.color }}>
                    {habit.streak} day streak
                  </span>
                </div>
              </div>
              <button
                onClick={() => toggleToday(habit.id)}
                className="w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all"
                style={{
                  borderColor: done ? habit.color : 'rgba(255,255,255,0.15)',
                  background: done ? habit.color : 'transparent',
                }}
              >
                {done && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  >
                    <Check size={12} className="text-white" />
                  </motion.div>
                )}
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Completion bar */}
      <div className="pt-1 border-t border-white/8">
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-white/30">Today</span>
          <span className="text-xs text-white/50">
            {habits.filter(isCompletedToday).length}/{habits.length}
          </span>
        </div>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${(habits.filter(isCompletedToday).length / Math.max(habits.length, 1)) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}

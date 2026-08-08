import React from 'react';
import { motion } from 'framer-motion';
import { BarChart2, CheckCircle, Clock, Flame, TrendingUp, Bookmark, Zap } from 'lucide-react';
import { useTodoStore } from '../store/useTodoStore';
import { useBookmarkStore } from '../store/useBookmarkStore';
import { useNoteStore } from '../store/useNoteStore';

export default function AnalyticsPage() {
  const { getStats } = useTodoStore();
  const { bookmarks } = useBookmarkStore();
  const { notes } = useNoteStore();

  const stats = getStats();
  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
  const todayVisited = bookmarks.filter(
    (b) => b.lastVisited && Date.now() - b.lastVisited < 86400000
  ).length;

  const statCards = [
    {
      label: 'Tasks Completed',
      value: stats.completed,
      total: stats.total,
      icon: <CheckCircle size={18} />,
      color: '#22c55e',
      suffix: `/ ${stats.total}`,
    },
    {
      label: 'Bookmarks Opened Today',
      value: todayVisited,
      icon: <Bookmark size={18} />,
      color: '#6366f1',
      suffix: '',
    },
    {
      label: 'Overdue Tasks',
      value: stats.overdue,
      icon: <Clock size={18} />,
      color: '#ef4444',
      suffix: '',
    },
    {
      label: 'Notes Created',
      value: notes.length,
      icon: <Zap size={18} />,
      color: '#f59e0b',
      suffix: '',
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-6 py-4 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 glass rounded-xl">
            <BarChart2 size={18} className="text-violet-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white/90 font-display">Productivity Analytics</h1>
            <p className="text-xs text-white/40">Your dashboard at a glance</p>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {statCards.map((card, idx) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              className="widget-card p-4"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 rounded-xl" style={{ background: `${card.color}20` }}>
                  <span style={{ color: card.color }}>{card.icon}</span>
                </div>
              </div>
              <p className="text-2xl font-bold font-display text-white/95">
                {card.value}
                <span className="text-sm font-normal text-white/35 ml-1">{card.suffix}</span>
              </p>
              <p className="text-xs text-white/45 mt-0.5">{card.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Completion Progress */}
        {stats.total > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="widget-card p-5 mb-4"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white/80">Task Completion Rate</h3>
              <span className="text-lg font-bold font-display text-white/90">{completionRate}%</span>
            </div>
            <div className="progress-bar">
              <motion.div
                className="progress-fill"
                initial={{ width: 0 }}
                animate={{ width: `${completionRate}%` }}
                transition={{ delay: 0.5, duration: 0.8, ease: 'easeOut' }}
              />
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-xs text-white/30">{stats.completed} done</span>
              <span className="text-xs text-white/30">{stats.pending} pending</span>
            </div>
          </motion.div>
        )}

        {/* Most visited bookmarks */}
        {bookmarks.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="widget-card p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={14} className="text-violet-400" />
              <h3 className="text-sm font-semibold text-white/80">Most Visited Bookmarks</h3>
            </div>
            <div className="space-y-2">
              {[...bookmarks]
                .sort((a, b) => b.visitCount - a.visitCount)
                .slice(0, 6)
                .map((bk, idx) => (
                  <div key={bk.id} className="flex items-center gap-3">
                    <span className="text-xs text-white/25 w-4 text-right">{idx + 1}</span>
                    {bk.favicon && (
                      <img src={bk.favicon} alt="" className="w-4 h-4 rounded flex-shrink-0" />
                    )}
                    <a
                      href={bk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 text-sm text-white/70 hover:text-white/90 truncate transition-colors"
                    >
                      {bk.title}
                    </a>
                    <span className="text-xs text-white/30">{bk.visitCount} visits</span>
                  </div>
                ))}
            </div>
          </motion.div>
        )}

        {bookmarks.length === 0 && stats.total === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-white/20 gap-3">
            <BarChart2 size={40} />
            <p className="text-base">No data to show yet</p>
            <p className="text-sm">Start adding tasks, bookmarks and notes to see your stats</p>
          </div>
        )}
      </div>
    </div>
  );
}

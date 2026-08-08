import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search } from 'lucide-react';
import type { WidgetType } from '../types';
import { WIDGET_META } from './WidgetRenderer';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'time', label: 'Time' },
  { id: 'productivity', label: 'Productivity' },
  { id: 'info', label: 'Info' },
  { id: 'tools', label: 'Tools' },
];

const WIDGET_CATEGORIES: Record<WidgetType, string> = {
  clock: 'time',
  calendar: 'time',
  countdown: 'time',
  pomodoro: 'productivity',
  todo: 'productivity',
  habit: 'productivity',
  notes: 'productivity',
  weather: 'info',
  quote: 'info',
  bookmarks: 'info',
  'recent-tabs': 'info',
  calculator: 'tools',
  search: 'tools',
};

interface AddWidgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (type: WidgetType) => void;
}

export default function AddWidgetModal({ isOpen, onClose, onAdd }: AddWidgetModalProps) {
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');

  const allTypes = Object.keys(WIDGET_META) as WidgetType[];
  const filtered = allTypes.filter((type) => {
    const meta = WIDGET_META[type];
    const matchesCategory = category === 'all' || WIDGET_CATEGORIES[type] === category;
    const matchesSearch =
      !search ||
      meta.label.toLowerCase().includes(search.toLowerCase()) ||
      meta.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="modal-panel"
            style={{ maxWidth: 560 }}
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <div>
                <h2 className="text-base font-bold text-white/90">Add Widget</h2>
                <p className="text-xs text-white/40 mt-0.5">Choose a widget to add to your board</p>
              </div>
              <button onClick={onClose} className="btn btn-ghost btn-icon">
                <X size={16} />
              </button>
            </div>

            {/* Search */}
            <div className="px-5 pt-3">
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search widgets…"
                  className="input pl-9 text-sm"
                />
              </div>
            </div>

            {/* Category tabs */}
            <div className="flex gap-1 px-5 pt-3">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                    category === cat.id ? 'bg-white/15 text-white/90' : 'text-white/40 hover:bg-white/8 hover:text-white/70'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Widget grid */}
            <div className="overflow-y-auto flex-1 p-5 pt-3">
              <div className="grid grid-cols-3 gap-2">
                {filtered.map((type, idx) => {
                  const meta = WIDGET_META[type];
                  return (
                    <motion.button
                      key={type}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.02 }}
                      onClick={() => { onAdd(type); onClose(); }}
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      className="flex flex-col items-center gap-2 p-4 glass rounded-2xl hover:bg-white/12 transition-all group text-left"
                    >
                      <span className="text-2xl">{meta.emoji}</span>
                      <div className="text-center">
                        <p className="text-sm font-semibold text-white/85">{meta.label}</p>
                        <p className="text-[10px] text-white/35 mt-0.5 leading-relaxed">{meta.description}</p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
              {filtered.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-white/25">
                  <Search size={24} />
                  <p className="text-sm mt-3">No widgets found</p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

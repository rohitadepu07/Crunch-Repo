import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Clock, FileText, Bookmark, Command, ArrowRight, Settings, Layers, CheckSquare } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useBookmarkStore } from '../store/useBookmarkStore';
import { useTodoStore } from '../store/useTodoStore';
import { useNoteStore } from '../store/useNoteStore';
import { parseSearchQuery, buildSearchUrl } from '../utils/searchEngines';

interface CommandItem {
  id: string;
  type: 'command' | 'bookmark' | 'note' | 'todo' | 'board' | 'setting';
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  action: () => void;
  keywords?: string[];
}

export default function CommandPalette() {
  const { isCommandPaletteOpen, setCommandPaletteOpen, boards, setActiveBoard, setSettingsOpen } = useAppStore();
  const { bookmarks } = useBookmarkStore();
  const { todos } = useTodoStore();
  const { notes, addNote } = useNoteStore();

  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setQuery('');
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isCommandPaletteOpen]);

  const close = useCallback(() => {
    setCommandPaletteOpen(false);
    setQuery('');
  }, [setCommandPaletteOpen]);

  const allItems = React.useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = [
      // Commands
      {
        id: 'cmd-settings',
        type: 'command',
        title: 'Open Settings',
        subtitle: 'Appearance, themes, sync',
        icon: <Settings size={16} />,
        action: () => { close(); setSettingsOpen(true); },
        keywords: ['settings', 'preferences', 'theme'],
      },
      {
        id: 'cmd-new-note',
        type: 'command',
        title: 'New Note',
        subtitle: 'Create a blank note',
        icon: <FileText size={16} />,
        action: () => { close(); addNote(); },
        keywords: ['note', 'write', 'create'],
      },
      // Boards
      ...boards.map((b) => ({
        id: `board-${b.id}`,
        type: 'board' as const,
        title: `Go to "${b.name}"`,
        subtitle: `Board · ${b.widgets.length} widgets`,
        icon: <Layers size={16} />,
        action: () => { close(); setActiveBoard(b.id); },
        keywords: ['board', b.name.toLowerCase()],
      })),
      // Bookmarks
      ...bookmarks.slice(0, 20).map((bk) => ({
        id: `bk-${bk.id}`,
        type: 'bookmark' as const,
        title: bk.title,
        subtitle: bk.url,
        icon: <Bookmark size={16} />,
        action: () => { close(); window.open(bk.url, '_blank'); },
        keywords: ['bookmark', bk.title.toLowerCase()],
      })),
      // Todos
      ...todos.filter((t) => !t.completed).slice(0, 10).map((t) => ({
        id: `todo-${t.id}`,
        type: 'todo' as const,
        title: t.text,
        subtitle: `Task · ${t.priority} priority`,
        icon: <CheckSquare size={16} />,
        action: () => { close(); },
        keywords: ['task', 'todo', t.text.toLowerCase()],
      })),
      // Notes
      ...notes.slice(0, 10).map((n) => ({
        id: `note-${n.id}`,
        type: 'note' as const,
        title: n.title,
        subtitle: 'Note',
        icon: <FileText size={16} />,
        action: () => { close(); },
        keywords: ['note', n.title.toLowerCase()],
      })),
    ];
    return items;
  }, [boards, bookmarks, todos, notes, close, setActiveBoard, setSettingsOpen, addNote]);

  const filtered = React.useMemo(() => {
    if (!query.trim()) return allItems.slice(0, 8);
    const q = query.toLowerCase();
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle?.toLowerCase().includes(q) ||
          item.keywords?.some((k) => k.includes(q))
      )
      .slice(0, 10);
  }, [query, allItems]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIdx]) {
        filtered[selectedIdx].action();
      } else if (query.trim()) {
        // Fall through to search
        const { engine, query: q } = parseSearchQuery(query);
        window.location.href = buildSearchUrl(engine, q);
        close();
      }
    }
  };

  const typeColor: Record<string, string> = {
    command: 'text-violet-400',
    bookmark: 'text-blue-400',
    note: 'text-amber-400',
    todo: 'text-emerald-400',
    board: 'text-cyan-400',
    setting: 'text-violet-400',
  };

  const typeLabel: Record<string, string> = {
    command: 'CMD',
    bookmark: 'LINK',
    note: 'NOTE',
    todo: 'TASK',
    board: 'BOARD',
    setting: 'SET',
  };

  return (
    <AnimatePresence>
      {isCommandPaletteOpen && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            className="modal-panel"
            style={{ maxWidth: 580 }}
            initial={{ opacity: 0, scale: 0.94, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -20 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10">
              <Command size={18} className="text-white/40 flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search commands, boards, notes, bookmarks…"
                className="flex-1 bg-transparent outline-none text-white/90 text-sm placeholder:text-white/30"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="text-white/30 hover:text-white/60 transition-colors text-xs"
                >
                  Clear
                </button>
              )}
              <kbd className="px-2 py-0.5 rounded text-xs bg-white/5 text-white/30 border border-white/10">ESC</kbd>
            </div>

            {/* Results */}
            <div className="overflow-y-auto flex-1 py-2 max-h-96">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-10 text-white/30">
                  <Search size={24} />
                  <span className="text-sm">No results found</span>
                </div>
              ) : (
                filtered.map((item, idx) => (
                  <button
                    key={item.id}
                    onClick={item.action}
                    onMouseEnter={() => setSelectedIdx(idx)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 transition-colors text-left ${
                      idx === selectedIdx ? 'bg-white/8' : 'hover:bg-white/5'
                    }`}
                  >
                    <span className={`${typeColor[item.type]} flex-shrink-0`}>{item.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white/90 truncate">{item.title}</p>
                      {item.subtitle && (
                        <p className="text-xs text-white/40 truncate mt-0.5">{item.subtitle}</p>
                      )}
                    </div>
                    <span className={`text-[10px] font-bold tracking-wider ${typeColor[item.type]} opacity-60`}>
                      {typeLabel[item.type]}
                    </span>
                    {idx === selectedIdx && (
                      <ArrowRight size={14} className="text-white/30" />
                    )}
                  </button>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center gap-4 px-4 py-2.5 border-t border-white/10">
              <div className="flex items-center gap-1.5 text-xs text-white/30">
                <Clock size={11} />
                <span>Type to search · Enter to open</span>
              </div>
              <div className="ml-auto flex items-center gap-3 text-xs text-white/30">
                <span><kbd className="bg-white/5 px-1.5 py-0.5 rounded border border-white/10">↑↓</kbd> navigate</span>
                <span><kbd className="bg-white/5 px-1.5 py-0.5 rounded border border-white/10">⏎</kbd> open</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

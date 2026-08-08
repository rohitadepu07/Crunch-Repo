import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown } from 'lucide-react';
import { SEARCH_ENGINES, parseSearchQuery, buildSearchUrl } from '../utils/searchEngines';
import { useAppStore } from '../store/useAppStore';
import type { SearchEngine } from '../types';

export default function SmartSearchBar() {
  const { settings } = useAppStore();
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [showEngines, setShowEngines] = useState(false);
  const [activeEngine, setActiveEngine] = useState<SearchEngine>(SEARCH_ENGINES[0]);
  const [detectedEngine, setDetectedEngine] = useState<SearchEngine | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName ?? '')) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, []);

  const handleInput = (val: string) => {
    setQuery(val);
    const spaceIdx = val.indexOf(' ');
    if (spaceIdx > 0) {
      const shortcut = val.slice(0, spaceIdx).toLowerCase();
      const engine = SEARCH_ENGINES.find((e) => e.shortcut === shortcut);
      setDetectedEngine(engine ?? null);
    } else {
      setDetectedEngine(null);
    }
  };

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;
    const { engine, query: q } = parseSearchQuery(query);
    const engine_final = detectedEngine ?? engine ?? activeEngine;
    window.location.href = buildSearchUrl(engine_final, q);
    setQuery('');
  };

  const displayEngine = detectedEngine ?? activeEngine;

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <motion.form
        onSubmit={handleSearch}
        className={`relative flex items-center gap-2 px-4 py-3 rounded-2xl transition-all duration-200 ${
          isFocused ? 'glass-strong' : 'glass'
        }`}
        style={{
          boxShadow: isFocused
            ? `0 0 0 2px var(--accent), 0 20px 60px rgba(0,0,0,0.4)`
            : 'var(--glass-shadow)',
        }}
        animate={{ scale: isFocused ? 1.01 : 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      >
        {/* Engine selector */}
        <button
          type="button"
          onClick={() => setShowEngines((s) => !s)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition-colors flex-shrink-0"
        >
          <span
            className="text-xs font-bold"
            style={{ color: displayEngine.color }}
          >
            {displayEngine.icon}
          </span>
          <span className="text-xs text-white/50 hidden sm:block">{displayEngine.name}</span>
          <ChevronDown size={12} className="text-white/30" />
        </button>

        <div className="w-px h-5 bg-white/10 flex-shrink-0" />

        {/* Search input */}
        <Search size={16} className="text-white/35 flex-shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleInput(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => { setIsFocused(false); setTimeout(() => setShowEngines(false), 150); }}
          placeholder={`Search with ${displayEngine.name}…`}
          className="flex-1 bg-transparent outline-none text-white/90 text-sm placeholder:text-white/30 min-w-0"
          autoComplete="off"
          autoFocus
        />

        {/* Shortcut hint */}
        <AnimatePresence>
          {detectedEngine && (
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="text-xs px-2 py-0.5 rounded-lg font-bold flex-shrink-0"
              style={{
                background: `${detectedEngine.color}22`,
                color: detectedEngine.color,
              }}
            >
              {detectedEngine.name}
            </motion.span>
          )}
        </AnimatePresence>

        {!isFocused && (
          <kbd className="hidden sm:block text-xs px-2 py-0.5 rounded bg-white/5 text-white/25 border border-white/10 flex-shrink-0">
            /
          </kbd>
        )}

        <button
          type="submit"
          className="btn btn-primary text-xs px-3 py-1.5 flex-shrink-0"
          style={{ fontSize: 12, padding: '6px 12px' }}
        >
          Go
        </button>
      </motion.form>

      {/* Engine selector dropdown */}
      <AnimatePresence>
        {showEngines && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className="absolute top-full mt-2 left-0 right-0 glass-strong rounded-2xl overflow-hidden z-50 py-2"
          >
            <div className="px-3 pb-2">
              <p className="text-xs text-white/30 font-medium uppercase tracking-wider">Search Engines</p>
            </div>
            <div className="grid grid-cols-4 gap-1 px-2 pb-2">
              {SEARCH_ENGINES.map((engine) => (
                <button
                  key={engine.id}
                  onClick={() => { setActiveEngine(engine); setShowEngines(false); }}
                  className={`flex flex-col items-center gap-1 p-2.5 rounded-xl transition-all ${
                    activeEngine.id === engine.id ? 'bg-white/12 ring-1 ring-white/20' : 'hover:bg-white/8'
                  }`}
                >
                  <span className="text-lg" style={{ color: engine.color }}>{engine.icon}</span>
                  <span className="text-xs text-white/60 font-medium">{engine.name}</span>
                  <span className="text-[10px] text-white/25 font-mono">{engine.shortcut}</span>
                </button>
              ))}
            </div>
            <div className="px-4 pt-2 border-t border-white/8">
              <p className="text-xs text-white/30">
                💡 Type <code className="bg-white/10 px-1 rounded">g react</code> to search Google directly
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

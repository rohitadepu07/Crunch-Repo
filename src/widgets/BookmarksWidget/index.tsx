import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Pin, Search, Plus } from 'lucide-react';
import { useBookmarkStore } from '../../store/useBookmarkStore';
import { useAppStore } from '../../store/useAppStore';
import { getFavicon } from '../../services/chromeBookmarks';
import type { Widget } from '../../types';

export default function BookmarksWidget({ widget }: { widget?: Widget }) {
  const { bookmarks, addBookmark, togglePin, recordVisit } = useBookmarkStore();
  const { getActiveBoard, updateWidget } = useAppStore();
  const board = getActiveBoard();

  useEffect(() => {
    if (!widget || !board) return;
    let requiredRows = 2;
    if (bookmarks.length > 6) requiredRows = 3;
    if (bookmarks.length > 12) requiredRows = 4;
    
    if (widget.position.h !== requiredRows || widget.position.w !== 3) {
      setTimeout(() => {
        updateWidget(board.id, widget.id, {
          position: { ...widget.position, w: 3, h: requiredRows }
        });
      }, 0);
    }
  }, [bookmarks.length, widget?.position?.h, widget?.position?.w, widget?.id, board?.id, updateWidget]);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');

  const pinned = bookmarks.filter((b) => b.pinned);
  const filtered = bookmarks
    .filter(
      (b) =>
        !search ||
        b.title.toLowerCase().includes(search.toLowerCase()) ||
        b.url.toLowerCase().includes(search.toLowerCase())
    );

  const handleAdd = () => {
    if (!newTitle.trim() || !newUrl.trim()) return;
    const url = newUrl.startsWith('http') ? newUrl : `https://${newUrl}`;
    addBookmark({
      title: newTitle.trim(),
      url,
      favicon: getFavicon(url),
      pinned: false,
      tags: [],
    });
    setNewTitle('');
    setNewUrl('');
    setShowAdd(false);
  };

  const displayList = search ? filtered : (pinned.length > 0 ? pinned : filtered);

  return (
    <div className="flex flex-col h-full gap-2">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search bookmarks…"
            className="w-full bg-white/5 border border-white/10 rounded-lg pl-7 pr-3 py-1.5 text-xs text-white/80 outline-none focus:border-white/25 placeholder:text-white/25"
          />
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="btn btn-glass btn-icon flex-shrink-0"
          style={{ width: 28, height: 28 }}
        >
          <Plus size={13} />
        </button>
      </div>

      {/* Add form */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="glass rounded-xl p-2 space-y-1.5">
              <input
                autoFocus
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Title"
                className="input text-xs py-1.5"
              />
              <input
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                placeholder="URL"
                className="input text-xs py-1.5"
              />
              <div className="flex gap-1">
                <button onClick={handleAdd} className="btn btn-primary text-xs py-1 flex-1">Save</button>
                <button onClick={() => setShowAdd(false)} className="btn btn-ghost text-xs py-1">Cancel</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bookmarks grid */}
      <div className="flex-1 overflow-y-auto">
        {displayList.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-white/25">
            <ExternalLink size={20} />
            <p className="text-xs">No bookmarks yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1.5">
            <AnimatePresence initial={false}>
              {displayList.map((bk, i) => (
                <motion.a
                  key={bk.id}
                  href={bk.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => recordVisit(bk.id)}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="group flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-white/10 transition-all cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-xl overflow-hidden bg-white/10 flex items-center justify-center flex-shrink-0">
                    {bk.favicon ? (
                      <img src={bk.favicon} alt="" className="w-full h-full object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    ) : (
                      <span className="text-xs font-bold text-white/60">
                        {bk.title.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-white/60 truncate w-full text-center leading-tight">
                    {bk.title.length > 10 ? bk.title.slice(0, 10) + '…' : bk.title}
                  </span>
                </motion.a>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

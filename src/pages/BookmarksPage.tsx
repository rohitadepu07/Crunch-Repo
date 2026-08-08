import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, ExternalLink, Pin, Trash2, Edit2, FolderOpen, Download, X, Check } from 'lucide-react';
import { useBookmarkStore } from '../store/useBookmarkStore';
import { getChromeBookmarks, getFavicon } from '../services/chromeBookmarks';

export default function BookmarksPage() {
  const {
    bookmarks, folders, searchQuery,
    addBookmark, updateBookmark, deleteBookmark, togglePin, recordVisit,
    importChromeBookmarks, setSearchQuery,
  } = useBookmarkStore();

  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [importing, setImporting] = useState(false);

  const filtered = bookmarks.filter(
    (b) =>
      !searchQuery ||
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.url.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pinned = filtered.filter((b) => b.pinned);
  const unpinned = filtered.filter((b) => !b.pinned);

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

  const handleSaveEdit = () => {
    if (!editId) return;
    updateBookmark(editId, { title: newTitle.trim(), url: newUrl.startsWith('http') ? newUrl : `https://${newUrl}` });
    setEditId(null);
  };

  const handleImport = async () => {
    setImporting(true);
    try {
      const tree = await getChromeBookmarks();
      if (tree.length > 0) {
        importChromeBookmarks(tree[0].children ?? []);
      }
    } catch (e) {
      console.log('Chrome bookmarks not available outside extension context');
    } finally {
      setImporting(false);
    }
  };

  const BookmarkCard = ({ bookmark }: { bookmark: typeof bookmarks[0] }) => {
    const isEditing = editId === bookmark.id;
    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="group widget-card p-3 flex flex-col gap-2"
      >
        {isEditing ? (
          <div className="space-y-1.5">
            <input autoFocus value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="input text-xs py-1.5" placeholder="Title" />
            <input value={newUrl} onChange={(e) => setNewUrl(e.target.value)} className="input text-xs py-1.5" placeholder="URL" />
            <div className="flex gap-1">
              <button onClick={handleSaveEdit} className="btn btn-primary text-xs py-1 flex-1"><Check size={11} /> Save</button>
              <button onClick={() => setEditId(null)} className="btn btn-ghost text-xs py-1"><X size={11} /></button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-2">
              <div className="w-8 h-8 rounded-xl bg-white/8 flex items-center justify-center flex-shrink-0 overflow-hidden">
                {bookmark.favicon ? (
                  <img src={bookmark.favicon} alt="" className="w-6 h-6 object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                ) : (
                  <span className="text-sm font-bold text-white/50">{bookmark.title.charAt(0)}</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-white/85 truncate">{bookmark.title}</p>
                <p className="text-[10px] text-white/35 truncate mt-0.5">{bookmark.url}</p>
              </div>
              {bookmark.pinned && <Pin size={10} className="text-violet-400 flex-shrink-0 mt-0.5" />}
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <a
                href={bookmark.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => recordVisit(bookmark.id)}
                className="flex-1 btn btn-glass text-xs py-1"
              >
                <ExternalLink size={11} /> Open
              </a>
              <button onClick={() => togglePin(bookmark.id)} className={`btn btn-glass btn-icon ${bookmark.pinned ? 'text-violet-400' : ''}`} style={{ width: 28, height: 28 }}>
                <Pin size={11} />
              </button>
              <button onClick={() => { setEditId(bookmark.id); setNewTitle(bookmark.title); setNewUrl(bookmark.url); }} className="btn btn-glass btn-icon" style={{ width: 28, height: 28 }}>
                <Edit2 size={11} />
              </button>
              <button onClick={() => deleteBookmark(bookmark.id)} className="btn btn-glass btn-icon text-red-400/70 hover:text-red-400" style={{ width: 28, height: 28 }}>
                <Trash2 size={11} />
              </button>
            </div>
          </>
        )}
      </motion.div>
    );
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-3">
        <div className="relative flex-1 max-w-md">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search bookmarks…"
            className="input pl-9"
          />
        </div>
        <div className="ml-auto flex gap-2">
          <button
            onClick={handleImport}
            disabled={importing}
            className="btn btn-glass text-xs"
          >
            <Download size={13} />
            {importing ? 'Importing…' : 'Import Chrome'}
          </button>
          <button onClick={() => setShowAdd(true)} className="btn btn-primary text-xs">
            <Plus size={13} /> Add Bookmark
          </button>
        </div>
      </div>

      {/* Add form */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-6 overflow-hidden"
          >
            <div className="glass rounded-2xl p-4 mb-3 flex gap-3 items-end">
              <div className="flex-1 space-y-2">
                <input autoFocus value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Title" className="input text-sm" />
                <input value={newUrl} onChange={(e) => setNewUrl(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAdd()} placeholder="URL (https://…)" className="input text-sm" />
              </div>
              <div className="flex gap-2">
                <button onClick={handleAdd} className="btn btn-primary">Save</button>
                <button onClick={() => setShowAdd(false)} className="btn btn-ghost">Cancel</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 pb-6">
        {bookmarks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-white/25">
            <FolderOpen size={48} />
            <p className="text-lg font-medium">No bookmarks yet</p>
            <p className="text-sm">Add your first bookmark or import from Chrome</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Pinned */}
            {pinned.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Pin size={12} className="text-violet-400" />
                  <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wider">Pinned</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  <AnimatePresence>
                    {pinned.map((bk) => (
                      <React.Fragment key={bk.id}>
                        <BookmarkCard bookmark={bk} />
                      </React.Fragment>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}
            {/* All */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <FolderOpen size={12} className="text-white/30" />
                <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wider">
                  All Bookmarks ({unpinned.length})
                </h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                <AnimatePresence>
                  {unpinned.map((bk) => (
                    <React.Fragment key={bk.id}>
                      <BookmarkCard bookmark={bk} />
                    </React.Fragment>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

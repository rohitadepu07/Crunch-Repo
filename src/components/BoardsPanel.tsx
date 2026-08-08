import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, LayoutDashboard, Trash2, Edit2, Check, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

const BOARD_ICONS = ['🏠', '💼', '📚', '🎯', '✈️', '🌱', '🎨', '⚡', '🔮', '🌊'];
const BOARD_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7'];

export default function BoardsPanel() {
  const { boards, activeBoardId, setActiveBoard, addBoard, deleteBoard, updateBoard } = useAppStore();
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState(BOARD_ICONS[0]);
  const [selectedColor, setSelectedColor] = useState(BOARD_COLORS[0]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const handleAdd = () => {
    if (!newName.trim()) return;
    addBoard(newName.trim(), selectedIcon, selectedColor);
    setNewName('');
    setIsAdding(false);
  };

  const handleEdit = (id: string) => {
    if (!editName.trim()) return;
    updateBoard(id, { name: editName.trim() });
    setEditingId(null);
  };

  return (
    <div className="flex flex-col h-full py-2">
      {/* Board tabs */}
      <div className="flex-1 overflow-y-auto space-y-1 px-2">
        <AnimatePresence initial={false}>
          {boards.map((board, idx) => (
            <motion.div
              key={board.id}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ delay: idx * 0.03 }}
            >
              {editingId === board.id ? (
                <div className="flex items-center gap-1 px-2">
                  <input
                    autoFocus
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleEdit(board.id);
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    className="input text-xs py-1 flex-1"
                  />
                  <button onClick={() => handleEdit(board.id)} className="text-green-400 p-1 hover:bg-white/10 rounded">
                    <Check size={12} />
                  </button>
                  <button onClick={() => setEditingId(null)} className="text-white/40 p-1 hover:bg-white/10 rounded">
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setActiveBoard(board.id)}
                  className={`w-full group flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-all ${
                    activeBoardId === board.id
                      ? 'bg-white/12 border border-white/15'
                      : 'hover:bg-white/6'
                  }`}
                >
                  <span className="text-base flex-shrink-0">{board.icon}</span>
                  <span className={`flex-1 text-left truncate font-medium ${
                    activeBoardId === board.id ? 'text-white/90' : 'text-white/60'
                  }`}>
                    {board.name}
                  </span>
                  {activeBoardId === board.id && (
                    <div
                      className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ background: board.color }}
                    />
                  )}
                  {/* Actions */}
                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => { e.stopPropagation(); setEditingId(board.id); setEditName(board.name); }}
                      className="p-1 hover:bg-white/10 rounded text-white/30 hover:text-white/70"
                    >
                      <Edit2 size={11} />
                    </button>
                    {boards.length > 1 && (
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteBoard(board.id); }}
                        className="p-1 hover:bg-red-500/20 rounded text-white/30 hover:text-red-400"
                      >
                        <Trash2 size={11} />
                      </button>
                    )}
                  </div>
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Add board form */}
      <div className="px-2 mt-2">
        <AnimatePresence>
          {isAdding && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-2 overflow-hidden"
            >
              <div className="glass rounded-xl p-3 space-y-2">
                <input
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAdd();
                    if (e.key === 'Escape') setIsAdding(false);
                  }}
                  placeholder="Board name…"
                  className="input text-xs py-1.5"
                />
                <div className="flex gap-1 flex-wrap">
                  {BOARD_ICONS.map((icon) => (
                    <button
                      key={icon}
                      onClick={() => setSelectedIcon(icon)}
                      className={`text-base p-1 rounded-lg transition-all ${
                        selectedIcon === icon ? 'bg-white/15 ring-1 ring-white/20' : 'hover:bg-white/8'
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1 flex-wrap">
                  {BOARD_COLORS.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`w-5 h-5 rounded-full transition-transform ${
                        selectedColor === color ? 'scale-125 ring-2 ring-white/50' : 'hover:scale-110'
                      }`}
                      style={{ background: color }}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={handleAdd} className="btn btn-primary text-xs py-1.5 flex-1">
                    <Plus size={12} /> Create
                  </button>
                  <button onClick={() => setIsAdding(false)} className="btn btn-ghost text-xs py-1.5">
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setIsAdding(true)}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/6 transition-all text-sm"
        >
          <Plus size={14} />
          <span>New Board</span>
        </button>
      </div>
    </div>
  );
}

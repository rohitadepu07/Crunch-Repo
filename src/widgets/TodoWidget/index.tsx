import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check, Trash2, ChevronRight, Flag } from 'lucide-react';
import { useTodoStore } from '../../store/useTodoStore';
import type { TodoPriority } from '../../types';

const PRIORITY_COLORS: Record<TodoPriority, string> = {
  none: 'text-white/25',
  low: 'text-cyan-400',
  medium: 'text-amber-400',
  high: 'text-orange-400',
  urgent: 'text-red-400',
};

export default function TodoWidget() {
  const { todos, addTodo, toggleComplete, deleteTodo } = useTodoStore();
  const [newText, setNewText] = useState('');
  const [priority, setPriority] = useState<TodoPriority>('none');
  const [showInput, setShowInput] = useState(false);

  const rootTodos = todos.filter((t) => !t.parentId).slice(0, 12);

  const handleAdd = () => {
    if (!newText.trim()) return;
    addTodo(newText.trim(), { priority });
    setNewText('');
    setPriority('none');
    setShowInput(false);
  };

  const priorities: TodoPriority[] = ['none', 'low', 'medium', 'high', 'urgent'];

  return (
    <div className="flex flex-col h-full gap-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-white/80">Tasks</p>
        <div className="flex items-center gap-1">
          <span className="text-xs text-white/30">
            {todos.filter((t) => t.completed).length}/{todos.length}
          </span>
          <button
            onClick={() => setShowInput(true)}
            className="btn btn-glass btn-icon ml-1"
            style={{ width: 26, height: 26 }}
          >
            <Plus size={13} />
          </button>
        </div>
      </div>

      {/* Add input */}
      <AnimatePresence>
        {showInput && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-1.5 p-2 glass rounded-xl">
              <input
                autoFocus
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAdd();
                  if (e.key === 'Escape') { setShowInput(false); setNewText(''); }
                }}
                placeholder="New task…"
                className="bg-transparent outline-none text-sm text-white/90 placeholder:text-white/25"
              />
              <div className="flex items-center justify-between">
                <div className="flex gap-1">
                  {priorities.map((p) => (
                    <button
                      key={p}
                      onClick={() => setPriority(p)}
                      className={`p-1 rounded text-xs transition-all ${
                        priority === p ? 'bg-white/15' : 'hover:bg-white/8'
                      } ${PRIORITY_COLORS[p]}`}
                    >
                      <Flag size={10} />
                    </button>
                  ))}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setShowInput(false); setNewText(''); }} className="text-xs text-white/30 hover:text-white/60 px-2">Cancel</button>
                  <button onClick={handleAdd} className="btn btn-primary text-xs py-1 px-2.5">Add</button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Todo list */}
      <div className="flex-1 overflow-y-auto space-y-0.5">
        {rootTodos.length === 0 && !showInput ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-white/25">
            <Check size={24} className="opacity-50" />
            <p className="text-xs">No tasks yet</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {rootTodos.map((todo, idx) => (
              <motion.div
                key={todo.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8, height: 0 }}
                transition={{ delay: idx * 0.02 }}
                className="group flex items-center gap-2 px-1.5 py-1.5 rounded-xl hover:bg-white/5 transition-colors"
              >
                <button
                  onClick={() => toggleComplete(todo.id)}
                  className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                    todo.completed
                      ? 'border-emerald-400 bg-emerald-400'
                      : 'border-white/20 hover:border-white/50'
                  }`}
                  style={{ width: 18, height: 18 }}
                >
                  {todo.completed && <Check size={10} className="text-white" />}
                </button>
                <span className={`flex-1 text-xs leading-relaxed transition-all ${
                  todo.completed ? 'line-through text-white/25' : 'text-white/80'
                }`}>
                  {todo.text}
                </span>
                <span className={`flex-shrink-0 ${PRIORITY_COLORS[todo.priority]}`}>
                  {todo.priority !== 'none' && <Flag size={10} />}
                </span>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="flex-shrink-0 opacity-0 group-hover:opacity-100 text-white/25 hover:text-red-400 transition-all"
                >
                  <Trash2 size={11} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Progress */}
      {todos.length > 0 && (
        <div className="pt-1 border-t border-white/8">
          <div className="progress-bar">
            <motion.div
              className="progress-fill"
              animate={{
                width: `${(todos.filter((t) => t.completed).length / todos.length) * 100}%`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

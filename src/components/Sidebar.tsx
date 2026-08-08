import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Bookmark,
  BarChart2,
  Settings,
  Plus,
  Zap,
  HelpCircle,
  User,
  X,
  Keyboard,
  Edit3,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface SidebarProps {
  currentPage: 'dashboard' | 'bookmarks' | 'analytics';
  onChangePage: (page: 'dashboard' | 'bookmarks' | 'analytics') => void;
}

export default function Sidebar({ currentPage, onChangePage }: SidebarProps) {
  const { setSettingsOpen, settings, isEditMode, setEditMode } = useAppStore();
  const [showHelp, setShowHelp] = useState(false);

  const navItems = [
    { id: 'dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { id: 'analytics', icon: <BarChart2 size={20} />, label: 'Analytics' },
  ] as const;

  const tooltipClasses = `
    absolute pointer-events-none opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 
    transition-all duration-200 z-50 text-xs px-2.5 py-1.5 rounded-lg font-medium shadow-2xl 
    bg-slate-955 text-white border border-white/10 whitespace-nowrap
    md:left-full md:top-1/2 md:-translate-y-1/2 md:ml-3 md:bottom-auto md:translate-x-0
    max-md:bottom-full max-md:left-1/2 max-md:-translate-x-1/2 max-md:mb-3 max-md:top-auto max-md:translate-y-0
  `;

  return (
    <>
      {/* ── Sidebar Container ── */}
      <div 
        className="fixed z-40 transition-all duration-300
          md:left-5 md:top-1/2 md:-translate-y-1/2 md:w-16 md:h-auto md:justify-start md:gap-5 md:flex-col md:rounded-3xl md:py-5 md:px-3
          max-md:bottom-4 max-md:left-1/2 max-md:-translate-x-1/2 max-md:w-[90%] max-md:max-w-md max-md:h-14 max-md:flex-row max-md:rounded-full max-md:px-4 max-md:py-2
          flex items-center justify-between glass shadow-2xl"
      >
        {/* ── Top: Profile (Desktop Only) ── */}
        <div className="hidden md:flex flex-col items-center border-b border-white/8 pb-4 w-full">
          <button 
            onClick={() => setSettingsOpen(true)}
            className="group relative w-10 h-10 rounded-full bg-gradient-to-tr from-violet-600 via-indigo-500 to-cyan-500 flex items-center justify-center border border-white/20 text-white shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <User size={18} />
            <span className={tooltipClasses}>Settings Profile</span>
          </button>
        </div>

        {/* ── Middle: Navigation Items ── */}
        <div 
          className="flex gap-2.5
            md:flex-col md:items-center md:gap-4
            max-md:flex-row max-md:flex-1 max-md:justify-around"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onChangePage(item.id)}
              className={`group relative w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                currentPage === item.id
                  ? 'text-white'
                  : 'text-white/45 hover:text-white/70 hover:bg-white/5'
              }`}
            >
              {currentPage === item.id && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl bg-white/12 border border-white/15 shadow-inner"
                  transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                />
              )}
              <span className="relative z-10">{item.icon}</span>
              <span className={tooltipClasses}>{item.label}</span>
            </button>
          ))}
        </div>

        {/* ── Bottom/Right Actions ── */}
        <div 
          className="flex gap-2.5
            md:flex-col md:items-center md:gap-4
            max-md:flex-row"
        >
          {/* Customize Layout Toggle */}
          <button
            onClick={() => setEditMode(!isEditMode)}
            className={`group relative w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
              isEditMode
                ? 'text-violet-400 bg-violet-500/10 border border-violet-500/20 shadow-inner'
                : 'text-white/45 hover:text-white/70 hover:bg-white/5'
            }`}
          >
            <Edit3 size={18} className={isEditMode ? 'animate-pulse' : ''} />
            <span className={tooltipClasses}>
              {isEditMode ? 'Finish Customizing' : 'Customize Layout'}
            </span>
          </button>
          {/* Help / Shortcuts Button */}
          <button
            onClick={() => setShowHelp(true)}
            className="group relative w-10 h-10 rounded-xl flex items-center justify-center text-white/45 hover:text-white/70 hover:bg-white/5 hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <HelpCircle size={18} />
            <span className={tooltipClasses}>Shortcuts Guide</span>
          </button>

          {/* Settings Button */}
          <button
            onClick={() => setSettingsOpen(true)}
            className="group relative w-10 h-10 rounded-xl flex items-center justify-center text-white/45 hover:text-white/70 hover:bg-white/5 hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <Settings size={18} className="transition-transform duration-500 hover:rotate-45" />
            <span className={tooltipClasses}>Settings</span>
          </button>
        </div>
      </div>

      {/* ── Help / Shortcuts Modal ── */}
      <AnimatePresence>
        {showHelp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHelp(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Modal Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', duration: 0.4 }}
              className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-white/12 bg-slate-950/80 p-6 shadow-2xl backdrop-blur-xl z-10 text-white"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Keyboard size={18} className="text-violet-400" />
                  <h3 className="font-semibold text-white/90">Keyboard Shortcuts</h3>
                </div>
                <button
                  onClick={() => setShowHelp(false)}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white/80 transition-colors cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Shortcuts List */}
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm py-1.5 border-b border-white/5">
                  <span className="text-white/60">Search Bar</span>
                  <kbd className="px-2 py-0.5 rounded bg-white/10 text-white/90 text-xs border border-white/10 font-mono shadow">/</kbd>
                </div>
                <div className="flex items-center justify-between text-sm py-1.5 border-b border-white/5">
                  <span className="text-white/60">Command Palette</span>
                  <div className="flex gap-1">
                    <kbd className="px-2 py-0.5 rounded bg-white/10 text-white/90 text-xs border border-white/10 font-mono shadow">Ctrl</kbd>
                    <span className="text-white/40">+</span>
                    <kbd className="px-2 py-0.5 rounded bg-white/10 text-white/90 text-xs border border-white/10 font-mono shadow">K</kbd>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm py-1.5 border-b border-white/5">
                  <span className="text-white/60">Open Bookmarks</span>
                  <div className="flex gap-1">
                    <kbd className="px-2 py-0.5 rounded bg-white/10 text-white/90 text-xs border border-white/10 font-mono shadow">Ctrl</kbd>
                    <span className="text-white/40">+</span>
                    <kbd className="px-2 py-0.5 rounded bg-white/10 text-white/90 text-xs border border-white/10 font-mono shadow">B</kbd>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm py-1.5">
                  <span className="text-white/60">Close Modals / Exit</span>
                  <kbd className="px-2 py-0.5 rounded bg-white/10 text-white/90 text-xs border border-white/10 font-mono shadow">Esc</kbd>
                </div>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setShowHelp(false)}
                className="mt-6 w-full btn btn-primary py-2 text-xs rounded-xl"
              >
                Got it
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Palette, Monitor, Sliders, Download, Upload, RotateCcw,
  Keyboard, X, Image, Link, FolderOpen, Trash2, Check,
  ExternalLink, AlertCircle, Sparkles, Plus, Bookmark,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { THEMES } from '../utils/themes';

interface SettingsPageProps {
  onClose: () => void;
  onAddWidget: () => void;
  onOpenBookmarks: () => void;
}

const TABS = [
  { id: 'appearance', label: 'Appearance', icon: <Palette size={14} /> },
  { id: 'background', label: 'Background', icon: <Image size={14} /> },
  { id: 'themes', label: 'Themes', icon: <Monitor size={14} /> },
  { id: 'widgets', label: 'Widgets', icon: <Sliders size={14} /> },
  { id: 'bookmarks', label: 'Bookmarks', icon: <Bookmark size={14} /> },
  { id: 'shortcuts', label: 'Shortcuts', icon: <Keyboard size={14} /> },
  { id: 'data', label: 'Data', icon: <Download size={14} /> },
];

const SHORTCUTS = [
  { keys: ['/', ''], action: 'Focus search bar' },
  { keys: ['Ctrl', 'K'], action: 'Open command palette' },
  { keys: ['Ctrl', 'B'], action: 'Bookmarks page' },
  { keys: ['Ctrl', 'N'], action: 'New note' },
  { keys: ['Ctrl', 'T'], action: 'New task' },
  { keys: ['Escape'], action: 'Close dialogs' },
];

// Curated wallpaper collections (high-quality Unsplash URLs)
const WALLPAPER_COLLECTIONS = [
  {
    id: 'nature',
    label: 'Nature',
    wallpapers: [
      { id: 'n1', url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80', thumb: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=70', label: 'Mountain Lake' },
      { id: 'n2', url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1920&q=80', thumb: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&q=70', label: 'Alpine Peak' },
      { id: 'n3', url: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=1920&q=80', thumb: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=400&q=70', label: 'Green Forest' },
      { id: 'n4', url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=80', thumb: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=70', label: 'Beach Sunset' },
    ],
  },
  {
    id: 'space',
    label: 'Space',
    wallpapers: [
      { id: 's1', url: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1920&q=80', thumb: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=400&q=70', label: 'Nebula' },
      { id: 's2', url: 'https://images.unsplash.com/photo-1446941611757-91d2c3bd3d45?w=1920&q=80', thumb: 'https://images.unsplash.com/photo-1446941611757-91d2c3bd3d45?w=400&q=70', label: 'Galaxy' },
      { id: 's3', url: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=1920&q=80', thumb: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=400&q=70', label: 'Starfield' },
      { id: 's4', url: 'https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=1920&q=80', thumb: 'https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=400&q=70', label: 'Moon' },
    ],
  },
  {
    id: 'minimal',
    label: 'Minimal',
    wallpapers: [
      { id: 'm1', url: 'https://images.unsplash.com/photo-1553356084-58ef4a67b2a7?w=1920&q=80', thumb: 'https://images.unsplash.com/photo-1553356084-58ef4a67b2a7?w=400&q=70', label: 'Purple Blur' },
      { id: 'm2', url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1920&q=80', thumb: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400&q=70', label: 'Gradient' },
      { id: 'm3', url: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=1920&q=80', thumb: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=400&q=70', label: 'Dark Abstract' },
      { id: 'm4', url: 'https://images.unsplash.com/photo-1550684376-efcbd6e3f031?w=1920&q=80', thumb: 'https://images.unsplash.com/photo-1550684376-efcbd6e3f031?w=400&q=70', label: 'Neon Lights' },
    ],
  },
  {
    id: 'city',
    label: 'City',
    wallpapers: [
      { id: 'c1', url: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1920&q=80', thumb: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=400&q=70', label: 'City Skyline' },
      { id: 'c2', url: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=1920&q=80', thumb: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=400&q=70', label: 'Tokyo Night' },
      { id: 'c3', url: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=1920&q=80', thumb: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=400&q=70', label: 'New York' },
      { id: 'c4', url: 'https://images.unsplash.com/photo-1520437358207-323b43b50729?w=1920&q=80', thumb: 'https://images.unsplash.com/photo-1520437358207-323b43b50729?w=400&q=70', label: 'Rain Street' },
    ],
  },
];

export default function SettingsPage({ onClose, onAddWidget, onOpenBookmarks }: SettingsPageProps) {
  const { settings, updateSettings, resetSettings, isFocusMode, setFocusMode } = useAppStore();
  const [activeTab, setActiveTab] = useState('background');
  const [urlInput, setUrlInput] = useState('');
  const [urlError, setUrlError] = useState('');
  const [urlLoading, setUrlLoading] = useState(false);
  const [activeCollection, setActiveCollection] = useState('nature');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Export / Import ─────────────────────────────────────
  const handleExport = () => {
    const { backgroundImage: _bg, ...exportSettings } = settings as any;
    const data = { settings: exportSettings, exportedAt: new Date().toISOString(), version: '1.0' };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'novadash-settings.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (data.settings) updateSettings(data.settings);
      } catch {}
    };
    reader.readAsText(file);
  };

  // ── Background: Upload from PC ──────────────────────────
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Warn about large files (>3MB might hit localStorage limits with base64)
    if (file.size > 5 * 1024 * 1024) {
      setUrlError('Image is too large (>5MB). Please use a URL or choose a smaller file.');
      return;
    }

    setUrlError('');
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      updateSettings({ backgroundType: 'image', backgroundImage: dataUrl });
    };
    reader.readAsDataURL(file);
    // Reset input so same file can be re-selected
    e.target.value = '';
  };

  // ── Background: URL / Pinterest ──────────────────────────
  const handleUrlApply = () => {
    const raw = urlInput.trim();
    if (!raw) return;

    setUrlError('');
    setUrlLoading(true);

    // Pinterest direct image extraction — Pinterest URLs often end with /originals/...
    // We try to extract the direct image URL from Pinterest pin pages
    let imageUrl = raw;

    // If it's a Pinterest pin URL (not already a direct image), use a common Pinterest CDN pattern
    if (raw.includes('pinterest.com/pin/')) {
      // Pinterest images are on i.pinimg.com — we can't scrape directly in extension context
      // Guide user to grab the direct image URL instead
      setUrlLoading(false);
      setUrlError(
        'For Pinterest: Right-click the image → "Open image in new tab" → copy that URL (starts with i.pinimg.com) and paste it here.'
      );
      return;
    }

    // Validate URL
    try {
      new URL(imageUrl);
    } catch {
      setUrlLoading(false);
      setUrlError('Invalid URL. Please enter a valid image URL.');
      return;
    }

    // Test if image loads
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      updateSettings({ backgroundType: 'image', backgroundImage: imageUrl });
      setUrlInput('');
      setUrlLoading(false);
    };
    img.onerror = () => {
      setUrlLoading(false);
      // CORS or 404 — apply anyway (browser will handle it as background-image)
      updateSettings({ backgroundType: 'image', backgroundImage: imageUrl });
      setUrlInput('');
    };
    img.src = imageUrl;
  };

  // ── Background: Wallpaper collection ────────────────────
  const applyWallpaper = (url: string) => {
    updateSettings({ backgroundType: 'image', backgroundImage: url });
  };

  const clearBackground = () => {
    updateSettings({ backgroundType: 'gradient', backgroundImage: undefined });
  };

  const currentBg = settings.backgroundImage;
  const isImageBg = settings.backgroundType === 'image' && !!currentBg;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div
        className="modal-panel"
        style={{ maxWidth: 720, height: '85vh' }}
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.92 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 flex-shrink-0">
          <h2 className="text-base font-bold text-white/90">Settings</h2>
          <button onClick={onClose} className="btn btn-ghost btn-icon"><X size={16} /></button>
        </div>

        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Sidebar */}
          <div className="w-40 border-r border-white/8 py-2 flex-shrink-0 overflow-y-auto">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium transition-all ${
                  activeTab === tab.id ? 'text-white/90 bg-white/8' : 'text-white/40 hover:text-white/70 hover:bg-white/5'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">

            {/* ── BACKGROUND TAB ── */}
            {activeTab === 'background' && (
              <>
                {/* Current background preview */}
                <Section title="Current Background">
                  <div className="relative h-28 rounded-2xl overflow-hidden border border-white/10">
                    {isImageBg ? (
                      <img
                        src={currentBg}
                        alt="Current background"
                        className="w-full h-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 flex items-center justify-center">
                        <Sparkles size={24} className="text-white/20" />
                        <span className="ml-2 text-sm text-white/30">Gradient Theme</span>
                      </div>
                    )}
                    {isImageBg && (
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-3">
                        <button
                          onClick={clearBackground}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/80 text-white text-xs font-medium hover:bg-red-500 transition-colors"
                        >
                          <Trash2 size={11} /> Remove Background
                        </button>
                      </div>
                    )}
                  </div>
                </Section>

                {/* Background type selector */}
                <Section title="Type">
                  <div className="flex gap-2">
                    {(['gradient', 'image'] as const).map((type) => (
                      <button
                        key={type}
                        onClick={() => updateSettings({ backgroundType: type })}
                        className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize transition-all ${
                          settings.backgroundType === type
                            ? 'bg-white/15 text-white/90 ring-1 ring-white/20'
                            : 'bg-white/5 text-white/40 hover:bg-white/10'
                        }`}
                      >
                        {type === 'gradient' ? '🎨 Gradient' : '🖼️ Image'}
                      </button>
                    ))}
                  </div>
                </Section>

                {/* Blur & Dimness (only meaningful for images) */}
                {settings.backgroundType === 'image' && (
                  <>
                    <Section title={`Background Blur (${settings.blurIntensity}px)`}>
                      <input
                        type="range" min={0} max={40} step={1}
                        value={settings.blurIntensity}
                        onChange={(e) => updateSettings({ blurIntensity: Number(e.target.value) })}
                        className="w-full accent-violet-500"
                      />
                      <div className="flex justify-between text-xs text-white/25 mt-1">
                        <span>Sharp</span>
                        <span>Blurry</span>
                      </div>
                    </Section>

                    <Section title={`Dimness (${Math.round(settings.widgetOpacity * 100)}%)`}>
                      <p className="text-xs text-white/35 mb-2">Controls how dark the overlay is over your background image.</p>
                      <input
                        type="range" min={0} max={1} step={0.05}
                        value={settings.widgetOpacity}
                        onChange={(e) => updateSettings({ widgetOpacity: Number(e.target.value) })}
                        className="w-full accent-violet-500"
                      />
                      <div className="flex justify-between text-xs text-white/25 mt-1">
                        <span>Transparent</span>
                        <span>Opaque</span>
                      </div>
                    </Section>
                  </>
                )}

                {/* ── Upload from PC ── */}
                <Section title="Upload from Your Computer">
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="group relative border-2 border-dashed border-white/15 hover:border-violet-500/60 rounded-2xl p-6 flex flex-col items-center gap-3 cursor-pointer transition-all hover:bg-white/3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-violet-500/15 flex items-center justify-center group-hover:bg-violet-500/25 transition-colors">
                      <FolderOpen size={18} className="text-violet-400" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold text-white/70 group-hover:text-white/90 transition-colors">
                        Click to browse files
                      </p>
                      <p className="text-xs text-white/35 mt-1">
                        JPG, PNG, WebP, GIF · Max 5MB recommended
                      </p>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>
                  {urlError && urlError.includes('too large') && (
                    <div className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 mt-2">
                      <AlertCircle size={14} className="text-red-400 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-red-300">{urlError}</p>
                    </div>
                  )}
                </Section>

                {/* ── Paste URL (any image or Pinterest direct link) ── */}
                <Section title="Paste Image URL (Pinterest, Unsplash, etc.)">
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Link size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                        <input
                          type="text"
                          value={urlInput}
                          onChange={(e) => { setUrlInput(e.target.value); setUrlError(''); }}
                          onKeyDown={(e) => e.key === 'Enter' && handleUrlApply()}
                          placeholder="https://i.pinimg.com/originals/… or any image URL"
                          className="input pl-9 text-sm"
                        />
                      </div>
                      <button
                        onClick={handleUrlApply}
                        disabled={!urlInput.trim() || urlLoading}
                        className="btn btn-primary px-4 flex-shrink-0"
                      >
                        {urlLoading ? (
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <Check size={14} />
                        )}
                        Apply
                      </button>
                    </div>

                    {urlError && !urlError.includes('too large') && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20"
                      >
                        <AlertCircle size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs text-amber-300 leading-relaxed">{urlError}</p>
                        </div>
                      </motion.div>
                    )}

                    {/* Pinterest how-to */}
                    <div className="p-3 rounded-xl bg-white/3 border border-white/8">
                      <p className="text-xs font-semibold text-white/50 mb-1.5 flex items-center gap-1.5">
                        <ExternalLink size={11} /> How to use Pinterest images
                      </p>
                      <ol className="text-xs text-white/35 space-y-1 list-decimal list-inside">
                        <li>Open Pinterest and find your image</li>
                        <li>Click the image to open it</li>
                        <li>Right-click the image → <strong className="text-white/50">"Open image in new tab"</strong></li>
                        <li>Copy the URL from the address bar</li>
                        <li>Paste it above — it should start with <code className="text-violet-400">i.pinimg.com</code></li>
                      </ol>
                    </div>
                  </div>
                </Section>

                {/* ── Wallpaper collections ── */}
                <Section title="Built-in Wallpaper Collections">
                  {/* Collection tabs */}
                  <div className="flex gap-1 mb-3 flex-wrap">
                    {WALLPAPER_COLLECTIONS.map((col) => (
                      <button
                        key={col.id}
                        onClick={() => setActiveCollection(col.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                          activeCollection === col.id
                            ? 'bg-violet-500/25 text-violet-300 ring-1 ring-violet-500/40'
                            : 'bg-white/5 text-white/45 hover:bg-white/10'
                        }`}
                      >
                        {col.label}
                      </button>
                    ))}
                  </div>

                  {/* Wallpaper grid */}
                  {WALLPAPER_COLLECTIONS.filter((c) => c.id === activeCollection).map((col) => (
                    <div key={col.id} className="grid grid-cols-2 gap-2">
                      {col.wallpapers.map((wp) => {
                        const isActive = currentBg === wp.url;
                        return (
                          <motion.button
                            key={wp.id}
                            onClick={() => applyWallpaper(wp.url)}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.97 }}
                            className={`relative h-24 rounded-2xl overflow-hidden border-2 transition-all ${
                              isActive ? 'border-violet-500 ring-2 ring-violet-500/30' : 'border-transparent hover:border-white/20'
                            }`}
                          >
                            <img
                              src={wp.thumb}
                              alt={wp.label}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-2">
                              <span className="text-xs font-medium text-white/80">{wp.label}</span>
                            </div>
                            {isActive && (
                              <div className="absolute top-2 right-2 w-5 h-5 bg-violet-500 rounded-full flex items-center justify-center">
                                <Check size={10} className="text-white" />
                              </div>
                            )}
                          </motion.button>
                        );
                      })}
                    </div>
                  ))}
                </Section>
              </>
            )}

            {/* ── APPEARANCE TAB ── */}
            {activeTab === 'appearance' && (
              <>
                <Section title="Color Mode">
                  <div className="flex gap-2">
                    {(['dark', 'light'] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => updateSettings({ colorMode: mode })}
                        className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize transition-all ${
                          settings.colorMode === mode ? 'bg-white/15 text-white/90 ring-1 ring-white/20' : 'bg-white/5 text-white/40 hover:bg-white/10'
                        }`}
                      >
                        {mode === 'dark' ? '🌙 Dark' : '☀️ Light'}
                      </button>
                    ))}
                  </div>
                </Section>

                <Section title="Font">
                  <div className="grid grid-cols-2 gap-2">
                    {([['inter', 'Inter'], ['outfit', 'Outfit']] as const).map(([id, label]) => (
                      <button
                        key={id}
                        onClick={() => updateSettings({ fontFamily: id })}
                        className={`py-2 rounded-xl text-sm font-medium transition-all ${
                          settings.fontFamily === id ? 'bg-white/15 text-white/90 ring-1 ring-white/20' : 'bg-white/5 text-white/40 hover:bg-white/10'
                        }`}
                        style={{ fontFamily: id === 'outfit' ? 'Outfit' : 'Inter' }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </Section>

                <Section title="Animations">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-sm text-white/70">Enable animations</span>
                    <div
                      onClick={() => updateSettings({ animationsEnabled: !settings.animationsEnabled })}
                      className={`w-10 h-5 rounded-full transition-all relative cursor-pointer ${settings.animationsEnabled ? 'bg-violet-500' : 'bg-white/15'}`}
                    >
                      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${settings.animationsEnabled ? 'left-5' : 'left-0.5'}`} />
                    </div>
                  </label>
                </Section>

                <Section title="Accent Color">
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={settings.accentColor}
                      onChange={(e) => updateSettings({ accentColor: e.target.value })}
                      className="w-10 h-10 rounded-lg overflow-hidden cursor-pointer border border-white/10 bg-transparent"
                    />
                    <span className="text-sm font-mono text-white/50">{settings.accentColor}</span>
                    <div className="flex gap-1.5 ml-2">
                      {['#6366f1', '#8b5cf6', '#ec4899', '#22c55e', '#3b82f6', '#f97316', '#ef4444'].map((c) => (
                        <button
                          key={c}
                          onClick={() => updateSettings({ accentColor: c })}
                          className={`w-5 h-5 rounded-full transition-transform hover:scale-110 ${settings.accentColor === c ? 'ring-2 ring-white/50 scale-110' : ''}`}
                          style={{ background: c }}
                        />
                      ))}
                    </div>
                  </div>
                </Section>
              </>
            )}

            {/* ── THEMES TAB ── */}
            {activeTab === 'themes' && (
              <Section title="Choose Theme">
                <div className="grid grid-cols-2 gap-3">
                  {THEMES.map((theme) => (
                    <button
                      key={theme.id}
                      onClick={() => updateSettings({ themeId: theme.id })}
                      className={`p-3 rounded-2xl transition-all text-left ${
                        settings.themeId === theme.id ? 'ring-2 ring-violet-500' : 'hover:bg-white/8'
                      }`}
                    >
                      <div
                        className="h-12 rounded-xl mb-2"
                        style={{ background: `linear-gradient(135deg, ${theme.colors.gradientFrom}, ${theme.colors.gradientTo})` }}
                      />
                      <p className="text-sm font-semibold text-white/85">{theme.name}</p>
                      <p className="text-xs text-white/40 mt-0.5">{theme.description}</p>
                    </button>
                  ))}
                </div>
              </Section>
            )}

            {/* ── WIDGETS TAB ── */}
            {activeTab === 'widgets' && (
              <>
                <Section title="Manage Widgets">
                  <p className="text-xs text-white/35 mb-2">Configure or add new widgets to your Dashboard grid.</p>
                  <button
                    onClick={() => {
                      onClose();
                      onAddWidget();
                    }}
                    className="btn btn-primary w-full flex items-center justify-center gap-1.5 text-xs py-2 cursor-pointer"
                  >
                    <Plus size={14} /> Add New Widget
                  </button>
                </Section>
                
                <Section title="Focus Mode">
                  <p className="text-xs text-white/35 mb-2">Dims all non-essential widgets to keep you focused on your core tasks.</p>
                  <label className="flex items-center justify-between cursor-pointer p-3 bg-white/3 border border-white/8 rounded-xl hover:bg-white/5 transition-colors">
                    <span className="text-sm font-medium text-white/70">Enable Focus Mode</span>
                    <input
                      type="checkbox"
                      checked={isFocusMode}
                      onChange={() => setFocusMode(!isFocusMode)}
                      className="checkbox-custom cursor-pointer"
                    />
                  </label>
                </Section>

                <Section title={`Widget Opacity (${Math.round(settings.widgetOpacity * 100)}%)`}>
                  <input type="range" min={0.2} max={1} step={0.05} value={settings.widgetOpacity}
                    onChange={(e) => updateSettings({ widgetOpacity: Number(e.target.value) })}
                    className="w-full accent-violet-500" />
                </Section>
                <Section title={`Widget Blur (${settings.widgetBlur}px)`}>
                  <input type="range" min={0} max={24} step={1} value={settings.widgetBlur}
                    onChange={(e) => updateSettings({ widgetBlur: Number(e.target.value) })}
                    className="w-full accent-violet-500" />
                </Section>
                <Section title={`Corner Radius (${settings.cornerRadius}px)`}>
                  <input type="range" min={4} max={32} step={2} value={settings.cornerRadius}
                    onChange={(e) => updateSettings({ cornerRadius: Number(e.target.value) })}
                    className="w-full accent-violet-500" />
                </Section>
                <Section title="Clock Format">
                  <div className="flex gap-2">
                    {(['12h', '24h'] as const).map((fmt) => (
                      <button key={fmt} onClick={() => updateSettings({ clock24h: fmt === '24h' })}
                        className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                          (fmt === '24h') === settings.clock24h ? 'bg-white/15 ring-1 ring-white/20 text-white/90' : 'bg-white/5 text-white/40 hover:bg-white/10'
                        }`}>{fmt}</button>
                    ))}
                  </div>
                </Section>
              </>
            )}

            {/* ── SHORTCUTS TAB ── */}
            {activeTab === 'shortcuts' && (
              <Section title="Keyboard Shortcuts">
                <div className="space-y-3">
                  {SHORTCUTS.map((s, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-white/5">
                      <span className="text-sm text-white/70">{s.action}</span>
                      <div className="flex gap-1">
                        {s.keys.filter(Boolean).map((k) => (
                          <kbd key={k} className="px-2 py-0.5 bg-white/8 border border-white/12 rounded text-xs font-mono text-white/60">{k}</kbd>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* ── BOOKMARKS TAB ── */}
            {activeTab === 'bookmarks' && (
              <Section title="Bookmarks Manager">
                <p className="text-xs text-white/35 mb-4">
                  Manage, import, or search through your bookmarks collections.
                </p>
                <button
                  onClick={() => {
                    onClose();
                    onOpenBookmarks();
                  }}
                  className="btn btn-primary w-full flex items-center justify-center gap-2 text-xs py-2 cursor-pointer"
                >
                  <Bookmark size={14} /> Open Full-screen Bookmarks
                </button>
              </Section>
            )}

            {/* ── DATA TAB ── */}
            {activeTab === 'data' && (
              <>
                <Section title="Export">
                  <button onClick={handleExport} className="btn btn-glass w-full">
                    <Download size={14} /> Export Settings as JSON
                  </button>
                </Section>
                <Section title="Import">
                  <label className="btn btn-glass w-full cursor-pointer">
                    <Upload size={14} /> Import Settings JSON
                    <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
                  </label>
                </Section>
                <Section title="Reset">
                  <button
                    onClick={() => { if (confirm('Reset all settings to defaults?')) resetSettings(); }}
                    className="btn w-full text-red-400 border border-red-400/30 hover:bg-red-400/10"
                  >
                    <RotateCcw size={14} /> Reset to Defaults
                  </button>
                </Section>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider">{title}</h3>
      {children}
    </div>
  );
}

import type { ThemeDefinition } from '../types';

export const THEMES: ThemeDefinition[] = [
  {
    id: 'aurora',
    name: 'Aurora',
    description: 'Deep purple to indigo with aurora-like gradients',
    preview: 'from-slate-900 via-purple-900 to-indigo-900',
    colors: {
      primary: '#6366f1',
      secondary: '#8b5cf6',
      accent: '#a78bfa',
      gradientFrom: '#0f0c29',
      gradientVia: '#302b63',
      gradientTo: '#24243e',
    },
  },
  {
    id: 'midnight',
    name: 'Midnight',
    description: 'Pure dark with cool blue accents',
    preview: 'from-gray-950 via-slate-900 to-gray-900',
    colors: {
      primary: '#3b82f6',
      secondary: '#60a5fa',
      accent: '#93c5fd',
      gradientFrom: '#020617',
      gradientVia: '#0f172a',
      gradientTo: '#1e293b',
    },
  },
  {
    id: 'sakura',
    name: 'Sakura',
    description: 'Soft pink and rose tones',
    preview: 'from-slate-900 via-rose-950 to-pink-900',
    colors: {
      primary: '#f43f5e',
      secondary: '#fb7185',
      accent: '#fda4af',
      gradientFrom: '#1a0011',
      gradientVia: '#2d0020',
      gradientTo: '#1f0014',
    },
  },
  {
    id: 'ocean',
    name: 'Ocean',
    description: 'Deep teal and cyan waves',
    preview: 'from-slate-900 via-cyan-950 to-teal-900',
    colors: {
      primary: '#06b6d4',
      secondary: '#22d3ee',
      accent: '#67e8f9',
      gradientFrom: '#001217',
      gradientVia: '#011d26',
      gradientTo: '#001820',
    },
  },
  {
    id: 'forest',
    name: 'Forest',
    description: 'Rich emerald and green tones',
    preview: 'from-gray-950 via-emerald-950 to-green-900',
    colors: {
      primary: '#10b981',
      secondary: '#34d399',
      accent: '#6ee7b7',
      gradientFrom: '#011208',
      gradientVia: '#022810',
      gradientTo: '#011a0a',
    },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    description: 'Warm amber and orange dusk',
    preview: 'from-gray-950 via-orange-950 to-amber-900',
    colors: {
      primary: '#f97316',
      secondary: '#fb923c',
      accent: '#fdba74',
      gradientFrom: '#1a0800',
      gradientVia: '#2d1200',
      gradientTo: '#1f0c00',
    },
  },
  {
    id: 'light-cloud',
    name: 'Cloud',
    description: 'Light mode with soft whites and grays',
    preview: 'from-gray-100 via-white to-blue-50',
    colors: {
      primary: '#6366f1',
      secondary: '#8b5cf6',
      accent: '#a78bfa',
      gradientFrom: '#f8fafc',
      gradientVia: '#ffffff',
      gradientTo: '#eff6ff',
    },
  },
];

export const getTheme = (id: string): ThemeDefinition =>
  THEMES.find((t) => t.id === id) ?? THEMES[0];

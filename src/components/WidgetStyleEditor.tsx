import { motion } from 'framer-motion';
import { X, Palette, Minus, Plus } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import type { Widget } from '../types';
import type { WidgetStyleConfig } from '../hooks/useWidgetTheme';

interface WidgetStyleEditorProps {
  widget: Widget;
  onClose: () => void;
}

const THEMES: { id: WidgetStyleConfig['theme']; label: string; preview: string }[] = [
  { id: 'glass', label: 'Glass', preview: 'linear-gradient(135deg, rgba(255,255,255,.26), rgba(255,255,255,.06))' },
  { id: 'frosted', label: 'Frosted', preview: 'linear-gradient(135deg, rgba(255,255,255,.42), rgba(255,255,255,.14))' },
  { id: 'minimal', label: 'Minimal', preview: 'repeating-linear-gradient(135deg, rgba(255,255,255,.12) 0 2px, transparent 2px 7px)' },
  { id: 'solid', label: 'Solid', preview: 'linear-gradient(135deg, #1e1e2e, #2a2a3d)' },
  { id: 'gradient', label: 'Gradient', preview: 'linear-gradient(135deg, #4338ca, #0f0c29)' },
  { id: 'aurora', label: 'Aurora', preview: 'linear-gradient(135deg, #6366f1, #8b5cf6 52%, #06b6d4)' },
  { id: 'dark', label: 'Dark', preview: 'linear-gradient(135deg, #050509, #181824)' },
  { id: 'neon', label: 'Neon', preview: 'radial-gradient(circle at 70% 30%, #22d3ee 0 8%, #020617 36%, #000 100%)' },
];

const SHADOWS: { id: WidgetStyleConfig['shadow']; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'sm', label: 'Soft' },
  { id: 'md', label: 'Regular' },
  { id: 'lg', label: 'Deep' },
  { id: 'xl', label: 'Elevated' },
];

export default function WidgetStyleEditor({ widget, onClose }: WidgetStyleEditorProps) {
  const { getActiveBoard, updateWidget, settings } = useAppStore();
  const board = getActiveBoard();
  const savedStyle = widget.settings?.style as Partial<WidgetStyleConfig> | undefined;

  const currentStyle: WidgetStyleConfig = {
    theme: savedStyle?.theme ?? 'glass',
    opacity: savedStyle?.opacity ?? settings.widgetOpacity,
    blur: savedStyle?.blur ?? settings.blurIntensity,
    borderRadius: savedStyle?.borderRadius ?? settings.cornerRadius,
    shadow: savedStyle?.shadow ?? 'md',
    accentColor: savedStyle?.accentColor ?? settings.accentColor,
    padding: savedStyle?.padding ?? 16,
    titleVisible: savedStyle?.titleVisible ?? true,
  };

  const handleUpdate = (updates: Partial<WidgetStyleConfig>) => {
    if (!board) return;
    updateWidget(board.id, widget.id, {
      settings: {
        ...widget.settings,
        style: {
          ...currentStyle,
          ...updates,
        },
      },
    });
  };

  const updatePosition = (updates: Partial<Widget['position']>) => {
    if (!board) return;
    updateWidget(board.id, widget.id, {
      position: { ...widget.position, ...updates },
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 450, damping: 30 }}
      className="absolute inset-0 z-40 glass-strong p-4 overflow-y-auto flex flex-col gap-4"
      style={{ borderRadius: `${currentStyle.borderRadius}px` }}
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <div className="flex items-center gap-2">
          <Palette size={14} className="text-violet-300" />
          <span className="text-xs font-bold text-white/90">Widget Style</span>
        </div>
        <button
          onClick={onClose}
          className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-white/55 hover:text-white transition-colors"
          aria-label="Close widget style"
        >
          <X size={13} />
        </button>
      </div>

      <div className="flex-1 space-y-4 pr-1">
        <div className="space-y-1.5">
          <span className="text-[10px] uppercase font-bold text-white/45">Style Preset</span>
          <div className="grid grid-cols-4 gap-1.5">
            {THEMES.map((theme) => (
              <button
                key={theme.id}
                onClick={() => handleUpdate({ theme: theme.id })}
                className={`p-1.5 rounded-lg flex flex-col items-stretch gap-1 transition-all ${
                  currentStyle.theme === theme.id
                    ? 'bg-violet-500/25 text-violet-200 ring-1 ring-violet-400/50'
                    : 'bg-white/5 text-white/55 hover:bg-white/10 hover:text-white/80'
                }`}
                aria-label={`${theme.label} widget style`}
              >
                <span
                  className="h-6 rounded-md border border-white/10"
                  style={{ background: theme.preview }}
                />
                <span className="text-[9px] font-semibold text-center">{theme.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Slider
            label={`Opacity (${Math.round(currentStyle.opacity * 100)}%)`}
            min={0.1}
            max={1}
            step={0.05}
            value={currentStyle.opacity}
            onChange={(opacity) => handleUpdate({ opacity })}
          />
          <Slider
            label={`Blur (${currentStyle.blur}px)`}
            min={0}
            max={40}
            step={2}
            value={currentStyle.blur}
            onChange={(blur) => handleUpdate({ blur })}
          />
          <Slider
            label={`Roundness (${currentStyle.borderRadius}px)`}
            min={4}
            max={32}
            step={2}
            value={currentStyle.borderRadius}
            onChange={(borderRadius) => handleUpdate({ borderRadius })}
          />
          <Slider
            label={`Padding (${currentStyle.padding}px)`}
            min={8}
            max={32}
            step={2}
            value={currentStyle.padding}
            onChange={(padding) => handleUpdate({ padding })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-white/45">Shadow</span>
            <select
              value={currentStyle.shadow}
              onChange={(e) => handleUpdate({ shadow: e.target.value as WidgetStyleConfig['shadow'] })}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white/80 focus:outline-none"
            >
              {SHADOWS.map((shadow) => (
                <option key={shadow.id} value={shadow.id} className="bg-slate-950">
                  {shadow.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-white/45">Accent</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={currentStyle.accentColor}
                onChange={(e) => handleUpdate({ accentColor: e.target.value })}
                className="w-8 h-8 rounded-lg overflow-hidden bg-transparent border-0 cursor-pointer"
              />
              <span className="text-[10px] font-mono text-white/50">{currentStyle.accentColor}</span>
            </div>
          </label>
        </div>

        <div className="space-y-1.5 border-t border-white/5 pt-3">
          <span className="text-[10px] uppercase font-bold text-white/45">Grid Size</span>
          <div className="grid grid-cols-2 gap-3">
            <Stepper
              label="Columns"
              value={widget.position.w}
              onMinus={() => updatePosition({ w: Math.max(2, widget.position.w - 1) })}
              onPlus={() => updatePosition({ w: Math.min(12, widget.position.w + 1) })}
            />
            <Stepper
              label="Rows"
              value={widget.position.h}
              onMinus={() => updatePosition({ h: Math.max(1, widget.position.h - 1) })}
              onPlus={() => updatePosition({ h: Math.min(6, widget.position.h + 1) })}
            />
          </div>
        </div>


      </div>
    </motion.div>
  );
}

interface SliderProps {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}

function Slider({ label, min, max, step, value, onChange }: SliderProps) {
  return (
    <label className="space-y-1">
      <span className="text-[10px] uppercase font-bold text-white/45">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-violet-400"
      />
    </label>
  );
}

interface StepperProps {
  label: string;
  value: number;
  onMinus: () => void;
  onPlus: () => void;
}

function Stepper({ label, value, onMinus, onPlus }: StepperProps) {
  return (
    <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl p-2">
      <span className="text-xs text-white/70">{label}</span>
      <div className="flex items-center gap-1.5">
        <button
          onClick={onMinus}
          className="w-6 h-6 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/70"
          aria-label={`Decrease ${label.toLowerCase()}`}
        >
          <Minus size={12} />
        </button>
        <span className="text-xs font-bold text-white/90 tabular-nums w-4 text-center">{value}</span>
        <button
          onClick={onPlus}
          className="w-6 h-6 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/70"
          aria-label={`Increase ${label.toLowerCase()}`}
        >
          <Plus size={12} />
        </button>
      </div>
    </div>
  );
}

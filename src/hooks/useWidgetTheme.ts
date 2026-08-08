import { useMemo } from 'react';
import type { CSSProperties } from 'react';
import type { Widget } from '../types';
import { useAppStore } from '../store/useAppStore';

export interface WidgetStyleConfig {
  theme: 'glass' | 'frosted' | 'minimal' | 'solid' | 'gradient' | 'aurora' | 'dark' | 'neon';
  opacity: number;
  blur: number;
  borderRadius: number;
  shadow: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  accentColor: string;
  padding: number; // in px
  titleVisible: boolean;
}

const DEFAULT_STYLE: WidgetStyleConfig = {
  theme: 'glass',
  opacity: 0.75,
  blur: 12,
  borderRadius: 16,
  shadow: 'md',
  accentColor: '#6366f1',
  padding: 16,
  titleVisible: true,
};

export function useWidgetTheme(widget: Widget) {
  const { settings } = useAppStore();

  const styleConfig = useMemo((): WidgetStyleConfig => {
    const custom = widget.settings?.style as Partial<WidgetStyleConfig> | undefined;
    return {
      theme: custom?.theme ?? 'glass',
      opacity: custom?.opacity ?? settings.widgetOpacity,
      blur: custom?.blur ?? settings.widgetBlur,
      borderRadius: custom?.borderRadius ?? settings.cornerRadius,
      shadow: custom?.shadow ?? 'md',
      accentColor: custom?.accentColor ?? settings.accentColor,
      padding: custom?.padding ?? 16,
      titleVisible: custom?.titleVisible ?? true,
    };
  }, [widget.settings?.style, settings]);

  const themeClassesAndStyles = useMemo(() => {
    const { theme, opacity, blur, borderRadius, shadow, accentColor, padding } = styleConfig;
    const isLight = settings.colorMode === 'light';

    let bg = '';
    let border = '';
    let backdropFilter = blur > 0 ? `blur(${blur}px)` : 'none';
    let boxShadow = '';
    let styleProps: CSSProperties = {
      borderRadius: `${borderRadius}px`,
      padding: `${padding}px`,
      '--accent': accentColor,
    } as any;

    // Shadow intensities
    const shadows = {
      none: 'none',
      sm: isLight ? '0 1px 2px 0 rgba(0, 0, 0, 0.05)' : '0 1px 2px 0 rgba(0, 0, 0, 0.2)',
      md: isLight ? '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' : '0 8px 32px rgba(0, 0, 0, 0.35)',
      lg: isLight ? '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)' : '0 20px 48px rgba(0, 0, 0, 0.5)',
      xl: isLight ? '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' : '0 25px 64px rgba(0, 0, 0, 0.7)',
    };
    boxShadow = shadows[shadow];

    // Theme preset configuration
    switch (theme) {
      case 'frosted':
        bg = isLight ? `rgba(255, 255, 255, ${opacity * 0.9})` : `rgba(255, 255, 255, ${opacity * 0.15})`;
        border = isLight ? '1px solid rgba(0, 0, 0, 0.08)' : '1px solid rgba(255, 255, 255, 0.2)';
        backdropFilter = `blur(${Math.max(blur, 20)}px)`;
        break;

      case 'minimal':
        bg = 'transparent';
        border = isLight ? '1px dashed rgba(0, 0, 0, 0.1)' : '1px dashed rgba(255, 255, 255, 0.08)';
        backdropFilter = 'none';
        boxShadow = 'none';
        break;

      case 'solid':
        bg = isLight ? '#ffffff' : '#1e1e2e';
        border = isLight ? '1px solid rgba(0, 0, 0, 0.06)' : '1px solid rgba(255, 255, 255, 0.05)';
        backdropFilter = 'none';
        break;

      case 'gradient':
        bg = isLight
          ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(243, 244, 246, 0.8) 100%)'
          : `linear-gradient(135deg, rgba(30, 30, 46, ${opacity}) 0%, rgba(15, 12, 41, ${opacity}) 100%)`;
        border = isLight ? '1px solid rgba(0, 0, 0, 0.08)' : '1px solid rgba(255, 255, 255, 0.08)';
        break;

      case 'aurora':
        bg = `linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(139, 92, 246, 0.12) 50%, rgba(6, 182, 212, 0.12) 100%)`;
        border = `1px solid ${accentColor}33`;
        backdropFilter = `blur(${Math.max(blur, 16)}px)`;
        boxShadow = `0 0 24px ${accentColor}15`;
        break;

      case 'dark':
        bg = 'rgba(10, 10, 15, 0.9)';
        border = '1px solid rgba(255, 255, 255, 0.05)';
        backdropFilter = 'blur(12px)';
        break;

      case 'neon':
        bg = 'rgba(0, 0, 0, 0.92)';
        border = `1px solid ${accentColor}`;
        backdropFilter = 'none';
        boxShadow = `0 0 16px ${accentColor}25, inset 0 0 12px ${accentColor}10`;
        break;

      case 'glass':
      default:
        bg = isLight ? `rgba(255, 255, 255, ${opacity})` : `rgba(255, 255, 255, ${opacity * 0.08})`;
        border = isLight ? '1px solid rgba(0, 0, 0, 0.06)' : '1px solid rgba(255, 255, 255, 0.12)';
        break;
    }

    const parentStyleProps: CSSProperties = {
      borderRadius: `${borderRadius}px`,
      border,
      boxShadow,
      padding: `${padding}px`,
      background: bg,
      backdropFilter,
      WebkitBackdropFilter: backdropFilter,
      '--accent': accentColor,
    } as any;

    return {
      styleProps: parentStyleProps,
      config: styleConfig,
    };
  }, [styleConfig, settings.colorMode]);

  return themeClassesAndStyles;
}

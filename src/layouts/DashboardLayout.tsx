import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import { getTheme } from '../utils/themes';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { settings } = useAppStore();
  const theme = getTheme(settings.themeId);

  const isLight = settings.colorMode === 'light';
  const orbColors = [
    theme.colors.gradientFrom,
    theme.colors.gradientTo,
    theme.colors.gradientVia ?? theme.colors.secondary,
  ];

  const isImageBg = settings.backgroundType === 'image' && !!settings.backgroundImage;

  // Compute overlay opacity from widgetOpacity (inverted — higher opacity = darker overlay)
  // Range: 0.2 (barely dimmed) → 1.0 (full opacity = use ~50% dark overlay)
  const overlayDarkness = isImageBg
    ? isLight
      ? `rgba(255,255,255,${0.1 + (1 - settings.widgetOpacity) * 0.4})`
      : `rgba(0,0,0,${0.15 + (1 - settings.widgetOpacity) * 0.55})`
    : 'transparent';

  return (
    <div
      className="relative w-full min-h-screen overflow-y-auto overflow-x-hidden"
      data-theme={isLight ? 'light' : 'dark'}
      style={{
        fontFamily:
          settings.fontFamily === 'outfit'
            ? "'Outfit', sans-serif"
            : "'Inter', sans-serif",
      }}
    >
      {/* ── Gradient Background ── */}
      {!isImageBg && (
        <div className="bg-animated">
          <div
            className="absolute inset-0"
            style={{
              background: isLight
                ? 'linear-gradient(135deg, #f0f4ff 0%, #ffffff 50%, #f5f0ff 100%)'
                : `linear-gradient(135deg, ${theme.colors.gradientFrom} 0%, ${
                    theme.colors.gradientVia ?? theme.colors.gradientTo
                  } 50%, ${theme.colors.gradientTo} 100%)`,
            }}
          />
          {settings.animationsEnabled && (
            <>
              <div
                className="bg-orb bg-orb-1"
                style={{ background: `radial-gradient(circle, ${orbColors[0]}88, transparent)` }}
              />
              <div
                className="bg-orb bg-orb-2"
                style={{ background: `radial-gradient(circle, ${orbColors[1]}88, transparent)` }}
              />
              <div
                className="bg-orb bg-orb-3"
                style={{ background: `radial-gradient(circle, ${orbColors[2]}88, transparent)` }}
              />
            </>
          )}
        </div>
      )}

      {/* ── Custom Image / URL Background ── */}
      {isImageBg && (
        <>
          {/* The background image layer */}
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url(${settings.backgroundImage})`,
              filter: settings.blurIntensity > 0
                ? `blur(${settings.blurIntensity}px) brightness(0.9)`
                : 'brightness(0.9)',
              // scale up slightly to hide blur edge artifacts
              transform: settings.blurIntensity > 0 ? 'scale(1.06)' : 'none',
            }}
          />
          {/* Dark/light dimming overlay for widget readability */}
          <div
            className="absolute inset-0 transition-colors duration-500"
            style={{ background: overlayDarkness }}
          />
        </>
      )}

      {/* ── Noise texture overlay (subtle) ── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          opacity: isImageBg ? 0.02 : 0.03,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat',
          backgroundSize: '200px',
        }}
      />

      {/* ── Content ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key="dashboard"
          className="relative z-10 w-full h-full flex flex-col"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35 }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

import { useMemo } from 'react';
import type { Transition, Variant } from 'framer-motion';

// Centralised spring settings for premium physics-based responsiveness
export const SPRINGS = {
  drag: {
    type: 'spring',
    stiffness: 460,
    damping: 32,
    mass: 0.7,
  } as Transition,
  layout: {
    type: 'spring',
    stiffness: 420,
    damping: 34,
    mass: 0.8,
  } as Transition,
  hover: {
    type: 'spring',
    stiffness: 500,
    damping: 25,
  } as Transition,
  pop: {
    type: 'spring',
    stiffness: 480,
    damping: 28,
  } as Transition,
};

export function useWidgetMotion() {
  const hoverVariant = useMemo(() => ({
    scale: 1.01,
    filter: 'brightness(1.02) contrast(1.01)',
    transition: SPRINGS.hover,
  }), []);

  const tapVariant = useMemo(() => ({
    scale: 0.98,
    transition: { type: 'spring', stiffness: 600, damping: 20 },
  }), []);

  const dragVariant = useMemo(() => ({
    scale: 1.04,
    rotate: 1.5,
    opacity: 0.97,
    zIndex: 99,
    boxShadow: '0 30px 60px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.15)',
    transition: SPRINGS.drag,
  }), []);

  return {
    hoverVariant,
    tapVariant,
    dragVariant,
    springs: SPRINGS,
  };
}

export function useDragAnimation() {
  return useMemo(() => ({
    initial: { scale: 0.9, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0.9, opacity: 0 },
    whileHover: { scale: 1.01 },
    whileTap: { scale: 0.98 },
    transition: SPRINGS.layout,
  }), []);
}

export function useLayoutAnimation() {
  return useMemo(() => ({
    layout: true,
    transition: SPRINGS.layout,
  }), []);
}

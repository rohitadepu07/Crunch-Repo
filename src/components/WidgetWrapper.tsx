import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, GripVertical, Maximize2 } from 'lucide-react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import type { Widget } from '../types';
import WidgetRenderer from './WidgetRenderer';
import { useWidgetTheme } from '../hooks/useWidgetTheme';
import { useWidgetMotion } from '../hooks/useWidgetMotion';
import { useAppStore } from '../store/useAppStore';

interface WidgetWrapperProps {
  widget: Widget;
  onRemove: () => void;
}

interface WidgetFrameProps {
  widget: Widget;
  isDragging?: boolean;
  showControls?: boolean;
  onRemove?: () => void;
}

export function WidgetFrame({
  widget,
  isDragging = false,
  showControls = true,
  onRemove,
}: WidgetFrameProps) {
  const { styleProps, config } = useWidgetTheme(widget);
  const { hoverVariant, tapVariant, springs } = useWidgetMotion();
  const { getActiveBoard, updateWidget } = useAppStore();
  const board = getActiveBoard();

  const handleResizeStep = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!board) return;

    const currentW = widget.position.w;
    let nextW = 3;
    let nextH = 2;

    if (currentW === 3) {
      nextW = 4;
      nextH = 3;
    } else if (currentW === 4) {
      nextW = 6;
      nextH = 4;
    } else if (currentW === 6) {
      nextW = 3;
      nextH = 2;
    }

    updateWidget(board.id, widget.id, {
      position: { ...widget.position, w: nextW, h: nextH },
    });
  };

  return (
    <motion.div
      style={styleProps}
      layout="position"
      transition={springs.layout}
      whileHover={!isDragging ? hoverVariant : undefined}
      whileTap={!isDragging ? tapVariant : undefined}
      className={`group relative h-full flex flex-col overflow-hidden widget-shell ${
        isDragging ? 'ring-2 ring-white/30' : ''
      }`}
    >
      {showControls && (
        <>
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150">
            <GripVertical size={13} className="text-white/45" />
          </div>

          <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-150">

            {onRemove && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove();
                }}
                className="w-7 h-7 rounded-lg bg-black/20 hover:bg-red-500/85 text-red-300/80 hover:text-white flex items-center justify-center transition-colors"
                data-tooltip="Remove"
                aria-label="Remove widget"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </>
      )}



      <div className="flex-1 h-full min-h-0 relative z-10">
        <WidgetRenderer type={widget.type} settings={widget.settings} widget={widget} />
      </div>

      {showControls && (
        <button
          onClick={handleResizeStep}
          className="absolute bottom-2 right-2 z-20 w-6 h-6 rounded-lg bg-black/20 hover:bg-white/15 text-white/45 hover:text-white/85 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150"
          data-tooltip="Resize"
          aria-label="Resize widget"
        >
          <Maximize2 size={10} />
        </button>
      )}


    </motion.div>
  );
}

export default function WidgetWrapper({ widget, onRemove }: WidgetWrapperProps) {
  const { isEditMode } = useAppStore();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({ id: widget.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    opacity: isDragging ? 0.18 : 1,
    zIndex: isDragging ? 99 : 'auto',
    touchAction: 'none',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="relative h-full sortable-widget"
      {...attributes}
    >
      {isEditMode && (
        <div
          className="absolute left-4 right-24 top-0 z-30 h-10 cursor-grab active:cursor-grabbing"
          {...listeners}
          aria-label={`Drag widget`}
        />
      )}
      <WidgetFrame
        widget={widget}
        isDragging={isDragging}
        showControls={isEditMode}
        onRemove={onRemove}
      />
    </div>
  );
}

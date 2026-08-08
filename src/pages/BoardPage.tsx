import React, { useCallback, useRef, useState } from 'react';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
} from '@dnd-kit/core';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import WidgetWrapper from '../components/WidgetWrapper';
import AddWidgetModal from '../components/AddWidgetModal';
import SmartSearchBar from '../components/SmartSearchBar';
import type { Widget, WidgetType } from '../types';
import { WIDGET_META } from '../components/WidgetRenderer';
import { X } from 'lucide-react';
import { SPRINGS } from '../hooks/useWidgetMotion';

interface BoardPageProps {
  showAddWidget: boolean;
  onCloseAddWidget: () => void;
}

const GRID_COLUMNS = 12;
const GRID_GAP = 12;
const ROW_HEIGHT = 120;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function getWidgetGridStyle(widget: Widget, boardWidth: number): React.CSSProperties {
  const width = Math.max(boardWidth, 1);
  const columnWidth = (width - GRID_GAP * (GRID_COLUMNS - 1)) / GRID_COLUMNS;
  const x = clamp(widget.position.x ?? 0, 0, GRID_COLUMNS - widget.position.w);
  const y = Math.max(0, widget.position.y ?? 0);
  const w = clamp(widget.position.w, 2, GRID_COLUMNS);
  const h = Math.max(1, widget.position.h);

  return {
    position: 'absolute',
    left: x * (columnWidth + GRID_GAP),
    top: y * (ROW_HEIGHT + GRID_GAP),
    width: w * columnWidth + (w - 1) * GRID_GAP,
    height: h * ROW_HEIGHT + (h - 1) * GRID_GAP,
  };
}

export default function BoardPage({ showAddWidget, onCloseAddWidget }: BoardPageProps) {
  const { getActiveBoard, addWidget, removeWidget, updateWidget, isFocusMode } = useAppStore();
  const [activeWidgetId, setActiveWidgetId] = useState<string | null>(null);
  const [boardWidth, setBoardWidth] = useState(0);
  const canvasRef = useRef<HTMLDivElement | null>(null);

  const board = getActiveBoard();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 4 },
    })
  );

  const setCanvasNode = useCallback((node: HTMLDivElement | null) => {
    canvasRef.current = node;
    if (!node) return;

    const updateWidth = () => setBoardWidth(node.clientWidth);
    updateWidth();

    const resizeObserver = new ResizeObserver(updateWidth);
    resizeObserver.observe(node);
    return () => resizeObserver.disconnect();
  }, []);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveWidgetId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, delta } = event;
    setActiveWidgetId(null);

    if (!board || !boardWidth) return;

    const widget = board.widgets.find((w) => w.id === active.id);
    if (!widget) return;

    const columnWidth = (boardWidth - GRID_GAP * (GRID_COLUMNS - 1)) / GRID_COLUMNS;
    const columnStep = columnWidth + GRID_GAP;
    const rowStep = ROW_HEIGHT + GRID_GAP;
    const nextX = clamp(
      widget.position.x + Math.round(delta.x / columnStep),
      0,
      GRID_COLUMNS - widget.position.w
    );
    const nextY = Math.max(0, widget.position.y + Math.round(delta.y / rowStep));

    updateWidget(board.id, widget.id, {
      position: { ...widget.position, x: nextX, y: nextY },
    });
  };

  const handleAddWidget = (type: WidgetType) => {
    if (!board) return;
    const meta = WIDGET_META[type];
    addWidget(board.id, {
      type,
      title: meta.label,
      position: { x: 0, y: 0, w: meta.defaultSize.w, h: meta.defaultSize.h },
      size: 'md',
    });
  };

  if (!board) return null;

  const hasSearchWidget = board.widgets.some((w) => w.type === 'search');
  const canvasRows = Math.max(
    6,
    ...board.widgets.map((widget) => (widget.position.y ?? 0) + Math.max(1, widget.position.h))
  );
  const canvasHeight = canvasRows * ROW_HEIGHT + Math.max(0, canvasRows - 1) * GRID_GAP;
  const renderedBoardWidth = boardWidth || canvasRef.current?.clientWidth || 1;

  return (
    <div className="flex flex-1 min-h-0 relative">
      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Standalone search if no search widget */}
        {!hasSearchWidget && (
          <div className="px-8 pt-4 pb-2">
            <SmartSearchBar />
          </div>
        )}

        {/* Widget grid */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          {board.widgets.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-full gap-4"
            >
              <div className="text-6xl opacity-30">🧩</div>
              <p className="text-white/30 text-base font-medium">Your board is empty</p>
              <p className="text-white/20 text-sm">Click "Widget" in the toolbar to add widgets</p>
            </motion.div>
          ) : (
            <DndContext
              sensors={sensors}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragCancel={() => setActiveWidgetId(null)}
            >
              <div
                ref={setCanvasNode}
                className="dashboard-free-grid relative"
                style={{
                  height: canvasHeight,
                  minHeight: '100%',
                }}
              >
                <AnimatePresence initial={false}>
                  {board.widgets.map((widget) => (
                    <motion.div
                      key={widget.id}
                      layout
                      className={`dashboard-widget-cell transition-all duration-500 ${
                        isFocusMode && !['clock', 'pomodoro', 'todo'].includes(widget.type)
                          ? 'opacity-15 blur-[1.5px] scale-[0.97] pointer-events-none'
                          : ''
                      }`}
                      style={getWidgetGridStyle(widget, renderedBoardWidth)}
                      transition={SPRINGS.layout}
                    >
                      <WidgetWrapper
                        widget={widget}
                        onRemove={() => removeWidget(board.id, widget.id)}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </DndContext>
          )}
        </div>
      </div>

      {/* Add widget modal */}
      <AddWidgetModal
        isOpen={showAddWidget}
        onClose={onCloseAddWidget}
        onAdd={handleAddWidget}
      />
    </div>
  );
}

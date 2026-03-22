'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { motion } from 'framer-motion';
import { useBoardStore } from '@/stores/boardStore';
import { useUIStore } from '@/stores/uiStore';
import Column from './Column';
import DependencyThreads from '@/components/connections/DependencyThreads';
import type { Card } from '@/types';

export default function Board() {
  const board = useBoardStore((s) => s.board);
  const moveCard = useBoardStore((s) => s.moveCard);
  const runEntropyCheck = useBoardStore((s) => s.runEntropyCheck);
  const zenMode = useUIStore((s) => s.zenMode);

  const [activeCard, setActiveCard] = useState<Card | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Run entropy check on mount and every hour
  useEffect(() => {
    runEntropyCheck();
    const interval = setInterval(runEntropyCheck, 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, [runEntropyCheck]);

  const findColumnForCard = useCallback(
    (cardId: string) => {
      if (!board) return null;
      // Check if it's a column ID
      const col = board.columns.find((c) => c.id === cardId);
      if (col) return col;
      // Check if it's a card ID
      return board.columns.find((c) => c.cardIds.includes(cardId)) ?? null;
    },
    [board]
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    if (board) {
      const card = board.cards[active.id as string];
      if (card) setActiveCard(card);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || !board) return;

    const activeCol = findColumnForCard(active.id as string);
    const overCol = findColumnForCard(over.id as string);

    if (!activeCol || !overCol || activeCol.id === overCol.id) return;

    // Moving to a different column
    const overCardIds = overCol.cardIds;
    const overIndex = overCardIds.indexOf(over.id as string);
    const newIndex = overIndex >= 0 ? overIndex : overCardIds.length;

    moveCard(active.id as string, overCol.id, newIndex);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCard(null);

    if (!over || !board) return;

    const activeCol = findColumnForCard(active.id as string);
    const overCol = findColumnForCard(over.id as string);

    if (!activeCol || !overCol) return;

    if (activeCol.id === overCol.id) {
      // Same column reorder
      const oldIndex = overCol.cardIds.indexOf(active.id as string);
      const newIndex = overCol.cardIds.indexOf(over.id as string);
      if (oldIndex !== newIndex && newIndex >= 0) {
        moveCard(active.id as string, overCol.id, newIndex);
      }
    }
  };

  if (!board) return null;

  const columns = [...board.columns].sort((a, b) => a.order - b.order);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div
        className="relative flex-1 overflow-x-auto overflow-y-hidden"
        data-board-surface
      >
        <DependencyThreads />

        <motion.div
          className={`flex gap-4 p-6 min-h-full ${zenMode ? 'px-10' : ''}`}
          layout
        >
          {columns.map((column) => (
            <Column key={column.id} column={column} />
          ))}
        </motion.div>
      </div>

      <DragOverlay dropAnimation={{
        duration: 300,
        easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)',
      }}>
        {activeCard ? (
          <div className="rounded-lg border border-[#c4a052]/30 bg-[#141416] p-3 shadow-2xl shadow-black/50 rotate-2 scale-105">
            <p className="text-sm text-[#e8e6e0]">{activeCard.content}</p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

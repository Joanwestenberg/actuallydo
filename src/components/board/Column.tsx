'use client';

import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { motion, AnimatePresence } from 'framer-motion';
import type { Column as ColumnType } from '@/types';
import { useBoardStore } from '@/stores/boardStore';
import { useUIStore } from '@/stores/uiStore';
import { ghostOpacity } from '@/lib/utils';
import KanbanCard from '@/components/card/Card';
import GhostCard from '@/components/card/GhostCard';

interface ColumnProps {
  column: ColumnType;
}

export default function Column({ column }: ColumnProps) {
  const board = useBoardStore((s) => s.board);
  const addCard = useBoardStore((s) => s.addCard);
  const zenMode = useUIStore((s) => s.zenMode);
  const [isAdding, setIsAdding] = useState(false);
  const [newCardText, setNewCardText] = useState('');

  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  const cards = column.cardIds
    .map((id) => board?.cards[id])
    .filter(Boolean) as NonNullable<typeof board>['cards'][string][];

  const completedCards = column.isDone
    ? cards.filter((c) => c.completedAt)
    : [];

  const ghostCards = completedCards
    .map((c) => ({
      id: `ghost-${c.id}`,
      originalCardId: c.id,
      content: c.content,
      completedAt: c.completedAt!,
      opacity: ghostOpacity(c.completedAt!, board?.settings.ghostFadeDays ?? 3),
    }))
    .filter((g) => g.opacity > 0);

  const isOverWip = column.wipLimit !== null && cards.length > column.wipLimit;
  const isAtWip = column.wipLimit !== null && cards.length >= column.wipLimit;

  const handleAddCard = () => {
    if (newCardText.trim()) {
      addCard(column.id, newCardText.trim());
      setNewCardText('');
      setIsAdding(false);
    }
  };

  // WIP pile-up: cards beyond limit get compressed
  const getOverflowStyle = (index: number) => {
    if (!column.wipLimit || index < column.wipLimit) return {};
    const overflow = index - column.wipLimit;
    return {
      transform: `scale(${Math.max(0.92, 1 - overflow * 0.02)}) rotate(${overflow * (overflow % 2 === 0 ? 0.5 : -0.5)}deg)`,
      marginTop: '-4px',
      opacity: Math.max(0.6, 1 - overflow * 0.1),
    };
  };

  return (
    <div
      className={`
        flex flex-col min-w-[300px] max-w-[300px] rounded-xl
        ${column.isEntropy ? 'bg-[#12110f] border border-[#2a2520]/50' : 'bg-[#0f0f10]'}
        ${isOver ? 'ring-1 ring-[#c4a052]/30' : ''}
        ${isOverWip ? 'ring-1 ring-red-500/20' : ''}
      `}
    >
      {/* Column header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1a1a1c]">
        <div className="flex items-center gap-2">
          {column.isEntropy && (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-[#6b6966]">
              <path d="M7 1v4M7 9v4M3.5 7H1M13 7h-2.5M4.5 4.5L3 3M11 11l-1.5-1.5M4.5 9.5L3 11M11 3l-1.5 1.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          )}
          <h2 className="text-sm font-medium text-[#e8e6e0]">{column.name}</h2>
        </div>

        <div className="flex items-center gap-2">
          {!zenMode && column.wipLimit !== null && (
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                isOverWip
                  ? 'bg-red-500/10 text-red-400'
                  : isAtWip
                  ? 'bg-[#c4a052]/10 text-[#c4a052]'
                  : 'bg-[#1a1a1c] text-[#4a4845]'
              }`}
            >
              {cards.length}/{column.wipLimit}
            </span>
          )}
          {!zenMode && (
            <span className="text-[10px] text-[#3a3835]">{cards.length}</span>
          )}
        </div>
      </div>

      {/* Card list */}
      <div ref={setNodeRef} className="flex-1 p-2 space-y-2 overflow-y-auto min-h-[100px] max-h-[calc(100vh-200px)]">
        <SortableContext items={column.cardIds} strategy={verticalListSortingStrategy}>
          <AnimatePresence mode="popLayout">
            {cards.map((card, index) => (
              <div key={card.id} style={getOverflowStyle(index)}>
                <KanbanCard card={card} />
              </div>
            ))}
          </AnimatePresence>
        </SortableContext>

        {/* Ghost cards in Done column */}
        {column.isDone && ghostCards.length > 0 && (
          <div className="mt-3 space-y-2">
            {ghostCards.map((ghost) => (
              <GhostCard key={ghost.id} ghost={ghost} />
            ))}
          </div>
        )}

        {/* Empty state */}
        {cards.length === 0 && !isAdding && (
          <div className="flex items-center justify-center h-20 text-[10px] text-[#2a2a2e]">
            {column.isEntropy ? 'Stale cards drift here' : 'Drop cards here'}
          </div>
        )}
      </div>

      {/* Add card */}
      <div className="p-2 border-t border-[#1a1a1c]">
        {isAdding ? (
          <div className="space-y-2">
            <textarea
              className="w-full bg-[#0a0a0b] border border-[#2a2a2e] rounded-lg px-3 py-2 text-sm text-[#e8e6e0] outline-none focus:border-[#c4a052]/50 resize-none h-16"
              value={newCardText}
              onChange={(e) => setNewCardText(e.target.value)}
              placeholder="What needs doing?"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleAddCard();
                }
                if (e.key === 'Escape') {
                  setIsAdding(false);
                  setNewCardText('');
                }
              }}
            />
            <div className="flex gap-1">
              <button
                onClick={handleAddCard}
                className="flex-1 px-2 py-1 text-xs bg-[#c4a052] text-[#0a0a0b] rounded-lg font-medium hover:bg-[#d4b062] transition-colors"
              >
                Add
              </button>
              <button
                onClick={() => { setIsAdding(false); setNewCardText(''); }}
                className="px-2 py-1 text-xs text-[#6b6966] hover:text-[#e8e6e0] transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full text-left px-3 py-1.5 text-xs text-[#3a3835] hover:text-[#6b6966] rounded-lg hover:bg-[#1a1a1c] transition-colors"
          >
            + Add card
          </button>
        )}
      </div>
    </div>
  );
}

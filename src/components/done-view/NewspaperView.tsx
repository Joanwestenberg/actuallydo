'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useBoardStore } from '@/stores/boardStore';
import { useUIStore } from '@/stores/uiStore';
import { relativeTime } from '@/lib/utils';

export default function NewspaperView() {
  const board = useBoardStore((s) => s.board);
  const viewMode = useUIStore((s) => s.viewMode);

  if (viewMode !== 'newspaper' || !board) return null;

  const doneColumns = board.columns.filter((c) => c.isDone);
  const completedCards = doneColumns
    .flatMap((col) =>
      col.cardIds
        .map((id) => board.cards[id])
        .filter(Boolean)
    )
    .sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0));

  if (completedCards.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-sm text-[#3a3835]">Nothing completed yet. Get to work.</p>
      </div>
    );
  }

  const [headline, ...articles] = completedCards;

  return (
    <AnimatePresence>
      <motion.div
        className="flex-1 overflow-y-auto p-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <div className="max-w-3xl mx-auto">
          {/* Newspaper header */}
          <div className="text-center border-b-2 border-[#2a2a2e] pb-4 mb-6">
            <h1 className="text-xs tracking-[0.3em] uppercase text-[#4a4845] mb-1">
              The Daily Done
            </h1>
            <div className="w-full h-px bg-[#2a2a2e] my-2" />
            <p className="text-[10px] text-[#3a3835]">
              {board.name} &mdash; {completedCards.length} item{completedCards.length !== 1 ? 's' : ''} completed
            </p>
          </div>

          {/* Headline story */}
          <div className="mb-8 pb-6 border-b border-[#1a1a1c]">
            <h2 className="text-2xl font-serif text-[#e8e6e0] leading-tight mb-2">
              {headline.content}
            </h2>
            {headline.description && (
              <p className="text-sm text-[#6b6966] leading-relaxed mt-2">
                {headline.description}
              </p>
            )}
            <p className="text-[10px] text-[#4a4845] mt-3 uppercase tracking-wider">
              Completed {headline.completedAt ? relativeTime(headline.completedAt) : ''}
            </p>
          </div>

          {/* Article grid */}
          <div className="columns-2 gap-6 space-y-4">
            {articles.map((card) => (
              <motion.div
                key={card.id}
                className="break-inside-avoid mb-4 pb-4 border-b border-[#1a1a1c]/50"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h3 className="text-sm font-medium text-[#e8e6e0] mb-1">
                  {card.content}
                </h3>
                {card.description && (
                  <p className="text-xs text-[#4a4845] line-clamp-3">
                    {card.description}
                  </p>
                )}
                <p className="text-[9px] text-[#3a3835] mt-1.5 uppercase tracking-wider">
                  {card.completedAt ? relativeTime(card.completedAt) : ''}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

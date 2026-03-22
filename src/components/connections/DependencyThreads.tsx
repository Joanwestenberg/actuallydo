'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useBoardStore } from '@/stores/boardStore';
import { useUIStore } from '@/stores/uiStore';

interface ThreadPath {
  id: string;
  fromId: string;
  toId: string;
  d: string;
}

export default function DependencyThreads() {
  const board = useBoardStore((s) => s.board);
  const hoveredCardId = useUIStore((s) => s.hoveredCardId);
  const zenMode = useUIStore((s) => s.zenMode);
  const showDependencies = board?.settings.showDependencies ?? true;
  const [paths, setPaths] = useState<ThreadPath[]>([]);

  const computePaths = useCallback(() => {
    if (!board) return;

    const newPaths: ThreadPath[] = [];

    for (const card of Object.values(board.cards)) {
      for (const depId of card.dependencies) {
        const fromEl = document.querySelector(`[data-card-id="${depId}"]`);
        const toEl = document.querySelector(`[data-card-id="${card.id}"]`);
        if (!fromEl || !toEl) continue;

        const fromRect = fromEl.getBoundingClientRect();
        const toRect = toEl.getBoundingClientRect();

        const scrollContainer = document.querySelector('[data-board-surface]');
        const scrollOffset = scrollContainer
          ? { x: scrollContainer.scrollLeft, y: scrollContainer.scrollTop }
          : { x: 0, y: 0 };

        const containerRect = scrollContainer?.getBoundingClientRect() ?? { left: 0, top: 0 };

        const x1 = fromRect.right - containerRect.left + scrollOffset.x;
        const y1 = fromRect.top + fromRect.height / 2 - containerRect.top + scrollOffset.y;
        const x2 = toRect.left - containerRect.left + scrollOffset.x;
        const y2 = toRect.top + toRect.height / 2 - containerRect.top + scrollOffset.y;

        const dx = Math.abs(x2 - x1) * 0.4;

        newPaths.push({
          id: `${depId}-${card.id}`,
          fromId: depId,
          toId: card.id,
          d: `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`,
        });
      }
    }

    setPaths(newPaths);
  }, [board]);

  useEffect(() => {
    computePaths();

    const observer = new MutationObserver(computePaths);
    const boardEl = document.querySelector('[data-board-surface]');
    if (boardEl) {
      observer.observe(boardEl, { childList: true, subtree: true, attributes: true });
      boardEl.addEventListener('scroll', computePaths);
    }

    window.addEventListener('resize', computePaths);

    return () => {
      observer.disconnect();
      boardEl?.removeEventListener('scroll', computePaths);
      window.removeEventListener('resize', computePaths);
    };
  }, [computePaths]);

  if (zenMode || !showDependencies || paths.length === 0) return null;

  return (
    <svg
      className="absolute inset-0 pointer-events-none z-10"
      style={{ width: '100%', height: '100%', overflow: 'visible' }}
    >
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {paths.map((path) => {
        const isHighlighted =
          hoveredCardId === path.fromId || hoveredCardId === path.toId;

        return (
          <motion.path
            key={path.id}
            d={path.d}
            fill="none"
            initial={false}
            animate={{
              stroke: isHighlighted
                ? 'rgba(196, 160, 82, 0.6)'
                : 'rgba(255, 255, 255, 0.06)',
              strokeWidth: isHighlighted ? 2 : 1,
              filter: isHighlighted ? 'url(#glow)' : 'none',
            }}
            transition={{ duration: 0.3 }}
            strokeDasharray={isHighlighted ? undefined : '4 4'}
          />
        );
      })}
    </svg>
  );
}

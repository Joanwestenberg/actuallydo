'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import type { Card as CardType } from '@/types';
import { useUIStore } from '@/stores/uiStore';
import { useBoardStore } from '@/stores/boardStore';
import { dustLevel } from '@/lib/utils';
import { LAYOUT_TRANSITION } from '@/lib/physics';
import CardDust from './CardDust';
import { relativeTime } from '@/lib/utils';

interface CardProps {
  card: CardType;
}

export default function KanbanCard({ card }: CardProps) {
  const zenMode = useUIStore((s) => s.zenMode);
  const setHoveredCard = useUIStore((s) => s.setHoveredCard);
  const setSelectedCard = useUIStore((s) => s.setSelectedCard);
  const openModal = useUIStore((s) => s.openModal);
  const board = useBoardStore((s) => s.board);

  const settings = board?.settings;
  const dust = settings
    ? dustLevel(card.lastTouchedAt, settings.dustStartDays, settings.dustMaxDays)
    : 0;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const hasDeps = card.dependencies.length > 0;

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      layout
      layoutId={card.id}
      transition={LAYOUT_TRANSITION}
      whileHover={{ scale: 1.02, y: -2 }}
      className={`
        relative group rounded-lg border p-3 cursor-grab active:cursor-grabbing
        ${isDragging ? 'opacity-50 z-50 shadow-2xl scale-105' : 'opacity-100'}
        ${card.color ? '' : 'border-[#2a2a2e] bg-[#141416]'}
      `}
      onMouseEnter={() => setHoveredCard(card.id)}
      onMouseLeave={() => setHoveredCard(null)}
      onClick={(e) => {
        if (e.detail === 2) {
          setSelectedCard(card.id);
          openModal('card-edit');
        }
      }}
      data-card-id={card.id}
    >
      {/* Color accent */}
      {card.color && (
        <div
          className="absolute top-0 left-0 w-1 h-full rounded-l-lg"
          style={{ backgroundColor: card.color }}
        />
      )}

      {/* Content */}
      <p className="text-sm text-[#e8e6e0] leading-relaxed pr-1">{card.content}</p>

      {/* Description preview */}
      {card.description && (
        <p className="text-xs text-[#6b6966] mt-1 line-clamp-2">{card.description}</p>
      )}

      {/* Tags */}
      {!zenMode && card.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {card.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#2a2a2e] text-[#6b6966]"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Metadata footer */}
      {!zenMode && (
        <div className="flex items-center gap-2 mt-2 text-[10px] text-[#4a4845]">
          <span>{relativeTime(card.updatedAt)}</span>
          {hasDeps && (
            <span className="flex items-center gap-0.5">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M2 5h6M6 3l2 2-2 2" stroke="currentColor" strokeWidth="1" />
              </svg>
              {card.dependencies.length}
            </span>
          )}
        </div>
      )}

      {/* Dust overlay */}
      <CardDust level={dust} />

      {/* Dependency indicator dot */}
      {hasDeps && (
        <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#c4a052]/40" />
      )}
    </motion.div>
  );
}

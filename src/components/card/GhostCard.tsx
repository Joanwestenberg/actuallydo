'use client';

import { motion } from 'framer-motion';
import type { GhostCard as GhostCardType } from '@/types';

interface GhostCardProps {
  ghost: GhostCardType;
}

export default function GhostCard({ ghost }: GhostCardProps) {
  if (ghost.opacity <= 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: ghost.opacity * 0.5 }}
      exit={{ opacity: 0 }}
      className="relative rounded-lg border border-dashed p-3 pointer-events-none select-none"
      style={{
        borderColor: `rgba(196, 160, 82, ${ghost.opacity * 0.3})`,
        background: `rgba(196, 160, 82, ${ghost.opacity * 0.03})`,
      }}
    >
      <p
        className="text-sm line-through"
        style={{ color: `rgba(232, 230, 224, ${ghost.opacity * 0.4})` }}
      >
        {ghost.content}
      </p>
    </motion.div>
  );
}

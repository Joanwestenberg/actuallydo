'use client';

import { motion } from 'framer-motion';

interface CardDustProps {
  level: number; // 0 to 1
}

export default function CardDust({ level }: CardDustProps) {
  if (level <= 0) return null;

  return (
    <motion.div
      className="absolute inset-0 pointer-events-none rounded-lg overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: level * 0.6 }}
      transition={{ duration: 1 }}
    >
      {/* Dust grain layer */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(circle at 20% 30%, rgba(180, 160, 120, 0.3) 0%, transparent 2%),
            radial-gradient(circle at 60% 70%, rgba(180, 160, 120, 0.25) 0%, transparent 1.5%),
            radial-gradient(circle at 80% 20%, rgba(160, 140, 100, 0.2) 0%, transparent 2%),
            radial-gradient(circle at 40% 80%, rgba(180, 160, 120, 0.3) 0%, transparent 1%),
            radial-gradient(circle at 10% 60%, rgba(170, 150, 110, 0.2) 0%, transparent 2.5%),
            radial-gradient(circle at 90% 50%, rgba(180, 160, 120, 0.25) 0%, transparent 1.5%),
            radial-gradient(circle at 50% 10%, rgba(160, 140, 100, 0.2) 0%, transparent 2%),
            radial-gradient(circle at 30% 50%, rgba(180, 160, 120, 0.15) 0%, transparent 3%)
          `,
        }}
      />
      {/* Slight desaturation overlay */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: `rgba(180, 160, 120, ${level * 0.08})`,
          backdropFilter: level > 0.5 ? 'blur(0.3px)' : undefined,
        }}
      />
    </motion.div>
  );
}

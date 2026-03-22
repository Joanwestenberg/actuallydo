'use client';

import { motion } from 'framer-motion';
import { useBoardStore } from '@/stores/boardStore';
import { PRESET_OPTIONS } from '@/lib/presets';
import type { PresetType } from '@/types';

const PRESET_ICONS: Record<string, string> = {
  writer: '\u270D\uFE0F',
  maker: '\uD83D\uDD28',
  agency: '\uD83D\uDCBC',
};

const PRESET_COLUMNS: Record<string, string[]> = {
  writer: ['Ideas', 'Drafting', 'Editing', 'Published'],
  maker: ['Backlog', 'In Progress', 'Review', 'Done'],
  agency: ['Inbox', 'Scoping', 'Active', 'Client Review', 'Delivered'],
};

export default function PresetPicker() {
  const createBoard = useBoardStore((s) => s.createBoard);

  const handleSelect = (preset: PresetType) => {
    createBoard('My Board', preset);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center p-8">
      <div className="max-w-3xl w-full">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h1 className="text-3xl font-light text-[#e8e6e0] mb-3 tracking-tight">
            actually<span className="text-[#c4a052]">do</span>
          </h1>
          <p className="text-sm text-[#4a4845] max-w-md mx-auto leading-relaxed">
            A Kanban board that feels like a physical surface.
            No account. No cloud. Your board, your file.
          </p>
        </motion.div>

        <motion.div
          className="grid grid-cols-3 gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {PRESET_OPTIONS.map((preset, i) => (
            <motion.button
              key={preset.type}
              onClick={() => handleSelect(preset.type)}
              className="text-left p-5 rounded-xl border border-[#1a1a1c] bg-[#0f0f10] hover:border-[#c4a052]/30 hover:bg-[#141416] transition-all group"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              whileHover={{ y: -4 }}
            >
              <span className="text-2xl mb-3 block">{PRESET_ICONS[preset.type]}</span>
              <h3 className="text-sm font-medium text-[#e8e6e0] mb-1 group-hover:text-[#c4a052] transition-colors">
                {preset.name}
              </h3>
              <p className="text-[10px] text-[#4a4845] leading-relaxed mb-3">
                {preset.description}
              </p>
              <div className="flex flex-wrap gap-1">
                {PRESET_COLUMNS[preset.type]?.map((col) => (
                  <span key={col} className="text-[9px] px-1.5 py-0.5 rounded bg-[#1a1a1c] text-[#3a3835]">
                    {col}
                  </span>
                ))}
              </div>
            </motion.button>
          ))}
        </motion.div>

        <motion.p
          className="text-center text-[10px] text-[#2a2a2e] mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          Your board is saved as a .kanban file. No account required.
        </motion.p>
      </div>
    </div>
  );
}

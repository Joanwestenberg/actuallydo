'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useBoardStore } from '@/stores/boardStore';
import { useUIStore } from '@/stores/uiStore';
import { PRESET_OPTIONS } from '@/lib/presets';

export default function Sidebar() {
  const board = useBoardStore((s) => s.board);
  const updateSettings = useBoardStore((s) => s.updateSettings);
  const createBoard = useBoardStore((s) => s.createBoard);
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const zenMode = useUIStore((s) => s.zenMode);
  const toggleZen = useUIStore((s) => s.toggleZen);

  if (!board) return null;

  return (
    <AnimatePresence>
      {sidebarOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-40 bg-black/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleSidebar}
          />

          {/* Panel */}
          <motion.aside
            className="fixed left-0 top-0 bottom-0 z-50 w-72 bg-[#0f0f10] border-r border-[#1a1a1c] p-6 overflow-y-auto"
            initial={{ x: -288 }}
            animate={{ x: 0 }}
            exit={{ x: -288 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-sm font-medium text-[#e8e6e0]">Settings</h2>
              <button
                onClick={toggleSidebar}
                className="text-[#6b6966] hover:text-[#e8e6e0] transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* Zen Mode */}
            <div className="mb-6">
              <button
                onClick={toggleZen}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border transition-colors ${
                  zenMode
                    ? 'border-[#c4a052]/30 bg-[#c4a052]/5 text-[#c4a052]'
                    : 'border-[#1a1a1c] text-[#6b6966] hover:text-[#e8e6e0]'
                }`}
              >
                <span className="text-sm">Zen Mode</span>
                <div
                  className={`w-8 h-4 rounded-full transition-colors relative ${
                    zenMode ? 'bg-[#c4a052]' : 'bg-[#2a2a2e]'
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                      zenMode ? 'translate-x-4' : 'translate-x-0.5'
                    }`}
                  />
                </div>
              </button>
              <p className="text-[10px] text-[#3a3835] mt-1 px-1">
                Hides all metrics, dates, and counts. Just the work.
              </p>
            </div>

            {/* Dependencies toggle */}
            <div className="mb-6">
              <button
                onClick={() => updateSettings({ showDependencies: !board.settings.showDependencies })}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-[#1a1a1c] text-[#6b6966] hover:text-[#e8e6e0] transition-colors"
              >
                <span className="text-sm">Dependency threads</span>
                <div
                  className={`w-8 h-4 rounded-full transition-colors relative ${
                    board.settings.showDependencies ? 'bg-[#c4a052]' : 'bg-[#2a2a2e]'
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                      board.settings.showDependencies ? 'translate-x-4' : 'translate-x-0.5'
                    }`}
                  />
                </div>
              </button>
            </div>

            {/* Timing settings */}
            <div className="mb-6 space-y-3">
              <h3 className="text-xs text-[#4a4845] font-medium">Timing</h3>

              <div className="flex items-center justify-between px-1">
                <span className="text-xs text-[#6b6966]">Entropy drift</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="1"
                    max="90"
                    value={board.settings.entropyDays}
                    onChange={(e) => updateSettings({ entropyDays: Number(e.target.value) })}
                    className="w-12 bg-[#0a0a0b] border border-[#2a2a2e] rounded px-2 py-1 text-xs text-[#e8e6e0] text-right outline-none"
                  />
                  <span className="text-[10px] text-[#4a4845]">days</span>
                </div>
              </div>

              <div className="flex items-center justify-between px-1">
                <span className="text-xs text-[#6b6966]">Ghost fade</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={board.settings.ghostFadeDays}
                    onChange={(e) => updateSettings({ ghostFadeDays: Number(e.target.value) })}
                    className="w-12 bg-[#0a0a0b] border border-[#2a2a2e] rounded px-2 py-1 text-xs text-[#e8e6e0] text-right outline-none"
                  />
                  <span className="text-[10px] text-[#4a4845]">days</span>
                </div>
              </div>
            </div>

            {/* Presets */}
            <div className="mb-6">
              <h3 className="text-xs text-[#4a4845] font-medium mb-3">Start fresh with a preset</h3>
              <div className="space-y-2">
                {PRESET_OPTIONS.map((preset) => (
                  <button
                    key={preset.type}
                    onClick={() => createBoard(board.name, preset.type)}
                    className="w-full text-left px-3 py-2 rounded-lg border border-[#1a1a1c] hover:border-[#2a2a2e] transition-colors"
                  >
                    <span className="text-xs text-[#e8e6e0]">{preset.name}</span>
                    <p className="text-[10px] text-[#4a4845] mt-0.5">{preset.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Keyboard shortcuts */}
            <div>
              <h3 className="text-xs text-[#4a4845] font-medium mb-3">Shortcuts</h3>
              <div className="space-y-1.5 text-[10px]">
                {[
                  ['Alt + Space', 'Brain dump'],
                  ['Ctrl + Shift + Z', 'Zen mode'],
                  ['Ctrl + S', 'Save board'],
                  ['N', 'New card (first column)'],
                ].map(([key, action]) => (
                  <div key={key} className="flex items-center justify-between px-1">
                    <span className="text-[#6b6966]">{action}</span>
                    <kbd className="px-1.5 py-0.5 rounded bg-[#1a1a1c] text-[#4a4845] font-mono">
                      {key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

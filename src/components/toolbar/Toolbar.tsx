'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useBoardStore } from '@/stores/boardStore';
import { useUIStore } from '@/stores/uiStore';
import { saveToFile, loadFromFile } from '@/lib/fileFormat';

export default function Toolbar() {
  const board = useBoardStore((s) => s.board);
  const loadBoard = useBoardStore((s) => s.loadBoard);
  const updateBoardName = useBoardStore((s) => s.updateBoardName);
  const zenMode = useUIStore((s) => s.zenMode);
  const toggleZen = useUIStore((s) => s.toggleZen);
  const viewMode = useUIStore((s) => s.viewMode);
  const setViewMode = useUIStore((s) => s.setViewMode);
  const openModal = useUIStore((s) => s.openModal);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);

  const [isEditing, setIsEditing] = useState(false);
  const [nameValue, setNameValue] = useState(board?.name ?? '');

  const handleSave = async () => {
    if (board) await saveToFile(board);
  };

  const handleLoad = async () => {
    const loaded = await loadFromFile();
    if (loaded) loadBoard(loaded);
  };

  const handleNameSubmit = () => {
    if (nameValue.trim()) {
      updateBoardName(nameValue.trim());
    }
    setIsEditing(false);
  };

  if (!board) return null;

  return (
    <motion.header
      className="flex items-center justify-between px-6 py-3 border-b border-[#1a1a1c] bg-[#0a0a0b]/80 backdrop-blur-sm z-50 shrink-0"
      layout
    >
      <div className="flex items-center gap-4">
        {/* Sidebar toggle */}
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg hover:bg-[#1a1a1c] transition-colors text-[#6b6966] hover:text-[#e8e6e0]"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        {/* Board name */}
        {isEditing ? (
          <input
            className="text-sm font-medium text-[#e8e6e0] bg-transparent border-b border-[#c4a052] outline-none px-1"
            value={nameValue}
            onChange={(e) => setNameValue(e.target.value)}
            onBlur={handleNameSubmit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleNameSubmit();
              if (e.key === 'Escape') setIsEditing(false);
            }}
            autoFocus
          />
        ) : (
          <button
            onClick={() => { setNameValue(board.name); setIsEditing(true); }}
            className="text-sm font-medium text-[#e8e6e0] hover:text-[#c4a052] transition-colors"
          >
            {board.name}
          </button>
        )}

        {!zenMode && (
          <span className="text-[10px] text-[#3a3835] font-mono">
            {board.preset}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1">
        {/* Brain dump */}
        <button
          onClick={() => openModal('braindump')}
          className="px-2.5 py-1.5 text-xs text-[#6b6966] hover:text-[#e8e6e0] hover:bg-[#1a1a1c] rounded-lg transition-colors"
          title="Brain dump (Alt+Space)"
        >
          Dump
        </button>

        {/* View toggle */}
        <button
          onClick={() => setViewMode(viewMode === 'board' ? 'newspaper' : 'board')}
          className={`px-2.5 py-1.5 text-xs rounded-lg transition-colors ${
            viewMode === 'newspaper'
              ? 'text-[#c4a052] bg-[#c4a052]/10'
              : 'text-[#6b6966] hover:text-[#e8e6e0] hover:bg-[#1a1a1c]'
          }`}
          title="Toggle newspaper view"
        >
          {viewMode === 'newspaper' ? 'Board' : 'Done'}
        </button>

        {/* Zen mode */}
        <button
          onClick={toggleZen}
          className={`px-2.5 py-1.5 text-xs rounded-lg transition-colors ${
            zenMode
              ? 'text-[#c4a052] bg-[#c4a052]/10'
              : 'text-[#6b6966] hover:text-[#e8e6e0] hover:bg-[#1a1a1c]'
          }`}
          title="Zen mode (Ctrl+Shift+Z)"
        >
          Zen
        </button>

        <div className="w-px h-4 bg-[#1a1a1c] mx-1" />

        {/* File ops */}
        <button
          onClick={handleLoad}
          className="px-2.5 py-1.5 text-xs text-[#6b6966] hover:text-[#e8e6e0] hover:bg-[#1a1a1c] rounded-lg transition-colors"
        >
          Open
        </button>
        <button
          onClick={handleSave}
          className="px-2.5 py-1.5 text-xs text-[#6b6966] hover:text-[#e8e6e0] hover:bg-[#1a1a1c] rounded-lg transition-colors"
        >
          Save
        </button>
      </div>
    </motion.header>
  );
}

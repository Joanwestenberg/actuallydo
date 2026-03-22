'use client';

import { useBoardStore } from '@/stores/boardStore';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useUIStore } from '@/stores/uiStore';
import PresetPicker from '@/components/toolbar/PresetPicker';
import Toolbar from '@/components/toolbar/Toolbar';
import Sidebar from '@/components/toolbar/Sidebar';
import Board from '@/components/board/Board';
import BrainDump from '@/components/braindump/BrainDump';
import NewspaperView from '@/components/done-view/NewspaperView';
import CardEditor from '@/components/card/CardEditor';
import { useEffect, useState } from 'react';

export default function Home() {
  const board = useBoardStore((s) => s.board);
  const viewMode = useUIStore((s) => s.viewMode);
  const [hydrated, setHydrated] = useState(false);

  useKeyboardShortcuts();

  // Wait for zustand to hydrate from localStorage
  useEffect(() => {
    setHydrated(true);
  }, []);

  if (!hydrated) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-sm text-[#2a2a2e]">Loading...</div>
      </div>
    );
  }

  // No board yet — show preset picker
  if (!board) {
    return <PresetPicker />;
  }

  return (
    <div className="h-full flex flex-col">
      <Toolbar />
      <div className="flex-1 flex overflow-hidden">
        {viewMode === 'newspaper' ? <NewspaperView /> : <Board />}
      </div>
      <Sidebar />
      <BrainDump />
      <CardEditor />
    </div>
  );
}

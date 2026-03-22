'use client';

import { useEffect } from 'react';
import { useUIStore } from '@/stores/uiStore';
import { useBoardStore } from '@/stores/boardStore';
import { saveToFile } from '@/lib/fileFormat';

export function useKeyboardShortcuts() {
  const openModal = useUIStore((s) => s.openModal);
  const toggleZen = useUIStore((s) => s.toggleZen);
  const activeModal = useUIStore((s) => s.activeModal);
  const board = useBoardStore((s) => s.board);
  const addCard = useBoardStore((s) => s.addCard);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Don't fire shortcuts when typing in inputs
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return;
      }

      // Alt+Space: Brain dump
      if (e.altKey && e.code === 'Space') {
        e.preventDefault();
        openModal('braindump');
        return;
      }

      // Ctrl+Shift+Z: Zen mode
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'Z') {
        e.preventDefault();
        toggleZen();
        return;
      }

      // Ctrl+S: Save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (board) saveToFile(board);
        return;
      }

      // N: New card in first column (when no modal open)
      if (e.key === 'n' && !activeModal && board) {
        const firstCol = board.columns.find((c) => !c.isDone && !c.isEntropy);
        if (firstCol) {
          addCard(firstCol.id, 'New card');
        }
        return;
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [openModal, toggleZen, activeModal, board, addCard]);
}

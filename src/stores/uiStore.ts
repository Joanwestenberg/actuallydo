'use client';

import { create } from 'zustand';
import type { UIState, ViewMode } from '@/types';

interface UIStore extends UIState {
  toggleZen: () => void;
  setViewMode: (mode: ViewMode) => void;
  openModal: (modal: UIState['activeModal']) => void;
  closeModal: () => void;
  setHoveredCard: (cardId: string | null) => void;
  setSelectedCard: (cardId: string | null) => void;
  toggleSidebar: () => void;
}

export const useUIStore = create<UIStore>()((set) => ({
  zenMode: false,
  viewMode: 'board',
  activeModal: null,
  hoveredCardId: null,
  selectedCardId: null,
  sidebarOpen: false,

  toggleZen: () => set((s) => ({ zenMode: !s.zenMode })),
  setViewMode: (mode) => set({ viewMode: mode }),
  openModal: (modal) => set({ activeModal: modal }),
  closeModal: () => set({ activeModal: null }),
  setHoveredCard: (cardId) => set({ hoveredCardId: cardId }),
  setSelectedCard: (cardId) => set({ selectedCardId: cardId }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
}));

export interface Card {
  id: string;
  content: string;
  description: string;
  columnId: string;
  order: number;
  createdAt: number;
  updatedAt: number;
  lastTouchedAt: number;
  completedAt: number | null;
  dependencies: string[];
  color: string | null;
  tags: string[];
}

export interface GhostCard {
  id: string;
  originalCardId: string;
  content: string;
  completedAt: number;
  opacity: number;
}

export interface Column {
  id: string;
  name: string;
  wipLimit: number | null;
  order: number;
  isEntropy: boolean;
  isDone: boolean;
  cardIds: string[];
}

export interface BoardSettings {
  zenMode: boolean;
  showDependencies: boolean;
  entropyDays: number;
  ghostFadeDays: number;
  dustStartDays: number;
  dustMaxDays: number;
  theme: 'dark' | 'light';
}

export interface Board {
  id: string;
  name: string;
  preset: PresetType;
  columns: Column[];
  cards: Record<string, Card>;
  settings: BoardSettings;
  createdAt: number;
  updatedAt: number;
}

export type PresetType = 'writer' | 'maker' | 'agency' | 'custom';

export type ViewMode = 'board' | 'newspaper';

export interface UIState {
  zenMode: boolean;
  viewMode: ViewMode;
  activeModal: 'braindump' | 'presets' | 'card-edit' | null;
  hoveredCardId: string | null;
  selectedCardId: string | null;
  sidebarOpen: boolean;
}

export interface KanbanFile {
  version: 1;
  exportedAt: number;
  board: Board;
}

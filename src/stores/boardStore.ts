'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Board, Card, Column, BoardSettings, PresetType } from '@/types';
import { generateId } from '@/lib/utils';
import { createColumnsFromPreset, getPresetSettings } from '@/lib/presets';

interface BoardState {
  board: Board | null;
  initialized: boolean;

  // Board lifecycle
  createBoard: (name: string, preset: PresetType) => void;
  loadBoard: (board: Board) => void;
  updateBoardName: (name: string) => void;

  // Card actions
  addCard: (columnId: string, content: string, description?: string) => Card;
  updateCard: (cardId: string, updates: Partial<Pick<Card, 'content' | 'description' | 'color' | 'tags' | 'dependencies'>>) => void;
  deleteCard: (cardId: string) => void;
  moveCard: (cardId: string, toColumnId: string, newIndex: number) => boolean;
  touchCard: (cardId: string) => void;

  // Column actions
  addColumn: (name: string) => void;
  updateColumn: (columnId: string, updates: Partial<Pick<Column, 'name' | 'wipLimit'>>) => void;
  deleteColumn: (columnId: string) => void;
  reorderColumns: (columnIds: string[]) => void;

  // Settings
  updateSettings: (updates: Partial<BoardSettings>) => void;

  // Entropy
  runEntropyCheck: () => void;

  // Bulk add from brain dump
  addCards: (cards: Card[]) => void;
}

function createNewBoard(name: string, preset: PresetType): Board {
  return {
    id: generateId(),
    name,
    preset,
    columns: createColumnsFromPreset(preset),
    cards: {},
    settings: getPresetSettings(preset),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

export const useBoardStore = create<BoardState>()(
  persist(
    (set, get) => ({
      board: null,
      initialized: false,

      createBoard: (name, preset) => {
        set({ board: createNewBoard(name, preset), initialized: true });
      },

      loadBoard: (board) => {
        set({ board, initialized: true });
      },

      updateBoardName: (name) => {
        set((state) => {
          if (!state.board) return state;
          return { board: { ...state.board, name, updatedAt: Date.now() } };
        });
      },

      addCard: (columnId, content, description = '') => {
        const card: Card = {
          id: generateId(),
          content,
          description,
          columnId,
          order: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          lastTouchedAt: Date.now(),
          completedAt: null,
          dependencies: [],
          color: null,
          tags: [],
        };

        set((state) => {
          if (!state.board) return state;
          const column = state.board.columns.find((c) => c.id === columnId);
          if (!column) return state;

          card.order = column.cardIds.length;
          const isDoneColumn = column.isDone;

          return {
            board: {
              ...state.board,
              cards: {
                ...state.board.cards,
                [card.id]: {
                  ...card,
                  completedAt: isDoneColumn ? Date.now() : null,
                },
              },
              columns: state.board.columns.map((c) =>
                c.id === columnId
                  ? { ...c, cardIds: [...c.cardIds, card.id] }
                  : c
              ),
              updatedAt: Date.now(),
            },
          };
        });

        return card;
      },

      updateCard: (cardId, updates) => {
        set((state) => {
          if (!state.board || !state.board.cards[cardId]) return state;
          return {
            board: {
              ...state.board,
              cards: {
                ...state.board.cards,
                [cardId]: {
                  ...state.board.cards[cardId],
                  ...updates,
                  updatedAt: Date.now(),
                  lastTouchedAt: Date.now(),
                },
              },
              updatedAt: Date.now(),
            },
          };
        });
      },

      deleteCard: (cardId) => {
        set((state) => {
          if (!state.board) return state;
          const { [cardId]: _, ...remainingCards } = state.board.cards;
          return {
            board: {
              ...state.board,
              cards: remainingCards,
              columns: state.board.columns.map((c) => ({
                ...c,
                cardIds: c.cardIds.filter((id) => id !== cardId),
              })),
              updatedAt: Date.now(),
            },
          };
        });
      },

      moveCard: (cardId, toColumnId, newIndex) => {
        const state = get();
        if (!state.board) return false;

        const toColumn = state.board.columns.find((c) => c.id === toColumnId);
        if (!toColumn) return false;

        // WIP limit check (soft — still allows, but returns false as warning)
        const isOverWip =
          toColumn.wipLimit !== null &&
          toColumn.cardIds.filter((id) => id !== cardId).length >= toColumn.wipLimit;

        const card = state.board.cards[cardId];
        if (!card) return false;

        const fromColumnId = card.columnId;

        set((state) => {
          if (!state.board) return state;

          const newColumns = state.board.columns.map((col) => {
            if (col.id === fromColumnId && col.id !== toColumnId) {
              return { ...col, cardIds: col.cardIds.filter((id) => id !== cardId) };
            }
            if (col.id === toColumnId) {
              const ids = col.cardIds.filter((id) => id !== cardId);
              ids.splice(newIndex, 0, cardId);
              return { ...col, cardIds: ids };
            }
            if (col.id === fromColumnId) {
              // Same column reorder
              const ids = col.cardIds.filter((id) => id !== cardId);
              ids.splice(newIndex, 0, cardId);
              return { ...col, cardIds: ids };
            }
            return col;
          });

          const isDone = toColumn.isDone;
          const wasInDone = state.board.columns.find((c) => c.id === fromColumnId)?.isDone;

          return {
            board: {
              ...state.board,
              cards: {
                ...state.board.cards,
                [cardId]: {
                  ...state.board.cards[cardId],
                  columnId: toColumnId,
                  updatedAt: Date.now(),
                  lastTouchedAt: Date.now(),
                  completedAt: isDone && !wasInDone ? Date.now() : isDone ? state.board.cards[cardId].completedAt : null,
                },
              },
              columns: newColumns,
              updatedAt: Date.now(),
            },
          };
        });

        return !isOverWip;
      },

      touchCard: (cardId) => {
        set((state) => {
          if (!state.board || !state.board.cards[cardId]) return state;
          return {
            board: {
              ...state.board,
              cards: {
                ...state.board.cards,
                [cardId]: {
                  ...state.board.cards[cardId],
                  lastTouchedAt: Date.now(),
                },
              },
            },
          };
        });
      },

      addColumn: (name) => {
        set((state) => {
          if (!state.board) return state;
          const newCol: Column = {
            id: generateId(),
            name,
            wipLimit: null,
            order: state.board.columns.length,
            isEntropy: false,
            isDone: false,
            cardIds: [],
          };
          return {
            board: {
              ...state.board,
              columns: [...state.board.columns, newCol],
              updatedAt: Date.now(),
            },
          };
        });
      },

      updateColumn: (columnId, updates) => {
        set((state) => {
          if (!state.board) return state;
          return {
            board: {
              ...state.board,
              columns: state.board.columns.map((c) =>
                c.id === columnId ? { ...c, ...updates } : c
              ),
              updatedAt: Date.now(),
            },
          };
        });
      },

      deleteColumn: (columnId) => {
        set((state) => {
          if (!state.board) return state;
          const col = state.board.columns.find((c) => c.id === columnId);
          if (!col) return state;
          const remainingCards = { ...state.board.cards };
          for (const id of col.cardIds) {
            delete remainingCards[id];
          }
          return {
            board: {
              ...state.board,
              cards: remainingCards,
              columns: state.board.columns.filter((c) => c.id !== columnId),
              updatedAt: Date.now(),
            },
          };
        });
      },

      reorderColumns: (columnIds) => {
        set((state) => {
          if (!state.board) return state;
          const colMap = new Map(state.board.columns.map((c) => [c.id, c]));
          const reordered = columnIds
            .map((id, i) => {
              const col = colMap.get(id);
              return col ? { ...col, order: i } : null;
            })
            .filter(Boolean) as Column[];
          return {
            board: { ...state.board, columns: reordered, updatedAt: Date.now() },
          };
        });
      },

      updateSettings: (updates) => {
        set((state) => {
          if (!state.board) return state;
          return {
            board: {
              ...state.board,
              settings: { ...state.board.settings, ...updates },
              updatedAt: Date.now(),
            },
          };
        });
      },

      runEntropyCheck: () => {
        set((state) => {
          if (!state.board) return state;
          const entropyCol = state.board.columns.find((c) => c.isEntropy);
          if (!entropyCol) return state;

          const staleCardIds: string[] = [];
          const now = Date.now();
          const thresholdMs = state.board.settings.entropyDays * 24 * 60 * 60 * 1000;

          for (const col of state.board.columns) {
            if (col.isDone || col.isEntropy) continue;
            for (const cardId of col.cardIds) {
              const card = state.board.cards[cardId];
              if (card && now - card.lastTouchedAt >= thresholdMs) {
                staleCardIds.push(cardId);
              }
            }
          }

          if (staleCardIds.length === 0) return state;

          const updatedCards = { ...state.board.cards };
          for (const id of staleCardIds) {
            updatedCards[id] = { ...updatedCards[id], columnId: entropyCol.id };
          }

          const updatedColumns = state.board.columns.map((col) => {
            if (col.isEntropy) {
              return { ...col, cardIds: [...col.cardIds, ...staleCardIds] };
            }
            return { ...col, cardIds: col.cardIds.filter((id) => !staleCardIds.includes(id)) };
          });

          return {
            board: { ...state.board, cards: updatedCards, columns: updatedColumns, updatedAt: now },
          };
        });
      },

      addCards: (cards) => {
        set((state) => {
          if (!state.board) return state;
          const newCards = { ...state.board.cards };
          const columnCardIds: Record<string, string[]> = {};

          for (const card of cards) {
            newCards[card.id] = card;
            if (!columnCardIds[card.columnId]) {
              const col = state.board.columns.find((c) => c.id === card.columnId);
              columnCardIds[card.columnId] = col ? [...col.cardIds] : [];
            }
            columnCardIds[card.columnId].push(card.id);
          }

          return {
            board: {
              ...state.board,
              cards: newCards,
              columns: state.board.columns.map((col) =>
                columnCardIds[col.id]
                  ? { ...col, cardIds: columnCardIds[col.id] }
                  : col
              ),
              updatedAt: Date.now(),
            },
          };
        });
      },
    }),
    {
      name: 'actuallydo-board',
      partialize: (state) => ({ board: state.board, initialized: state.initialized }),
    }
  )
);

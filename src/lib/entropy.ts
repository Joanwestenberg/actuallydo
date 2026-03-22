import type { Board, Card } from '@/types';
import { daysSince } from './utils';

export function findStaleCards(board: Board): string[] {
  const staleIds: string[] = [];

  for (const column of board.columns) {
    if (column.isDone || column.isEntropy) continue;

    for (const cardId of column.cardIds) {
      const card = board.cards[cardId];
      if (card && daysSince(card.lastTouchedAt) >= board.settings.entropyDays) {
        staleIds.push(cardId);
      }
    }
  }

  return staleIds;
}

export function getEntropyColumn(board: Board) {
  return board.columns.find((c) => c.isEntropy) || null;
}

export function moveCardsToEntropy(
  cards: Record<string, Card>,
  columns: Board['columns'],
  staleCardIds: string[]
): { cards: Record<string, Card>; columns: Board['columns'] } {
  const entropyCol = columns.find((c) => c.isEntropy);
  if (!entropyCol || staleCardIds.length === 0) return { cards, columns };

  const updatedCards = { ...cards };
  const updatedColumns = columns.map((col) => {
    if (col.isEntropy) {
      return {
        ...col,
        cardIds: [...col.cardIds, ...staleCardIds],
      };
    }
    return {
      ...col,
      cardIds: col.cardIds.filter((id) => !staleCardIds.includes(id)),
    };
  });

  for (const id of staleCardIds) {
    if (updatedCards[id]) {
      updatedCards[id] = {
        ...updatedCards[id],
        columnId: entropyCol.id,
      };
    }
  }

  return { cards: updatedCards, columns: updatedColumns };
}

import type { Card } from '@/types';
import { generateId } from './utils';

export interface ParsedCard {
  content: string;
  tags: string[];
  dependsOn: string | null; // content of card this depends on
}

export function parseBrainDump(text: string): ParsedCard[] {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const cards: ParsedCard[] = [];

  for (const line of lines) {
    // Handle dependency arrows: "Task A -> Task B"
    if (line.includes('->') || line.includes('\u2192')) {
      const sep = line.includes('->') ? '->' : '\u2192';
      const parts = line.split(sep).map((p) => p.trim()).filter(Boolean);
      for (let i = 0; i < parts.length; i++) {
        cards.push({
          content: cleanBullet(parts[i]),
          tags: [],
          dependsOn: i > 0 ? cleanBullet(parts[i - 1]) : null,
        });
      }
      continue;
    }

    const content = cleanBullet(line);
    const tags: string[] = [];

    // Extract hashtags
    const hashMatches = content.match(/#(\w+)/g);
    if (hashMatches) {
      tags.push(...hashMatches.map((t) => t.slice(1)));
    }

    cards.push({ content, tags, dependsOn: null });
  }

  return cards;
}

function cleanBullet(line: string): string {
  return line.replace(/^[-*]\s+/, '').replace(/^!\s*/, '').trim();
}

export function brainDumpToCards(text: string, columnId: string, existingCardCount: number): Card[] {
  const parsed = parseBrainDump(text);
  const contentToId: Record<string, string> = {};
  const now = Date.now();

  // First pass: assign IDs
  const cards: Card[] = parsed.map((p, i) => {
    const id = generateId();
    contentToId[p.content] = id;
    return {
      id,
      content: p.content,
      description: '',
      columnId,
      order: existingCardCount + i,
      createdAt: now,
      updatedAt: now,
      lastTouchedAt: now,
      completedAt: null,
      dependencies: [],
      color: null,
      tags: p.tags,
    };
  });

  // Second pass: resolve dependencies
  for (let i = 0; i < parsed.length; i++) {
    const dep = parsed[i].dependsOn;
    if (dep && contentToId[dep]) {
      cards[i].dependencies.push(contentToId[dep]);
    }
  }

  return cards;
}

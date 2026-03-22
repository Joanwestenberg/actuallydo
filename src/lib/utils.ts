import { nanoid } from 'nanoid';

export function generateId(): string {
  return nanoid(12);
}

export function daysSince(timestamp: number): number {
  return (Date.now() - timestamp) / (1000 * 60 * 60 * 24);
}

export function relativeTime(timestamp: number): string {
  const days = daysSince(timestamp);
  if (days < 1) return 'today';
  if (days < 2) return 'yesterday';
  if (days < 7) return `${Math.floor(days)}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function dustLevel(lastTouchedAt: number, startDays: number, maxDays: number): number {
  const days = daysSince(lastTouchedAt);
  if (days < startDays) return 0;
  return clamp((days - startDays) / (maxDays - startDays), 0, 1);
}

export function ghostOpacity(completedAt: number, fadeDays: number): number {
  const days = daysSince(completedAt);
  return clamp(1 - days / fadeDays, 0, 1);
}

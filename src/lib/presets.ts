import type { Column, BoardSettings, PresetType } from '@/types';
import { generateId } from './utils';

interface PresetConfig {
  name: string;
  description: string;
  columns: Omit<Column, 'id' | 'cardIds'>[];
  settings: Partial<BoardSettings>;
}

const presets: Record<PresetType, PresetConfig> = {
  writer: {
    name: 'Writer',
    description: 'For essays, articles, and creative work. Longer incubation, zen mode on by default.',
    columns: [
      { name: 'Ideas', wipLimit: null, order: 0, isEntropy: false, isDone: false },
      { name: 'Drafting', wipLimit: 2, order: 1, isEntropy: false, isDone: false },
      { name: 'Editing', wipLimit: 3, order: 2, isEntropy: false, isDone: false },
      { name: 'Published', wipLimit: null, order: 3, isEntropy: false, isDone: true },
    ],
    settings: {
      zenMode: true,
      entropyDays: 21,
    },
  },
  maker: {
    name: 'Maker',
    description: 'For solo founders, developers, and builders. Balanced WIP limits.',
    columns: [
      { name: 'Backlog', wipLimit: null, order: 0, isEntropy: false, isDone: false },
      { name: 'In Progress', wipLimit: 3, order: 1, isEntropy: false, isDone: false },
      { name: 'Review', wipLimit: 5, order: 2, isEntropy: false, isDone: false },
      { name: 'Done', wipLimit: null, order: 3, isEntropy: false, isDone: true },
    ],
    settings: {
      entropyDays: 14,
    },
  },
  agency: {
    name: 'Agency',
    description: 'For client work and team sprints. Fast entropy, tight WIP.',
    columns: [
      { name: 'Inbox', wipLimit: null, order: 0, isEntropy: false, isDone: false },
      { name: 'Scoping', wipLimit: 3, order: 1, isEntropy: false, isDone: false },
      { name: 'Active', wipLimit: 5, order: 2, isEntropy: false, isDone: false },
      { name: 'Client Review', wipLimit: 3, order: 3, isEntropy: false, isDone: false },
      { name: 'Delivered', wipLimit: null, order: 4, isEntropy: false, isDone: true },
    ],
    settings: {
      entropyDays: 7,
    },
  },
  custom: {
    name: 'Custom',
    description: 'Start from scratch.',
    columns: [
      { name: 'To Do', wipLimit: null, order: 0, isEntropy: false, isDone: false },
      { name: 'In Progress', wipLimit: 5, order: 1, isEntropy: false, isDone: false },
      { name: 'Done', wipLimit: null, order: 2, isEntropy: false, isDone: true },
    ],
    settings: {},
  },
};

export function getPresetConfig(preset: PresetType): PresetConfig {
  return presets[preset];
}

export function createColumnsFromPreset(preset: PresetType): Column[] {
  const config = presets[preset];
  const columns = config.columns.map((col) => ({
    ...col,
    id: generateId(),
    cardIds: [],
  }));
  // Add entropy column at the end
  columns.push({
    id: generateId(),
    name: 'Entropy',
    wipLimit: null,
    order: columns.length,
    isEntropy: true,
    isDone: false,
    cardIds: [],
  });
  return columns;
}

export function getPresetSettings(preset: PresetType): BoardSettings {
  const config = presets[preset];
  return {
    zenMode: false,
    showDependencies: true,
    entropyDays: 14,
    ghostFadeDays: 3,
    dustStartDays: 3,
    dustMaxDays: 14,
    theme: 'dark',
    ...config.settings,
  };
}

export const PRESET_OPTIONS: { type: PresetType; name: string; description: string }[] = [
  { type: 'writer', ...presets.writer },
  { type: 'maker', ...presets.maker },
  { type: 'agency', ...presets.agency },
];

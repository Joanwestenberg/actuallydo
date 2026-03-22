import type { Board, KanbanFile } from '@/types';

export function serializeBoard(board: Board): string {
  const file: KanbanFile = {
    version: 1,
    exportedAt: Date.now(),
    board,
  };
  return JSON.stringify(file, null, 2);
}

export function deserializeBoard(content: string): Board {
  const file = JSON.parse(content) as KanbanFile;
  if (file.version !== 1) {
    throw new Error(`Unsupported .kanban file version: ${file.version}`);
  }
  return file.board;
}

export async function saveToFile(board: Board): Promise<void> {
  const content = serializeBoard(board);
  const blob = new Blob([content], { type: 'application/json' });

  if ('showSaveFilePicker' in window) {
    try {
      const handle = await (window as unknown as { showSaveFilePicker: (opts: unknown) => Promise<FileSystemFileHandle> }).showSaveFilePicker({
        suggestedName: `${board.name}.kanban`,
        types: [
          {
            description: 'Kanban Board',
            accept: { 'application/json': ['.kanban'] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
    }
  }

  // Fallback: download
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${board.name}.kanban`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function loadFromFile(): Promise<Board | null> {
  if ('showOpenFilePicker' in window) {
    try {
      const [handle] = await (window as unknown as { showOpenFilePicker: (opts: unknown) => Promise<FileSystemFileHandle[]> }).showOpenFilePicker({
        types: [
          {
            description: 'Kanban Board',
            accept: { 'application/json': ['.kanban'] },
          },
        ],
      });
      const file = await handle.getFile();
      const content = await file.text();
      return deserializeBoard(content);
    } catch (e) {
      if ((e as Error).name === 'AbortError') return null;
      throw e;
    }
  }

  // Fallback: file input
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.kanban';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) { resolve(null); return; }
      const content = await file.text();
      resolve(deserializeBoard(content));
    };
    input.click();
  });
}

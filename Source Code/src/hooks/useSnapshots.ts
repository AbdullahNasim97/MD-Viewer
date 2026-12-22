import { useState } from 'react';
import { DocumentTab } from '../types';

export interface Snapshot {
  id: string;
  timestamp: number;
  name: string;
  content: string;
}

const isSnapshot = (value: unknown): value is Snapshot => {
  const s = value as Snapshot | null;
  return typeof s?.id === 'string' && typeof s.content === 'string' && typeof s.timestamp === 'number';
};

function load(key: string): Snapshot[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(saved) ? saved.filter(isSnapshot) : [];
  } catch {
    return [];
  }
}

/** Versions of one document that the user saved, newest first */
export function useSnapshots({ id, path, content }: DocumentTab, onError: (message: string) => void) {
  const key = `luminamd_snapshots_${path || id}`;
  const [snapshots, setSnapshots] = useState(() => load(key));

  const store = (next: Snapshot[]) => {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setSnapshots(next);
    } catch {
      onError('There is no room left for more versions. Delete some old ones first.');
    }
  };

  return {
    snapshots,
    saveSnapshot: (name: string) => {
      const timestamp = Date.now();
      store([{ id: `snap-${timestamp}`, timestamp, name: name.trim() || `Version ${snapshots.length + 1}`, content }, ...snapshots]);
    },
    deleteSnapshot: (snapshotId: string) => store(snapshots.filter((s) => s.id !== snapshotId)),
  };
}

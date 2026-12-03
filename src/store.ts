import { useSyncExternalStore } from 'react';

/** State kasar untuk UI. `depth` kontinu sengaja tidak ada di sini (lihat CLAUDE.md 7a). */
export interface UiState {
  layer: number;
  isLoading: boolean;
  /** 0..1, progres pemuatan adegan 1. */
  progress: number;
  hasInteracted: boolean;
  /** Frame belum siap, memakai frame terdekat. */
  isBuffering: boolean;
  error: string | null;
}

let state: UiState = { layer: 0, isLoading: true, progress: 0, hasInteracted: false, isBuffering: false, error: null };
const listeners = new Set<() => void>();

export const store = {
  get: () => state,
  set(patch: Partial<UiState>) {
    const next = { ...state, ...patch };
    if ((Object.keys(next) as (keyof UiState)[]).every(k => next[k] === state[k])) return;
    state = next;
    listeners.forEach(l => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => void listeners.delete(l);
  },
};

export function useStore<T>(selector: (s: UiState) => T): T {
  return useSyncExternalStore(store.subscribe, () => selector(state));
}

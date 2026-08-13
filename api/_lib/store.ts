import { SEED_EXCUSES } from "./seed";
import type { Sessions } from "./presence";

export type Store = {
  sessions: Sessions;
  excuses: string[];
};

const MAX_EXCUSES = 40;

type GlobalWithStore = typeof globalThis & { __stillHere?: Store };

export function createStore(): Store {
  return {
    sessions: new Map(),
    excuses: [...SEED_EXCUSES],
  };
}

export function getStore(): Store {
  const g = globalThis as GlobalWithStore;
  if (!g.__stillHere) g.__stillHere = createStore();
  return g.__stillHere;
}

export function resetStore(): Store {
  const g = globalThis as GlobalWithStore;
  g.__stillHere = createStore();
  return g.__stillHere;
}

export function addExcuse(store: Store, text: string): string[] {
  store.excuses = [text, ...store.excuses].slice(0, MAX_EXCUSES);
  return store.excuses;
}

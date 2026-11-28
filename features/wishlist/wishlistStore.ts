import { useSyncExternalStore } from 'react';

/** Saved items (the hearts). Kept in localStorage on this device; there is no account wishlist on the backend yet. */
const KEY = 'sr.wishlist.v1';
const EMPTY: readonly string[] = [];
const MAX = 100;

let ids: readonly string[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const clean = (raw: string | null): readonly string[] => {
  if (!raw) return EMPTY;
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return EMPTY;
    const out = data.filter((x): x is string => typeof x === 'string' && /^[a-f0-9]{24}$/i.test(x)).slice(0, MAX);
    return out.length ? out : EMPTY;
  } catch {
    return EMPTY;
  }
};

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    ids = clean(localStorage.getItem(KEY));
  } catch {
    ids = EMPTY;
  }
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    ids = clean(e.newValue);
    emit();
  });
}

function commit(next: readonly string[]) {
  ids = next.length ? next : EMPTY;
  try {
    if (ids.length) localStorage.setItem(KEY, JSON.stringify(ids));
    else localStorage.removeItem(KEY);
  } catch {
    /* in-memory list still works */
  }
  emit();
}

const subscribe = (l: () => void) => {
  load();
  listeners.add(l);
  return () => void listeners.delete(l);
};
const getIds = () => {
  load();
  return ids;
};

/** Returns the new saved state of the item. */
export function toggleWish(id: string): boolean {
  const cur = getIds();
  const has = cur.includes(id);
  commit(has ? cur.filter((x) => x !== id) : [...cur, id].slice(-MAX));
  return !has;
}

export const useWishlist = (): readonly string[] => useSyncExternalStore(subscribe, getIds, () => EMPTY);

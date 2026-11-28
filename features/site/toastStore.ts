import { useSyncExternalStore } from 'react';

/** One short message at a time, shown for a couple of seconds. showToast() can be called from anywhere. */
type ToastState = { text: string; isVisible: boolean };
const HIDDEN: ToastState = { text: '', isVisible: false };
const SHOW_MS = 2400;

let state: ToastState = HIDDEN;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function showToast(text: string) {
  state = { text, isVisible: true };
  emit();
  clearTimeout(timer);
  timer = setTimeout(() => {
    state = { text: state.text, isVisible: false }; // keep the words so the fade-out does not blank first
    emit();
  }, SHOW_MS);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export const useToast = (): ToastState => useSyncExternalStore(subscribe, () => state, () => HIDDEN);

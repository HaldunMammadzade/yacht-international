import { useSyncExternalStore } from "react";

/** Shared state between the hero sequence loader and the opening curtain. */
interface IntroState {
  progress: number;
  ready: boolean;
  done: boolean;
}

const SERVER_STATE: IntroState = { progress: 0, ready: false, done: false };
let state: IntroState = SERVER_STATE;
const listeners = new Set<() => void>();

function update(next: Partial<IntroState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

export const introStore = {
  get: () => state,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  setProgress(progress: number) {
    if (state.ready) return;
    const p = Math.min(1, Math.max(0, progress));
    if (p - state.progress >= 0.01 || (p === 1 && state.progress < 1)) update({ progress: p });
  },
  setReady() {
    if (!state.ready) update({ ready: true, progress: 1 });
  },
  setDone() {
    if (!state.done) update({ ready: true, progress: 1, done: true });
  },
};

export function useIntro() {
  return useSyncExternalStore(introStore.subscribe, introStore.get, () => SERVER_STATE);
}

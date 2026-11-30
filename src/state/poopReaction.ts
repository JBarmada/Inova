import { useSyncExternalStore } from "react";

export const POOP_REACTION_MS = 3_600;
export type PoopReaction = { id: number; questId?: string };
let current: PoopReaction | null = null;
let nextId = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export function poopReactionSnapshot() { return current; }
export function triggerPoopReaction(questId?: string) {
  clearTimeout(timer);
  current = { id: ++nextId, questId };
  notify();
  timer = setTimeout(() => { current = null; notify(); }, POOP_REACTION_MS);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function usePoopReaction() {
  return useSyncExternalStore(subscribe, poopReactionSnapshot, () => null);
}

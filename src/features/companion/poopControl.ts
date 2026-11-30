import { playCue } from "../../services/audio";
import type { AppState } from "../../shared/schema";
import { triggerPoopReaction, usePoopReaction, type PoopReaction } from "../../state/poopReaction";

export function useVisiblePoopReaction(state: AppState) {
  const reaction = usePoopReaction();
  return reaction && (reaction.questId || state.settings.devMode) ? reaction : null;
}

export function previewPoop(state: AppState, active: PoopReaction | null, stopWalk: (() => void) | undefined, clearClip: () => void) {
  if (!state.pet.adopted || !state.settings.devMode || active) return;
  stopWalk?.();
  clearClip();
  triggerPoopReaction();
  playCue("poop", state.settings.muted);
}

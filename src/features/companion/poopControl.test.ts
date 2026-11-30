import { afterEach, expect, it, vi } from "vitest";
import { initialState } from "../../state/defaults";
import { poopReactionSnapshot, POOP_REACTION_MS } from "../../state/poopReaction";
import { previewPoop } from "./poopControl";

const cue = vi.hoisted(() => vi.fn());
vi.mock("../../services/audio", () => ({ playCue: cue }));
afterEach(() => { vi.runOnlyPendingTimers(); vi.useRealTimers(); vi.clearAllMocks(); });

it("blocks direct poop triggers outside dev mode or before adoption", () => {
  vi.useFakeTimers();
  const state = initialState();
  const stop = vi.fn(), clear = vi.fn();
  state.settings.devMode = true;
  previewPoop(state, null, stop, clear);
  state.pet.adopted = true;
  state.settings.devMode = false;
  previewPoop(state, null, stop, clear);
  expect(poopReactionSnapshot()).toBeNull();
  expect(stop).not.toHaveBeenCalled();
  expect(clear).not.toHaveBeenCalled();
  expect(cue).not.toHaveBeenCalled();
});

it("previews a transient poop with no quest ID and preserves the mute setting", () => {
  vi.useFakeTimers();
  const state = initialState();
  state.pet.adopted = true;
  state.settings.devMode = true;
  state.settings.muted = true;
  const stop = vi.fn(), clear = vi.fn();
  previewPoop(state, null, stop, clear);
  const event = poopReactionSnapshot();
  expect(event).not.toBeNull();
  expect(event?.questId).toBeUndefined();
  expect(stop).toHaveBeenCalledOnce();
  expect(clear).toHaveBeenCalledOnce();
  expect(cue).toHaveBeenCalledWith("poop", true);
  previewPoop(state, event, stop, clear);
  expect(poopReactionSnapshot()).toBe(event);
  vi.advanceTimersByTime(POOP_REACTION_MS);
  expect(poopReactionSnapshot()).toBeNull();
});

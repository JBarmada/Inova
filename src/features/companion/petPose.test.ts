import { afterEach, expect, it, vi } from "vitest";
import { createPosePlayback, IDLE_SIT_DELAY, LOAF_SLEEP_DELAY, type DogPose } from "./posePlayback";

afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); });

function setup(mood: "idle" | "tired" = "idle") {
  vi.useFakeTimers();
  const shown: DogPose[] = [];
  const playback = createPosePlayback((pose) => shown.push(pose), false, mood);
  return { shown, playback };
}

it("lies down from standing when petted, holds still, then stands back up", () => {
  const { shown, playback } = setup();
  playback.pet();
  vi.advanceTimersByTime(10_000);
  expect(shown.at(-1)).toBe("loaf");
  expect(shown).toContain("sitting");
  vi.advanceTimersByTime(IDLE_SIT_DELAY * 3);
  expect(shown.at(-1)).toBe("loaf");
  const before = shown.length;
  playback.unpet();
  vi.advanceTimersByTime(IDLE_SIT_DELAY - 1); // stood back up; the usual idle sit comes later
  expect(shown.slice(before)).toContain("sitting");
  expect(shown.at(-1)).toBe("standing");
  playback.dispose();
});

it("returns a petted sitting dog to sitting and ignores repeats", () => {
  const { shown, playback } = setup();
  playback.sit();
  vi.advanceTimersByTime(5_000);
  playback.pet();
  playback.pet();
  vi.advanceTimersByTime(5_000);
  expect(shown.at(-1)).toBe("loaf");
  playback.unpet();
  playback.unpet();
  vi.advanceTimersByTime(5_000);
  expect(shown.at(-1)).toBe("sitting");
  playback.dispose();
});

it("does not fall asleep while petted, even when tired", () => {
  const { shown, playback } = setup("tired");
  playback.pet();
  vi.advanceTimersByTime(10_000 + LOAF_SLEEP_DELAY * 2);
  expect(shown).not.toContain("sleeping");
  playback.dispose();
});

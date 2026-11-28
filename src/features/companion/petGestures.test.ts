import { describe, expect, it } from "vitest";
import { createPetGestures, DRAG_THRESHOLD, PET_IDLE_END, STROKE_WINDOW } from "./petGestures";

function stroke(gestures: ReturnType<typeof createPetGestures>, start = 0, step = 40) {
  const xs = [50, 60, 70, 60, 50, 60, 70];
  return xs.map((x, index) => gestures.move(x, 80, start + index * step, 0));
}

describe("stroke to pet", () => {
  it("starts petting after a back-and-forth stroke, once", () => {
    const gestures = createPetGestures();
    const events = stroke(gestures);
    expect(events.filter((event) => event === "pet-start")).toHaveLength(1);
    expect(stroke(gestures, 400)).not.toContain("pet-start");
  });

  it("ignores a straight pass over the dog and tiny jitters", () => {
    const gestures = createPetGestures();
    expect([10, 30, 50, 70, 90].map((x, i) => gestures.move(x, 80, i * 30, 0))).not.toContain("pet-start");
    const jitter = createPetGestures();
    expect([50, 52, 50, 52, 50, 52].map((x, i) => jitter.move(x, 80, i * 30, 0))).not.toContain("pet-start");
  });

  it("needs both reversals inside the stroke window", () => {
    const gestures = createPetGestures();
    expect(stroke(gestures, 0, STROKE_WINDOW / 2 + 1)).not.toContain("pet-start");
  });

  it("ends after resting still, or when the pointer leaves", () => {
    const gestures = createPetGestures();
    stroke(gestures);
    expect(gestures.idle(240 + PET_IDLE_END - 1)).toBeNull();
    expect(gestures.idle(240 + PET_IDLE_END)).toBe("pet-end");
    stroke(gestures, 2_000);
    expect(gestures.leave()).toBe("pet-end");
    expect(gestures.leave()).toBeNull();
  });
});

describe("click to bark, press and move to drag", () => {
  it("barks on a press and release that barely moves", () => {
    const gestures = createPetGestures();
    gestures.down(40, 40);
    expect(gestures.move(42, 41, 10, 1)).toBeNull();
    expect(gestures.up()).toBe("bark");
  });

  it("drags instead of barking once the press moves past the threshold", () => {
    const gestures = createPetGestures();
    gestures.down(40, 40);
    expect(gestures.move(40 + DRAG_THRESHOLD, 40, 10, 1)).toBe("drag");
    expect(gestures.move(80, 40, 20, 1)).toBeNull();
    expect(gestures.up()).toBeNull();
  });

  it("a click while petting barks and ends petting", () => {
    const gestures = createPetGestures();
    stroke(gestures);
    gestures.down(70, 80);
    expect(gestures.up()).toBe("bark");
    expect(gestures.idle(10_000)).toBeNull();
  });

  it("ignores a release without a press on the dog", () => {
    expect(createPetGestures().up()).toBeNull();
  });
});

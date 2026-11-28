import { describe, expect, it } from "vitest";
import { initialState } from "./defaults";
import { reduce } from "./reducer";
import { stateSchema, type AppState, type Quest } from "../shared/schema";
import {
  happinessNeedsTick, LATE_BOOST, moodFor, NO_DUE_BOOST, ON_TIME_BOOST, OVERDUE_DROOP, phraseFor, RESTING_SCORE,
} from "./happiness";

const START = "2026-11-28T10:00:00.000Z";
const DUE = "2026-11-28T21:00:00.000Z";
const BEFORE = "2026-11-28T20:00:00.000Z";
const AFTER = "2026-11-28T22:00:00.000Z";

function quest(id: string, status: Quest["status"] = "accepted", commitmentId = "c1"): Quest {
  return { id, commitmentId, title: "Draft", reason: "Start", minutes: 10, sourceIds: [commitmentId], status, planner: "sample" };
}
function fixture(score = RESTING_SCORE, quests: Quest[] = [quest("q1")], dueAt: string | null = DUE): AppState {
  const state = initialState();
  return {
    ...state, pet: { ...state.pet, adopted: true },
    commitments: [{ id: "c1", title: "Essay", createdAt: START, ...(dueAt ? { deadline: { at: dueAt, timeZone: "UTC" } } : {}) }],
    quests, happiness: { score, driftedAt: START, droopedQuestIds: [] },
  };
}
const complete = (state: AppState, at: string, id = "q1") => reduce(state, { type: "complete-quest", id, completedAt: at });
const tick = (state: AppState, at: string) => reduce(state, { type: "happiness-tick", at });

describe("finishing quests", () => {
  it("rewards on time more than late, and records when it finished", () => {
    const onTime = complete(fixture(), BEFORE);
    expect(onTime.happiness.score).toBe(RESTING_SCORE + ON_TIME_BOOST);
    expect(onTime.quests[0].completedAt).toBe(BEFORE);
    expect(complete(fixture(), AFTER).happiness.score).toBe(RESTING_SCORE + LATE_BOOST);
    expect(complete(fixture(RESTING_SCORE, [quest("q1")], null), AFTER).happiness.score).toBe(RESTING_SCORE + NO_DUE_BOOST);
  });

  it("boosts only once per quest and caps at 100", () => {
    const first = complete(fixture(95), BEFORE);
    expect(first.happiness.score).toBe(100);
    expect(complete(first, BEFORE)).toEqual(first);
  });

  it("leaves the saved mood alone (the reward reaction is visual), while moodFor maps scores", () => {
    expect(complete(fixture(60), BEFORE).pet.mood).toBe("idle");
    expect([moodFor(70), moodFor(50), moodFor(30)]).toEqual(["happy", "idle", "tired"]);
  });
});

describe("gentle drooping and drift", () => {
  it("droops once per overdue open quest, never for done or dismissed ones", () => {
    const state = fixture(60, [quest("q1"), quest("q2", "proposed"), quest("q3", "dismissed"), quest("q4", "completed")]);
    expect(happinessNeedsTick(state, BEFORE)).toBe(false);
    const drooped = tick(state, AFTER);
    expect(drooped.happiness.score).toBe(60 - 2 * OVERDUE_DROOP);
    expect(drooped.happiness.droopedQuestIds).toEqual(["q1", "q2"]);
    expect(happinessNeedsTick(drooped, AFTER)).toBe(false);
    expect(tick(drooped, AFTER).happiness.score).toBe(drooped.happiness.score);
  });

  it("drifts three points a day toward 60 and never reaches zero", () => {
    expect(tick(fixture(90, []), "2026-11-30T10:00:00.000Z").happiness.score).toBe(84);
    expect(tick(fixture(58, []), "2026-12-05T10:00:00.000Z").happiness.score).toBe(60);
    const many = Array.from({ length: 30 }, (_, i) => quest(`q${i}`));
    expect(tick(fixture(20, many), AFTER).happiness.score).toBe(5);
  });

  it("speaks kindly at every level", () => {
    expect(phraseFor(95, "Inu")).toBe("Inu is over the moon!");
    expect(phraseFor(10, "Inu")).toBe("Inu could use a little quest");
  });
});

it("gives saves from before the meter a neutral starting score without a version bump", () => {
  const { happiness, ...older } = initialState();
  expect(happiness.score).toBe(60);
  const loaded = stateSchema.parse(older);
  expect(loaded.schemaVersion).toBe(2);
  expect(loaded.happiness.score).toBe(60);
});

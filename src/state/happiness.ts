import type { AppState, Happiness, Quest } from "../shared/schema";

/** Gentle happiness rules (schema v3). Rewards and once-only credit stay in quests.ts. */
export const ON_TIME_BOOST = 15;
export const LATE_BOOST = 6;
export const NO_DUE_BOOST = 10;
export const OVERDUE_DROOP = 5;
export const DAILY_DRIFT = 3;
export const RESTING_SCORE = 60;
export const MIN_SCORE = 5;
export const MAX_SCORE = 100;
const DAY = 86_400_000;

const clamp = (score: number) => Math.round(Math.min(MAX_SCORE, Math.max(MIN_SCORE, score)));

/** The due time is the commitment's deadline (set from the user's words by the planner, or by hand). */
export function dueAtFor(state: AppState, quest: Quest): string | undefined {
  return state.commitments.find((entry) => entry.id === quest.commitmentId)?.deadline?.at;
}

export type Timeliness = "on-time" | "late" | "no-due";
export function timeliness(dueAt: string | undefined, completedAt: string | undefined): Timeliness {
  if (!dueAt || !completedAt) return "no-due";
  return Date.parse(completedAt) <= Date.parse(dueAt) ? "on-time" : "late";
}

export function boostFor(kind: Timeliness) {
  return kind === "on-time" ? ON_TIME_BOOST : kind === "late" ? LATE_BOOST : NO_DUE_BOOST;
}

export function moodFor(score: number): AppState["pet"]["mood"] {
  return score >= 70 ? "happy" : score <= 30 ? "tired" : "idle";
}

export function phraseFor(score: number, name: string) {
  if (score >= 90) return `${name} is over the moon!`;
  if (score >= 70) return `${name} is wagging away`;
  if (score >= 45) return `${name} is content`;
  if (score >= 25) return `${name} misses your adventures`;
  return `${name} could use a little quest`;
}

/** Quests still open whose due time has passed and that have not drooped the score yet. */
export function newlyOverdue(state: AppState, at: string): Quest[] {
  const time = Date.parse(at);
  return state.quests.filter((quest) => {
    if (quest.status === "completed" || quest.status === "dismissed") return false;
    if (state.happiness.droopedQuestIds.includes(quest.id)) return false;
    const due = dueAtFor(state, quest);
    return due !== undefined && Date.parse(due) < time;
  });
}

function driftDays(happiness: Happiness, at: string) {
  return Math.max(0, Math.floor((Date.parse(at) - Date.parse(happiness.driftedAt)) / DAY));
}

export function happinessNeedsTick(state: AppState, at: string) {
  return newlyOverdue(state, at).length > 0 || driftDays(state.happiness, at) > 0;
}

/** Apply overdue droops (once per quest) and daily drift toward the resting score. */
export function tickHappiness(state: AppState, at: string): AppState {
  const overdue = newlyOverdue(state, at);
  const days = driftDays(state.happiness, at);
  if (!overdue.length && !days) return state;
  let score = state.happiness.score - overdue.length * OVERDUE_DROOP;
  for (let day = 0; day < days && score !== RESTING_SCORE; day++) {
    score += Math.sign(RESTING_SCORE - score) * Math.min(DAILY_DRIFT, Math.abs(RESTING_SCORE - score));
  }
  const driftedAt = days ? new Date(Date.parse(state.happiness.driftedAt) + days * DAY).toISOString() : state.happiness.driftedAt;
  return withScore({
    ...state,
    happiness: { ...state.happiness, driftedAt, droopedQuestIds: [...state.happiness.droopedQuestIds, ...overdue.map((quest) => quest.id)] },
  }, score);
}

/**
 * Sets the score only. The saved mood is deliberately left alone: the team's reward reaction shows
 * happiness visually without persisting a mood (see rewardReceipt.test.ts). `moodFor` is kept for a
 * possible future, team-agreed link between the score and the dog's mood.
 */
export function withScore(state: AppState, score: number): AppState {
  return { ...state, happiness: { ...state.happiness, score: clamp(score) } };
}

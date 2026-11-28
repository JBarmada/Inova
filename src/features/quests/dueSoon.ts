import { useEffect, useState } from "react";
import type { AppState, Quest } from "../../shared/schema";
import { dueAtFor } from "../../state/happiness";

/** Open quests are shown in alerts; completed and dismissed ones never are. */
export const SOON_WINDOW = 24 * 3_600_000;
export const URGENT_WINDOW = 2 * 3_600_000;

export type DueItem = { quest: Quest; dueAt: string; msLeft: number; urgent: boolean };

/** Open quests that are overdue or due within 24 hours, soonest (most overdue) first. */
export function dueSoon(state: AppState, now: number): DueItem[] {
  return state.quests.flatMap((quest) => {
    if (quest.status === "completed" || quest.status === "dismissed") return [];
    const dueAt = dueAtFor(state, quest);
    if (!dueAt) return [];
    const msLeft = Date.parse(dueAt) - now;
    if (msLeft > SOON_WINDOW) return [];
    return [{ quest, dueAt, msLeft, urgent: msLeft <= URGENT_WINDOW }];
  }).sort((a, b) => a.msLeft - b.msLeft);
}

/** "late", "due in 25 min", "due in 3 h". */
export function relativeDue(msLeft: number) {
  if (msLeft < 0) return "late";
  const minutes = Math.max(1, Math.round(msLeft / 60_000));
  if (minutes < 60) return `due in ${minutes} min`;
  return `due in ${Math.round(minutes / 60)} h`;
}

/** Current time that re-renders every minute, so alerts appear and age without a reload. */
export function useNow(every = 60_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), every);
    const focus = () => setNow(Date.now());
    window.addEventListener("focus", focus);
    return () => { clearInterval(timer); window.removeEventListener("focus", focus); };
  }, [every]);
  return now;
}

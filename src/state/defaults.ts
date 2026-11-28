import type { AppState } from "../shared/schema";

export function initialState(): AppState {
  return {
    schemaVersion: 2,
    pet: { name: "Inu", adopted: false, mood: "idle" },
    settings: { muted: false, devMode: false, showStatus: false, localModel: "gemma3:4b", questMinuteLimit: 0, reduceMotion: false },
    commitments: [], quests: [], memories: [],
    chat: { phase: "goal", goal: "", messages: [], pendingReflections: [] },
    ownedItems: [], equipment: { hat: null, glasses: null, socks: null, body: null }, rewardedQuestIds: [],
    happiness: { score: 60, driftedAt: new Date().toISOString(), droopedQuestIds: [] },
  };
}

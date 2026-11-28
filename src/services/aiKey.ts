import { invoke, isTauri } from "@tauri-apps/api/core";

/**
 * Optional Anthropic key for Claude. It is handed to the Rust backend and never read back.
 * With a key, the existing chat and quest-planning commands ask Claude first and fall back to
 * the local Gemma model if Claude fails; without one they use local Gemma only.
 */
export type AiProvider = { claudeKey: boolean; lastClaudeError: string };

export async function aiProviderStatus(): Promise<AiProvider> {
  if (!isTauri()) return { claudeKey: false, lastClaudeError: "" };
  const [claudeKey, lastClaudeError] = await invoke<[boolean, string]>("ai_provider_status");
  return { claudeKey, lastClaudeError };
}
export const saveAiKey = (key: string) => invoke<void>("save_ai_key", { key });
export const removeAiKey = () => invoke<void>("remove_ai_key");

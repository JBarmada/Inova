import { useEffect, useState } from "react";
import type { AppState } from "../../shared/schema";
import { checkLocalModel } from "../../services/localPlanner";
import { aiProviderStatus } from "../../services/aiKey";

export type AiReadiness = "checking" | "ready" | "offline";

/**
 * Quests normally come from the conversation with the dog. When no AI can answer (no Claude key and
 * the selected local model is not running), manual commitments stay available as the fallback.
 */
export function useAiReady(model: AppState["settings"]["localModel"]): AiReadiness {
  const [ready, setReady] = useState<AiReadiness>("checking");
  useEffect(() => {
    let active = true;
    void (async () => {
      const claude = await aiProviderStatus().then((status) => status.claudeKey).catch(() => false);
      const local = claude || await checkLocalModel(model).catch(() => false);
      if (active) setReady(claude || local ? "ready" : "offline");
    })();
    return () => { active = false; };
  }, [model]);
  return ready;
}

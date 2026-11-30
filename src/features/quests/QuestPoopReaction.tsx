import type { AppState } from "../../shared/schema";
import { usePoopReaction } from "../../state/poopReaction";
import { DogSprite } from "../companion/DogSprite";
import { PoopScene } from "../companion/PoopScene";

export function QuestPoopReaction({ state, questId }: { state: AppState; questId: string }) {
  const reaction = usePoopReaction();
  if (!state.pet.adopted || !reaction || reaction.questId !== questId) return null;
  return <div className="quest-poop-reaction">
    <PoopScene reaction={reaction} name={state.pet.name} reduced={state.settings.reduceMotion}>
      <DogSprite state={state} pose="standing" />
    </PoopScene>
  </div>;
}

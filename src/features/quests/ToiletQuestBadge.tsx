import type { Commitment, Quest } from "../../shared/schema";
import { isToiletQuest } from "../../shared/toiletQuest";
import { PoopIcon } from "../companion/PoopIcon";
import "../companion/poop.css";

export function ToiletQuestBadge({ quest, commitments }: { quest: Quest; commitments: readonly Commitment[] }) {
  if (!isToiletQuest(quest, commitments)) return null;
  return <span className="quest-poop-badge" role="img" aria-label="Toilet quest" title="Toilet quest">
    <PoopIcon size={16} />
  </span>;
}

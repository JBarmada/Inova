import type { Quest } from "../../shared/schema";
import { adventureTitle, toyStatus } from "./toyQuests";
import { QuestToyIcon } from "./QuestToyIcon";
import { formatDeadline } from "../quests/commitmentDetails";
import { ToiletQuestBadge } from "../quests/ToiletQuestBadge";
import type { Commitment } from "../../shared/schema";

export function ToyQuestRow({ quest, busy, onAction, commitments = [] }: { quest: Quest; busy: boolean; onAction: (quest: Quest) => void; commitments?: readonly Commitment[] }) {
  const fetchable = quest.status === "proposed" || quest.status === "deferred";
  return <li className={`toy-quest-row is-${quest.status}`}>
    <div className="toy-quest-copy"><p className="toy-quest-meta">{quest.minutes} min · {toyStatus[quest.status]}</p>
      <h4>{adventureTitle(quest.title)}<ToiletQuestBadge quest={quest} commitments={commitments} /></h4>
      {quest.status === "accepted" && quest.plan && <p className="toy-quest-meta">Planned {formatDeadline({ at: quest.plan.start, timeZone: quest.plan.timeZone })}</p>}</div>
    {fetchable && <button className="toy-accept" disabled={busy}
      title="Fetch this quest" aria-label={`Accept quest: ${quest.title}`}
      onClick={() => onAction(quest)}>
      <QuestToyIcon /><span>Fetch</span></button>}
    {quest.status === "accepted" && <button className="toy-complete" disabled={busy}
      title="Mark adventure complete" aria-label={`Complete quest: ${quest.title}`}
      onClick={() => onAction(quest)}>✓</button>}
    {quest.status === "completed" && <span className="toy-done" aria-label="Completed">✦</span>}
  </li>;
}

import { adventureTitle } from "../companion/toyQuests";
import { relativeDue, type DueItem } from "./dueSoon";

const SHOWN = 3;

/** Home-page reminder shown when the app opens and something is late or due within a day. */
export function DueSoonStrip({ items, onOpen }: { items: DueItem[]; onOpen: () => void }) {
  if (!items.length) return null;
  const late = items.filter((item) => item.msLeft < 0).length;
  const heading = late ? `${late} late${items.length > late ? `, ${items.length - late} due soon` : ""}` : `${items.length} due soon`;
  return <section className={`due-soon-strip${late ? " has-late" : ""}`} aria-label="Due soon">
    <p className="due-soon-heading"><span className="due-soon-bell" aria-hidden="true">!</span>{heading}</p>
    <ul>{items.slice(0, SHOWN).map(({ quest, msLeft, urgent }) => <li key={quest.id} className={urgent ? "is-urgent" : undefined}>
      <span className="due-soon-title">{adventureTitle(quest.title)}</span>
      <span className="due-soon-when">{relativeDue(msLeft)}</span></li>)}</ul>
    {items.length > SHOWN && <p className="due-soon-more">+{items.length - SHOWN} more</p>}
    <button type="button" className="due-soon-open" onClick={onOpen}>View quests</button>
  </section>;
}

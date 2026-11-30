import type { ReactNode } from "react";
import type { PoopReaction } from "../../state/poopReaction";
import { PoopIcon } from "./PoopIcon";
import "./poop.css";

export function PoopScene({ reaction, name, children, reduced = false }: {
  reaction: PoopReaction | null; name: string; children: ReactNode; reduced?: boolean;
}) {
  return <div className="poop-scene" data-pooping={reaction ? true : undefined} data-reduce={reduced || undefined}>
    <div className="poop-dog">{children}</div>
    {reaction && <div className="poop-effect" key={reaction.id} role="status" aria-label={`${name} pooped!`}>
      <span className="poop-shadow" aria-hidden="true" />
      <span className="poop-pile"><PoopIcon size={28} /></span>
    </div>}
  </div>;
}

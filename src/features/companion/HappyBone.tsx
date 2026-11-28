import { useEffect, useRef, useState } from "react";
import { phraseFor } from "../../state/happiness";

const SEGMENTS = 10;
const POP_MS = 1400;

/** Cute bone-shaped happiness meter. Rises wiggle and pop a heart; droops sag. Meaning stays in text. */
export function HappyBone({ score, name, floating }: { score: number; name: string; floating: boolean }) {
  const previous = useRef(score);
  const [change, setChange] = useState<{ delta: number; id: number } | null>(null);
  useEffect(() => {
    const delta = score - previous.current;
    previous.current = score;
    if (!delta) return;
    setChange((last) => ({ delta, id: (last?.id ?? 0) + 1 }));
    const timer = setTimeout(() => setChange(null), POP_MS);
    return () => clearTimeout(timer);
  }, [score]);
  const filled = Math.round((score / 100) * SEGMENTS);
  const phrase = phraseFor(score, name);
  const mood = change ? (change.delta > 0 ? " is-rising" : " is-drooping") : "";
  return <div className={`happy-bone-wrap${floating ? " hover-reveal" : ""}`}>
    <div className={`happy-bone${mood}`} key={change?.id ?? 0} role="meter" aria-label="Happiness"
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={score} aria-valuetext={`${score} of 100. ${phrase}`} title={`Happiness ${score}/100`}>
      <span className="bone-knob left" aria-hidden="true" />
      <span className="bone-bar" aria-hidden="true">
        {Array.from({ length: SEGMENTS }, (_, index) => <span key={index} className={index < filled ? "seg is-full" : "seg"} />)}
      </span>
      <span className="bone-knob right" aria-hidden="true" />
      {change && change.delta > 0 && <span className="bone-pop" aria-hidden="true">♥ +{change.delta}</span>}
      {change && change.delta > 0 && <span className="bone-sparkles" aria-hidden="true">✦ ✧ ✦</span>}
    </div>
    <p className="happy-bone-phrase">{phrase}</p>
  </div>;
}

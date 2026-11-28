import { clipSource, clipTiming, type ClipFrame } from "./dogClips";
import { coatSrc } from "./dogColors";
import type { CoatColor } from "../../shared/schema";

export function ClipLayers({ frame, phase, effects = false, coat }: { frame: ClipFrame; phase: number; effects?: boolean; coat?: CoatColor }) {
  const timing = clipTiming[frame.clip];
  const columns = timing.durations.length;
  const rows = 4 + timing.effects.length;
  const sprite = (column: number, row: number, key: string) => <span key={key} className="dog-clip-layer"
    aria-hidden="true" style={{
      backgroundImage: `url(${coatSrc(clipSource(frame.clip), coat)})`,
      backgroundSize: `${columns * 100}% ${rows * 100}%`,
      backgroundPosition: `${(column / Math.max(1, columns - 1)) * 100}% ${(row / (rows - 1)) * 100}%`,
    }} />;
  if (!effects) return sprite(frame.index, phase, "dog");
  return timing.effects.filter((effect) => frame.elapsed >= effect.startMs && frame.elapsed < effect.endMs
    && (frame.demo || effect.name !== "bandana-sample")).map((effect) => sprite(0, effect.row, effect.name));
}

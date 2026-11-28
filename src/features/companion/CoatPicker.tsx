import type { CoatColor } from "../../shared/schema";
import { COAT_IDS, COATS, coatSrc, useCoat } from "./dogColors";

const PREVIEW = "/dog/neutral.png";
const PREVIEW_SOURCES = [PREVIEW];

function CoatSwatch({ color, checked, name, disabled, onPick }: {
  color: CoatColor; checked: boolean; name: string; disabled?: boolean; onPick: (color: CoatColor) => void;
}) {
  const ready = useCoat(color, PREVIEW_SOURCES);
  return <label className={`coat-swatch${checked ? " is-checked" : ""}`}>
    <input type="radio" name={name} checked={checked} disabled={disabled} onChange={() => onPick(color)} />
    <img src={coatSrc(PREVIEW, color)} alt="" width={48} height={48} style={ready ? undefined : { visibility: "hidden" }} />
    <span>{COATS[color].label}</span>
  </label>;
}

/** Coat color radio group with a small preview of the dog in each coat. Used at adoption and in the Wardrobe. */
export function CoatPicker({ value, onPick, name = "coat", disabled }: {
  value: CoatColor; onPick: (color: CoatColor) => void; name?: string; disabled?: boolean;
}) {
  return <fieldset className="coat-picker"><legend>Coat color</legend>
    {COAT_IDS.map((color) => <CoatSwatch key={color} color={color} checked={value === color} name={name} disabled={disabled} onPick={onPick} />)}
  </fieldset>;
}

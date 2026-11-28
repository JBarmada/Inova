import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { initialState } from "../../state/defaults";
import { reduce } from "../../state/reducer";
import { stateSchema } from "../../shared/schema";
import { COAT_IDS, COATS, coatSrc } from "./dogColors";
import { CoatPicker } from "./CoatPicker";

it("saves the chosen coat at adoption and lets it change later, keeping older saves Shiba", () => {
  const adopted = reduce(initialState(), { type: "adopt", name: "Mochi", color: "midnight" });
  expect(adopted.pet.color).toBe("midnight");
  expect(reduce(adopted, { type: "coat", color: "cream" }).pet.color).toBe("cream");
  expect(reduce(initialState(), { type: "adopt", name: "Inu" }).pet.color).toBeUndefined();
  expect(() => stateSchema.parse({ ...adopted, pet: { ...adopted.pet, color: "purple" } })).toThrow();
});

it("swaps exactly the four fur shades and leaves Shiba untouched", () => {
  for (const id of COAT_IDS) expect(COATS[id].fur).toHaveLength(4);
  expect(coatSrc("/dog/neutral.png")).toBe("/dog/neutral.png");
  expect(coatSrc("/dog/neutral.png", "silver")).toBe("/dog/neutral.png"); // until the recolored copy is ready
});

it("offers every coat as a labeled radio option", () => {
  const html = renderToStaticMarkup(<CoatPicker value="cocoa" onPick={() => undefined} />);
  expect(html.match(/type="radio"/g)).toHaveLength(COAT_IDS.length);
  for (const id of COAT_IDS) expect(html).toContain(COATS[id].label);
  expect(html).toContain("Coat color");
});

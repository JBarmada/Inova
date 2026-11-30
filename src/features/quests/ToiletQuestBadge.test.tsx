import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { Quest } from "../../shared/schema";
import { ToiletQuestBadge } from "./ToiletQuestBadge";
import { PoopScene } from "../companion/PoopScene";

const quest = (title: string): Quest => ({ id: "q", commitmentId: "c", title, reason: "Fictional", sourceIds: ["c"],
  minutes: 5, status: "accepted", planner: "sample" });

it("shows a small accessible poop badge only on a toilet quest", () => {
  const html = renderToStaticMarkup(<ToiletQuestBadge quest={quest("Use the toilet")} commitments={[]} />);
  expect(html).toContain("aria-label=\"Toilet quest\"");
  expect(html).toContain('width="16"');
  expect(renderToStaticMarkup(<ToiletQuestBadge quest={quest("Clean the toilet")} commitments={[]} />)).toBe("");
});

it("keeps a visible and accessible poop effect with reduced motion", () => {
  const html = renderToStaticMarkup(<PoopScene reaction={{ id: 1, questId: "q" }} name="Inu" reduced><span>Dog</span></PoopScene>);
  expect(html).toContain('data-pooping="true"');
  expect(html).toContain('data-reduce="true"');
  expect(html).toContain('aria-label="Inu pooped!"');
  expect(renderToStaticMarkup(<PoopScene reaction={null} name="Inu">Dog</PoopScene>)).not.toContain("poop-effect");
});

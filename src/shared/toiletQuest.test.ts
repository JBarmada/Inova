import { expect, it } from "vitest";
import { isToiletQuest } from "./toiletQuest";
import { classifyQuest, questCategoryLabel } from "./questClassification";

const quest = (title: string) => ({ title, commitmentId: "c" });
const commitments = (title: string) => [{ id: "c", title, createdAt: "2026-11-29T12:00:00.000Z" }];

it.each(["Go to the bathroom", "Take a shit", "I need to poop", "Take a dump", "Use the restroom", "Go pee", "Number two", "Bathroom break", "Head to the toilet", "Toilet quest", "I need to shit"])("recognizes %s", (title) => {
  expect(isToiletQuest(quest(title), [])).toBe(true);
  expect(classifyQuest(quest(title), [])).toContain("toilet");
});

it.each(["Clean the toilet", "Buy a toilet", "Clean up dog poop", "Repair the bathroom", "Study bowel movements", "Watch a poop video", "Don't poop", "Finish homework", "Prepare a bathroom design", "Pick up poop"])("does not trigger for %s", (title) => {
  expect(isToiletQuest(quest(title), [])).toBe(false);
});

it("uses a linked explicit goal only for a generic break or completion title", () => {
  expect(isToiletQuest(quest("Take a quick break"), commitments("I need to poop"))).toBe(true);
  expect(isToiletQuest(quest("Read a book"), commitments("I need to poop"))).toBe(false);
  expect(isToiletQuest(quest("Take a break"), commitments("Clean the toilet"))).toBe(false);
  expect(questCategoryLabel("toilet")).toBe("Toilet break");
});

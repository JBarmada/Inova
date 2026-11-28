import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { initialState } from "../../state/defaults";
import type { AppState, Quest } from "../../shared/schema";
import { dueSoon, relativeDue } from "./dueSoon";
import { DueSoonStrip } from "./DueSoonStrip";

const NOW = Date.parse("2026-11-28T12:00:00.000Z");
const hours = (n: number) => new Date(NOW + n * 3_600_000).toISOString();

function quest(id: string, status: Quest["status"] = "accepted"): Quest {
  return { id, commitmentId: `c-${id}`, title: `Task ${id}`, reason: "Start", minutes: 10, sourceIds: [`c-${id}`], status, planner: "sample" };
}
function fixture(entries: [string, number | null, Quest["status"]?][]): AppState {
  return {
    ...initialState(),
    commitments: entries.map(([id, due]) => ({ id: `c-${id}`, title: id, createdAt: hours(-48), ...(due === null ? {} : { deadline: { at: hours(due), timeZone: "UTC" } }) })),
    quests: entries.map(([id, , status]) => quest(id, status)),
  };
}

describe("due-soon alerts", () => {
  it("lists open quests that are late or due within a day, most urgent first", () => {
    const state = fixture([["far", 30], ["soon", 5], ["late", -1], ["urgent", 1], ["none", null], ["done", 1, "completed"], ["gone", 1, "dismissed"]]);
    const items = dueSoon(state, NOW);
    expect(items.map((item) => item.quest.id)).toEqual(["late", "urgent", "soon"]);
    expect(items.map((item) => item.urgent)).toEqual([true, true, false]);
  });

  it("says when in plain words", () => {
    expect([relativeDue(-5), relativeDue(25 * 60_000), relativeDue(3 * 3_600_000)]).toEqual(["late", "due in 25 min", "due in 3 h"]);
  });

  it("shows a readable strip only when something is due", () => {
    expect(renderToStaticMarkup(<DueSoonStrip items={[]} onOpen={() => undefined} />)).toBe("");
    const html = renderToStaticMarkup(<DueSoonStrip items={dueSoon(fixture([["late", -1], ["soon", 3]]), NOW)} onOpen={() => undefined} />);
    expect(html).toContain("1 late, 1 due soon");
    expect(html).toContain("due in 3 h");
    expect(html).toContain("View quests");
  });
});

import { describe, expect, it } from "vitest";
import { type Layout, loadLayout } from "./layout";

const layout = (floor: string[], dirt: string[]): Layout => ({
  start: "south",
  floor,
  dirt,
});

describe("loadLayout", () => {
  it("reads tiles, dirt, dock and heading", () => {
    expect(loadLayout(layout([".~", "#D", "F."], ["12", "00", "03"]))).toEqual({
      width: 2,
      height: 3,
      tiles: [
        ["hard", "carpet"],
        ["wall", "dock"],
        ["furniture", "hard"],
      ],
      dirt: [
        [1, 2],
        [0, 0],
        [0, 3],
      ],
      dock: { x: 1, y: 1 },
      heading: 2,
    });
  });

  it.each([
    ["empty", [], [], "empty"],
    ["uneven", ["D.", "."], ["00", "0"], "same size"],
    ["mismatched", ["D."], ["000"], "same size"],
    ["without a dock", [".."], ["00"], "one dock"],
    ["with two docks", ["DD"], ["00"], "one dock"],
    ["with an unknown floor", ["D?"], ["00"], 'floor symbol "?"'],
    ["with an unknown dirt level", ["D."], ["04"], 'dirt level "4"'],
    ["with dirt in a wall", ["D#"], ["01"], "inside an obstacle"],
  ])("rejects a room %s", (_, floor, dirt, message) => {
    expect(() => loadLayout(layout(floor, dirt))).toThrow(message);
  });
});

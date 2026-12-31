import { describe, expect, it } from "vitest";
import { compile } from "../language/checker";
import { formatIssue } from "../language/issue";
import { loadoutAfter } from "../progression/unlocks";
import type { Layout } from "./layout";
import type { RobotSpec } from "./robot";
import { run, type Trace } from "./run";

const everything = loadoutAfter(10);
const starter: RobotSpec = { battery: 60, suction: 1, carpetWheels: false };

function runText(
  source: string,
  layout: Partial<Layout> & Pick<Layout, "floor">,
  robot: Partial<RobotSpec> = {},
): Trace {
  const result = compile(source, everything);
  if (!result.ok) throw new Error(result.issues.map(formatIssue).join("\n"));
  const dirt = layout.floor.map((row) => "0".repeat(row.length));
  return run(
    result.program,
    { start: "east", dirt, ...layout },
    { ...starter, ...robot },
  );
}

const last = (trace: Trace) => trace.frames.at(-1);
const logged = (trace: Trace) => trace.logs.map(({ value }) => value);
const used = (trace: Trace) => 60 - (last(trace)?.robot.battery ?? 60);

describe("actions", () => {
  it("matches the worked example in the docs", () => {
    const trace = runText("repeat 3:\n    forward()\n    clean()", {
      floor: ["D..."],
      dirt: ["0111"],
    });
    expect(trace.ending).toBe("finished");
    expect(trace.frames).toHaveLength(6);
    expect(used(trace)).toBe(9);
    expect(trace.frames.map(({ dirtChange }) => dirtChange?.x)).toEqual([
      undefined,
      1,
      undefined,
      2,
      undefined,
      3,
    ]);
  });

  it.each([
    ["north", 1, 0],
    ["east", 2, 1],
    ["south", 1, 2],
    ["west", 0, 1],
  ] as const)("moves %s", (start, x, y) => {
    const floor = ["...", ".D.", "..."];
    expect(last(runText("forward()", { start, floor }))?.robot).toMatchObject({
      x,
      y,
    });
  });

  it("turns without moving", () => {
    const trace = runText("turn_left()\nturn_right()\nturn_right()", {
      floor: ["D."],
    });
    expect(trace.frames.map(({ robot }) => robot)).toEqual([
      { x: 0, y: 0, heading: 0, battery: 59 },
      { x: 0, y: 0, heading: 1, battery: 58 },
      { x: 0, y: 0, heading: 2, battery: 57 },
    ]);
  });

  it.each([
    ["the edge of the room", "D"],
    ["a wall", "D#"],
    ["furniture", "DF"],
  ])("bumps into %s at a cost of one tick and 1 battery", (_, row) => {
    const trace = runText("forward()", { floor: [row] });
    expect(trace.ending).toBe("finished");
    expect(trace.frames).toMatchObject([
      { bumped: true, robot: { x: 0, y: 0, battery: 59 } },
    ]);
  });

  it("charges for entering carpet, unless there are carpet wheels", () => {
    const floor = ["D~~."];
    const source = "repeat 3:\n    forward()";
    expect(used(runText(source, { floor }))).toBe(5);
    expect(used(runText(source, { floor }, { carpetWheels: true }))).toBe(3);
  });

  it("removes dirt by suction power, down to zero", () => {
    const room = { floor: ["D"], dirt: ["3"] };
    const changes = (suction: number) =>
      runText("repeat 3:\n    clean()", room, { suction }).frames.map(
        ({ dirtChange }) => dirtChange && [dirtChange.from, dirtChange.to],
      );
    expect(changes(1)).toEqual([
      [3, 2],
      [2, 1],
      [1, 0],
    ]);
    expect(changes(2)).toEqual([[3, 1], [1, 0], undefined]);
    expect(changes(3)).toEqual([[3, 0], undefined, undefined]);
  });

  it("does not clean by driving over dirt", () => {
    const trace = runText("forward()\nlog(dirt_here())", {
      floor: ["D."],
      dirt: ["01"],
    });
    expect(logged(trace)).toEqual([true]);
  });

  it("does not change the layout, so runs repeat exactly", () => {
    const source = "repeat 2:\n    forward()\n    clean()";
    const layout: Layout = { start: "east", floor: ["D.."], dirt: ["012"] };
    expect(runText(source, layout)).toEqual(runText(source, layout));
  });
});

describe("sensors", () => {
  it("cost no time or battery", () => {
    const trace = runText("log(blocked_ahead())\nlog(battery())", {
      floor: ["D"],
    });
    expect(trace.frames).toEqual([]);
    expect(trace.logs).toEqual([
      { tick: 0, value: true },
      { tick: 0, value: 60 },
    ]);
  });

  it("report what is around the robot", () => {
    const source = `log(at_dock())
log(dirt_ahead())
log(distance_ahead())
forward()
log(at_dock())
log(dirt_here())
log(dirt_ahead())
log(distance_ahead())
log(blocked_ahead())
turn_right()
log(x())
log(y())
log(heading())
`;
    const trace = runText(source, { floor: ["D..F"], dirt: ["0100"] });
    expect(logged(trace)).toEqual(
      [true, true, 2].concat([false, true, false, 1, false], [1, 0, 2]),
    );
  });
});

describe("endings", () => {
  it("stops before an action the battery cannot pay for", () => {
    const room = { floor: ["D~"], dirt: ["10"] };
    const cleaning = runText("clean()", room, { battery: 1 });
    expect(cleaning).toMatchObject({ ending: "battery", frames: [] });
    const driving = runText("forward()", room, { battery: 1 });
    expect(driving).toMatchObject({ ending: "battery", frames: [] });
  });

  it("lets the last of the battery be used", () => {
    const trace = runText("clean()", { floor: ["D"] }, { battery: 2 });
    expect(trace.ending).toBe("finished");
    expect(last(trace)?.robot.battery).toBe(0);
  });

  it("stops at 10,000 ticks, but not a program that ends right then", () => {
    const floor = ["D"];
    const exact = runText("repeat 10000:\n    wait()", { floor });
    expect(exact.ending).toBe("finished");
    const over = runText("repeat 10001:\n    wait()", { floor });
    expect(over.ending).toBe("tick-limit");
    expect(over.frames).toHaveLength(10_000);
    expect(used(over)).toBe(0);
  });

  it("keeps the frames before an error", () => {
    const trace = runText("forward()\nrepeat True:\n    clean()", {
      floor: ["D."],
    });
    expect(trace.ending).toBe("error");
    expect(trace.frames).toHaveLength(1);
    expect(trace.error && formatIssue(trace.error)).toBe(
      "Line 2: `repeat` needs a number, but got True.",
    );
  });
});

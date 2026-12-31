import { describe, expect, it } from "vitest";
import { compile } from "../language/checker";
import { loadoutAfter } from "../progression/unlocks";
import type { Layout } from "../sim/layout";
import { buildRobot } from "../sim/robot";
import { attempt, type Goals, type Par } from "./score";
import { programSize } from "./size";

const loadout = loadoutAfter(10);

function program(source: string) {
  const result = compile(source, loadout);
  if (!result.ok) throw new Error("Expected a valid program");
  return result.program;
}

function score(
  source: string,
  layouts: Layout[],
  goals: Partial<Goals> = {},
  par: Partial<Par> = {},
  battery = 60,
) {
  return attempt(
    program(source),
    {
      layouts,
      goals: { cleanPercent: 100, returnToDock: false, ...goals },
      par: { ticks: 100, size: 100, ...par },
    },
    { battery, suction: 1, carpetWheels: false },
  );
}

const corridor = (dirt: string): Layout => ({
  start: "east",
  floor: ["D" + ".".repeat(dirt.length - 1)],
  dirt: [dirt],
});

describe("programSize", () => {
  it("counts statements, but not else or expressions", () => {
    const source = `# comment
repeat 2:
    if at_dock() and not dirt_here():
        forward()
    elif dirt_here():
        clean()
    else:
        turn_left()
`;
    expect(programSize(program(source))).toBe(6);
  });
});

describe("goals", () => {
  it("counts units of dirt, not tiles", () => {
    // Removing 3 of 4 units cleans only one of the two tiles.
    const source = "forward()\nrepeat 3:\n    clean()";
    const layouts = [corridor("031")];
    expect(score(source, layouts, { cleanPercent: 75 }).passed).toBe(true);
    const missed = score(source, layouts, { cleanPercent: 76 });
    expect(missed.passed).toBe(false);
    expect(missed.layouts[0]).toMatchObject({
      cleanPercent: 75,
      cleanEnough: false,
    });
  });

  it("can require ending on the dock", () => {
    const layouts = [corridor("10")];
    const goals = { returnToDock: true };
    expect(score("clean()", layouts, goals).passed).toBe(true);
    expect(score("clean()\nforward()", layouts, goals).passed).toBe(false);
    expect(score("clean()\nforward()", layouts).passed).toBe(true);
  });

  it("must be met in every layout", () => {
    const layouts = [corridor("010"), corridor("001")];
    const result = score("forward()\nclean()", layouts);
    expect(result.layouts.map(({ passed }) => passed)).toEqual([true, false]);
    expect(result.passed).toBe(false);
  });

  it("still count when the battery runs out", () => {
    const source = "while True:\n    clean()";
    const result = score(source, [corridor("10")]);
    expect(result.layouts[0]?.trace.ending).toBe("battery");
    expect(result.passed).toBe(true);
  });

  it("still count at the tick limit", () => {
    const source = "clean()\nwhile True:\n    wait()";
    const result = score(source, [corridor("10")]);
    expect(result.layouts[0]?.trace.ending).toBe("tick-limit");
    expect(result.passed).toBe(true);
  });

  it("do not count when the program has an error", () => {
    const result = score("clean()\nif 1:\n    clean()", [corridor("10")]);
    expect(result.layouts[0]).toMatchObject({
      cleanEnough: true,
      passed: false,
    });
    expect(result.passed).toBe(false);
  });
});

describe("stars", () => {
  const layouts = [corridor("010"), corridor("001")];
  const source =
    "forward()\nif dirt_here():\n    clean()\nelse:\n    forward()\n    clean()";

  it("use the slowest layout, and include the par itself", () => {
    const result = score(source, layouts, {}, { ticks: 3, size: 5 });
    expect(result).toMatchObject({
      ticks: 3,
      size: 5,
      stars: { speed: true, tidy: true },
    });
    expect(score(source, layouts, {}, { ticks: 2, size: 4 }).stars).toEqual({
      speed: false,
      tidy: false,
    });
  });

  it("need a pass", () => {
    expect(score("forward()", layouts).stars).toEqual({
      speed: false,
      tidy: false,
    });
  });
});

describe("buildRobot", () => {
  it("uses the best tier unlocked", () => {
    const robotAfter = (count: number) =>
      buildRobot(loadoutAfter(count).hardware);
    expect(robotAfter(0)).toEqual({
      battery: 60,
      suction: 1,
      carpetWheels: false,
    });
    expect(robotAfter(3)).toEqual({
      battery: 120,
      suction: 2,
      carpetWheels: true,
    });
    expect(robotAfter(8).battery).toBe(240);
    expect(buildRobot(new Set(["suction-2", "suction-3"])).suction).toBe(3);
  });
});

describe("the wall follower in doc/language.md", () => {
  it("cleans the edge of an empty room and returns to the dock", () => {
    const wallFollower = `forward()

while not at_dock():
    if dirt_here():
        clean()
    if blocked_ahead():
        turn_right()
    else:
        forward()
`;
    const layout: Layout = {
      start: "east",
      floor: ["D...", "....", "...."],
      dirt: ["0111", "1001", "1111"],
    };
    const result = score(wallFollower, [layout], { returnToDock: true });
    expect(result.passed).toBe(true);
  });
});

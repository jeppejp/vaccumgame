import { describe, expect, it } from "vitest";
import { compile } from "../core/language/checker";
import { loadoutAfter } from "../core/progression/unlocks";
import { type Layout, loadLayout } from "../core/sim/layout";
import { run } from "../core/sim/run";
import { firstBump, momentAt, totalDirt } from "./playback";

const layout: Layout = { start: "east", floor: ["D."], dirt: ["01"] };
const room = loadLayout(layout);

function play(source: string) {
  const result = compile(source, loadoutAfter(10));
  if (!result.ok) throw new Error("Expected a valid program");
  const robot = { battery: 60, suction: 1, carpetWheels: false };
  const trace = run(result.program, layout, robot);
  return { trace, at: (time: number) => momentAt(room, 60, trace, time) };
}

describe("momentAt", () => {
  it("shows the start without a run", () => {
    expect(momentAt(room, 60, undefined, 0)).toMatchObject({
      dirt: [[0, 1]],
      robot: { x: 0, y: 0, battery: 60 },
      pose: { x: 0, y: 0, quarterTurns: 1 },
      frame: undefined,
    });
  });

  it("moves smoothly between tiles", () => {
    const { at } = play("forward()");
    expect(at(0).pose.x).toBe(0);
    expect(at(0.25).pose.x).toBeCloseTo(0.25);
    expect(at(1).pose.x).toBe(1);
  });

  it("removes dirt during the cleaning, and restores it going back", () => {
    const { at } = play("forward()\nclean()");
    expect([1, 1.4, 1.6, 2, 1].map((time) => totalDirt(at(time).dirt))).toEqual(
      [1, 1, 0, 0, 1],
    );
    expect(at(1.4).cleaning).toBeCloseTo(0.4);
    expect(at(2).cleaning).toBeUndefined();
  });

  it("turns the short way round", () => {
    const { at } = play("turn_left()\nturn_left()\nturn_right()\nturn_right()");
    // East to north, north to west, and back again.
    expect(at(0.5).pose.quarterTurns).toBeCloseTo(0.5);
    expect(at(1.5).pose.quarterTurns).toBeCloseTo(-0.5);
    expect(at(2.5).pose.quarterTurns).toBeCloseTo(3.5);
  });

  it("nudges into an obstacle and settles back", () => {
    const { trace, at } = play("forward()\nforward()");
    expect(at(1.5).pose.x).toBeGreaterThan(1.1);
    expect(at(2).pose.x).toBeCloseTo(1);
    expect(firstBump(trace)).toBe(2);
    expect(firstBump(play("forward()").trace)).toBeUndefined();
  });
});

import type { Room } from "../core/sim/layout";
import type { Frame, Trace } from "../core/sim/run";
import type { RobotState } from "../core/sim/world";

/** Everything needed to draw one moment of a run. */
export interface Moment {
  dirt: number[][];
  /** The robot after the current action. */
  robot: RobotState;
  /** Where to draw the robot, part of the way through the current action. */
  pose: { x: number; y: number; quarterTurns: number };
  /** How far the robot is through cleaning, from 0 to 1. */
  cleaning: number | undefined;
  frame: Frame | undefined;
}

/**
 * Works out what a run looks like at a time measured in ticks. Whole numbers
 * are the moments between actions, and fractions are part of an action.
 */
export function momentAt(
  room: Room,
  startBattery: number,
  trace: Trace | undefined,
  time: number,
): Moment {
  const index = Math.ceil(time) - 1;
  const progress = time - index;
  const frames = trace?.frames ?? [];
  const frame = frames[index];
  const before = frames[index - 1]?.robot ?? {
    ...room.dock,
    heading: room.heading,
    battery: startBattery,
  };

  const dirt = room.dirt.map((row) => [...row]);
  // Dirt disappears halfway through the cleaning action.
  const visible = progress < 0.5 ? index : index + 1;
  for (const { dirtChange } of frames.slice(0, Math.max(0, visible))) {
    const row = dirtChange && dirt[dirtChange.y];
    if (row) row[dirtChange.x] = dirtChange.to;
  }

  if (!frame) {
    const { x, y, heading } = before;
    return {
      dirt,
      robot: before,
      pose: { x, y, quarterTurns: heading },
      cleaning: undefined,
      frame: undefined,
    };
  }

  const { robot, bumped, action } = frame;
  const between = (from: number, to: number) => from + (to - from) * progress;
  // Turn the short way round: -1, 0 or 1 quarter turns.
  const turn = ((robot.heading - before.heading + 5) % 4) - 1;
  const nudge = bumped ? Math.sin(progress * Math.PI) * 0.14 : 0;
  const angle = (robot.heading * Math.PI) / 2;
  return {
    dirt,
    robot,
    pose: {
      x: between(before.x, robot.x) + Math.sin(angle) * nudge,
      y: between(before.y, robot.y) - Math.cos(angle) * nudge,
      quarterTurns: before.heading + turn * progress,
    },
    cleaning: action === "clean" && progress < 1 ? progress : undefined,
    frame,
  };
}

export function totalDirt(dirt: number[][]): number {
  return dirt.flat().reduce((sum, level) => sum + level, 0);
}

/** The tick right after the first bump, if there was one. */
export function firstBump(trace: Trace): number | undefined {
  const index = trace.frames.findIndex(({ bumped }) => bumped);
  return index < 0 ? undefined : index + 1;
}

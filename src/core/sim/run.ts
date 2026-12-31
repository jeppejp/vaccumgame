import type { Program } from "../language/ast";
import type { Action, Value } from "../language/builtins";
import { execute } from "../language/interpreter";
import { type Issue, ProgramError } from "../language/issue";
import type { Layout } from "./layout";
import type { RobotSpec } from "./robot";
import { type ActionResult, World } from "./world";

export const maxTicks = 10_000;

/** One tick: the action and the state after it. */
export interface Frame extends ActionResult {
  /** The statement that caused the action, for highlighting. */
  nodeId: number;
  action: Action;
}

export interface Trace {
  frames: Frame[];
  /** `tick` is the number of ticks that had passed. */
  logs: { tick: number; value: Value }[];
  ending: "finished" | "battery" | "tick-limit" | "error";
  /** Set when `ending` is "error". */
  error?: Issue;
}

/** Runs a checked program to its end and records everything that happens. */
export function run(program: Program, layout: Layout, robot: RobotSpec): Trace {
  const world = new World(layout, robot);
  const frames: Frame[] = [];
  const logs: Trace["logs"] = [];
  const log = (value: Value) => logs.push({ tick: frames.length, value });

  try {
    for (const { action, nodeId } of execute(program, world.sensors, log)) {
      if (frames.length === maxTicks) {
        return { frames, logs, ending: "tick-limit" };
      }
      const result = world.act(action);
      if (!result) return { frames, logs, ending: "battery" };
      frames.push({ nodeId, action, ...result });
    }
    return { frames, logs, ending: "finished" };
  } catch (error) {
    if (!(error instanceof ProgramError)) throw error;
    return { frames, logs, ending: "error", error: error.issue };
  }
}

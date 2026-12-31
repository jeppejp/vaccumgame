import type { Program } from "../language/ast";
import { type Layout, loadLayout } from "../sim/layout";
import type { RobotSpec } from "../sim/robot";
import { run, type Trace } from "../sim/run";
import { programSize } from "./size";

export interface Goals {
  /** The share of the original dirt to remove, from 0 to 100. */
  cleanPercent: number;
  returnToDock: boolean;
}

export interface Par {
  ticks: number;
  size: number;
}

export interface Challenge {
  goals: Goals;
  par: Par;
  layouts: readonly Layout[];
}

export interface LayoutResult {
  trace: Trace;
  cleanEnough: boolean;
  /** Rounded down, so 100 always means spotless. */
  cleanPercent: number;
  atDock: boolean;
  passed: boolean;
}

export interface Score {
  layouts: LayoutResult[];
  /** The slowest layout's time. */
  ticks: number;
  size: number;
  passed: boolean;
  stars: { speed: boolean; tidy: boolean };
}

export function judgeLayout(
  layout: Layout,
  goals: Goals,
  trace: Trace,
): LayoutResult {
  const { dirt, dock } = loadLayout(layout);
  const total = dirt.flat().reduce((sum, level) => sum + level, 0);
  const removed = trace.frames.reduce(
    (sum, { dirtChange }) =>
      dirtChange ? sum + dirtChange.from - dirtChange.to : sum,
    0,
  );
  const position = trace.frames.at(-1)?.robot ?? dock;
  const atDock = position.x === dock.x && position.y === dock.y;
  const cleanEnough = removed * 100 >= goals.cleanPercent * total;
  return {
    trace,
    cleanEnough,
    cleanPercent: total === 0 ? 100 : Math.floor((removed * 100) / total),
    atDock,
    passed:
      trace.ending !== "error" &&
      cleanEnough &&
      (atDock || !goals.returnToDock),
  };
}

/** Runs a checked program on every layout and works out the stars. */
export function attempt(
  program: Program,
  { goals, par, layouts }: Challenge,
  robot: RobotSpec,
): Score {
  const results = layouts.map((layout) =>
    judgeLayout(layout, goals, run(program, layout, robot)),
  );
  const ticks = Math.max(...results.map(({ trace }) => trace.frames.length));
  const size = programSize(program);
  const passed = results.every((result) => result.passed);
  return {
    layouts: results,
    ticks,
    size,
    passed,
    stars: {
      speed: passed && ticks <= par.ticks,
      tidy: passed && size <= par.size,
    },
  };
}

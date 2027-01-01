import type { Score } from "../core/scoring/score";

/** A block program in Blockly's own format. */
export type SavedBlocks = Record<string, unknown>;

export interface Completion {
  /** The stars can be earned in different runs. */
  stars: { speed: boolean; tidy: boolean };
  bestTicks: number;
  bestSize: number;
}

/**
 * Everything the game remembers. Unlocks are not here, because they are worked
 * out from the completed contracts. See doc/architecture.md before changing it.
 */
export interface Save {
  version: 1;
  /** By contract ID. */
  completed: Record<string, Completion>;
  /** By contract ID. */
  programs: Record<string, { blocks: SavedBlocks }>;
}

export const newSave: Save = { version: 1, completed: {}, programs: {} };

export const hasProgress = (save: Save) =>
  Object.keys(save.completed).length > 0 ||
  Object.keys(save.programs).length > 0;

/**
 * How many contracts are completed, counting from the first. Contracts are
 * played in order, so this decides what is open and what is unlocked.
 */
export function completedCount(
  save: Save,
  contracts: readonly { id: string }[],
): number {
  const next = contracts.findIndex(({ id }) => !save.completed[id]);
  return next < 0 ? contracts.length : next;
}

/** Adds a passed run, keeping the best of each result. */
export function recordPass(
  save: Save,
  contractId: string,
  { stars, ticks, size }: Pick<Score, "stars" | "ticks" | "size">,
): Save {
  const before = save.completed[contractId];
  const completion: Completion = {
    stars: {
      speed: stars.speed || (before?.stars.speed ?? false),
      tidy: stars.tidy || (before?.stars.tidy ?? false),
    },
    bestTicks: Math.min(ticks, before?.bestTicks ?? Infinity),
    bestSize: Math.min(size, before?.bestSize ?? Infinity),
  };
  return {
    ...save,
    completed: { ...save.completed, [contractId]: completion },
  };
}

export function keepProgram(
  save: Save,
  contractId: string,
  blocks: SavedBlocks,
): Save {
  return {
    ...save,
    programs: { ...save.programs, [contractId]: { blocks } },
  };
}

export const writeSave = (save: Save) => JSON.stringify(save);

/** Reads a save made by this or an older version. Undefined if it cannot. */
export function readSave(text: string): Save | undefined {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return undefined;
  }
  // When the format changes, bring older versions up to date here.
  if (!isRecord(data) || data.version !== 1) return undefined;
  const { completed, programs } = data;
  if (!isRecord(completed) || !isRecord(programs)) return undefined;
  if (!Object.values(completed).every(isCompletion)) return undefined;
  if (!Object.values(programs).every(isProgram)) return undefined;
  return { version: 1, completed, programs } as Save;
}

function isCompletion(value: unknown): value is Completion {
  return (
    isRecord(value) &&
    isRecord(value.stars) &&
    typeof value.stars.speed === "boolean" &&
    typeof value.stars.tidy === "boolean" &&
    typeof value.bestTicks === "number" &&
    typeof value.bestSize === "number"
  );
}

const isProgram = (value: unknown) => isRecord(value) && isRecord(value.blocks);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

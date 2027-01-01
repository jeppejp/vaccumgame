import { describe, expect, it } from "vitest";
import {
  completedCount,
  hasProgress,
  keepProgram,
  newSave,
  readSave,
  recordPass,
  writeSave,
} from "./save";
import { loadSave, saveKey, storeSave } from "./storage";

const contracts = [{ id: "a" }, { id: "b" }, { id: "c" }];
const pass = (speed: boolean, tidy: boolean, ticks = 10, size = 5) => ({
  stars: { speed, tidy },
  ticks,
  size,
});

describe("progress", () => {
  it("counts completed contracts from the first", () => {
    expect(completedCount(newSave, contracts)).toBe(0);
    const one = recordPass(newSave, "a", pass(false, false));
    expect(completedCount(one, contracts)).toBe(1);
    // A gap can only come from an edited save, and must not skip contracts.
    const gap = recordPass(one, "c", pass(false, false));
    expect(completedCount(gap, contracts)).toBe(1);
    const all = recordPass(gap, "b", pass(false, false));
    expect(completedCount(all, contracts)).toBe(3);
  });

  it("collects stars and bests from different runs", () => {
    const fast = recordPass(newSave, "a", pass(true, false, 10, 9));
    const both = recordPass(fast, "a", pass(false, true, 20, 4));
    expect(both.completed.a).toEqual({
      stars: { speed: true, tidy: true },
      bestTicks: 10,
      bestSize: 4,
    });
    expect(newSave.completed).toEqual({});
  });

  it("knows whether there is anything to continue", () => {
    expect(hasProgress(newSave)).toBe(false);
    expect(hasProgress(keepProgram(newSave, "a", {}))).toBe(true);
  });
});

const played = keepProgram(recordPass(newSave, "a", pass(true, false)), "b", {
  blocks: { blocks: [{ type: "start" }] },
});

describe("reading saves", () => {
  it("reads what it wrote", () => {
    expect(readSave(writeSave(played))).toEqual(played);
  });

  // This text must keep working in every later version of the game.
  it("reads a version 1 save", () => {
    const text =
      '{"version":1,"completed":{"first-charge":{"stars":{"speed":true,"tidy":false},"bestTicks":6,"bestSize":7}},"programs":{"first-charge":{"blocks":{"blocks":{"blocks":[]}}}}}';
    expect(readSave(text)?.completed["first-charge"]?.bestTicks).toBe(6);
  });

  it.each([
    ["broken JSON", '{"version":1,'],
    ["something else", "[]"],
    ["a newer version", '{"version":2,"completed":{},"programs":{}}'],
    ["missing parts", '{"version":1,"completed":{}}'],
    [
      "a bad completion",
      '{"version":1,"completed":{"a":{"stars":{}}},"programs":{}}',
    ],
    [
      "a bad program",
      '{"version":1,"completed":{},"programs":{"a":{"blocks":3}}}',
    ],
  ])("refuses %s", (_, text) => {
    expect(readSave(text)).toBeUndefined();
  });
});

/** Enough of the browser's storage for these tests. */
function fakeStorage(values: Record<string, string> = {}) {
  const map = new Map(Object.entries(values));
  const storage = {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
  } as Storage;
  return { map, storage };
}

describe("storage", () => {
  it("stores and loads", () => {
    const { storage } = fakeStorage();
    expect(loadSave(storage)).toEqual({ save: newSave });
    expect(storeSave(storage, played)).toBe(true);
    expect(loadSave(storage)).toEqual({ save: played });
  });

  it("keeps every unreadable save", () => {
    const { map, storage } = fakeStorage({ [saveKey]: "first" });
    expect(loadSave(storage)).toEqual({ save: newSave, unreadable: "first" });
    map.set(saveKey, "second");
    loadSave(storage);
    expect([...map.values()]).toEqual(["second", "first", "second"]);
  });

  it("carries on without storage", () => {
    const broken = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("full");
      },
    } as unknown as Storage;
    for (const storage of [undefined, broken]) {
      expect(loadSave(storage)).toEqual({ save: newSave });
      expect(storeSave(storage, played)).toBe(false);
    }
  });
});

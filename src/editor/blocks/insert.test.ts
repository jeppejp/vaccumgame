import * as Blockly from "blockly/core";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { print } from "../../core/language/printer";
import "./blocks";
import { compileBlocks } from "./compile";
import { insertBlock } from "./insert";

let workspace: Blockly.Workspace;
beforeEach(() => {
  workspace = new Blockly.Workspace();
  workspace.newBlock("start");
});
afterEach(() => {
  workspace.dispose();
});

/** Adds a block as a click does, and returns it. */
function add(type: string, selected: Blockly.Block | null = null) {
  const block = workspace.newBlock(type);
  insertBlock(block, selected);
  return block;
}
/** Clicks blocks one after another; each new block becomes the selected one. */
const addAll = (...types: string[]) =>
  types.reduce<Blockly.Block | null>((last, type) => add(type, last), null);
const lines = () =>
  print(compileBlocks(workspace).program).trimEnd().split("\n");

describe("clicking statements", () => {
  it("adds to the end when nothing is selected", () => {
    add("forward");
    add("clean");
    expect(lines()).toEqual(["forward()", "clean()"]);
  });

  it("adds below the selected block and keeps what was there", () => {
    const first = add("forward");
    add("clean");
    add("repeat", first);
    expect(lines().map((line) => line.trim())).toEqual(
      expect.arrayContaining(["forward()", "clean()"]),
    );
    const repeat = first.getNextBlock();
    expect(repeat?.type).toBe("repeat");
    expect(repeat?.getNextBlock()?.type).toBe("clean");
  });

  it("adds to the top when the start block is selected", () => {
    add("clean");
    add("forward", workspace.getBlocksByType("start")[0]);
    expect(lines()).toEqual(["forward()", "clean()"]);
  });

  it("fills an empty loop, then continues inside it", () => {
    addAll("repeat", "forward", "clean");
    expect(lines()).toEqual(["repeat 4:", "    forward()", "    clean()"]);
  });

  it("goes below a selected loop that already has blocks inside", () => {
    const repeat = add("repeat");
    add("forward", repeat);
    add("clean", repeat);
    expect(lines()).toEqual(["repeat 4:", "    forward()", "clean()"]);
  });

  it("fills the else part once the first part has blocks", () => {
    const choice = add("if_else");
    add("dirt_here", choice);
    add("clean", choice);
    add("forward", choice);
    expect(lines()).toEqual([
      "if dirt_here():",
      "    clean()",
      "else:",
      "    forward()",
    ]);
  });
});

describe("clicking conditions", () => {
  it("fills the condition, then the body", () => {
    addAll("while", "not", "blocked_ahead", "forward");
    expect(lines()).toEqual(["while not blocked_ahead():", "    forward()"]);
  });

  it("fills both sides of and/or", () => {
    addAll("while", "logic", "dirt_here", "at_dock", "clean");
    expect(lines()).toEqual([
      "while dirt_here() and at_dock():",
      "    clean()",
    ]);
  });

  it("finds an empty condition when nothing is selected", () => {
    add("forward");
    add("if");
    const sensor = add("dirt_here");
    expect(sensor.getParent()?.type).toBe("if");
  });

  it("reports when there is no empty condition", () => {
    add("forward");
    const sensor = workspace.newBlock("dirt_here");
    expect(insertBlock(sensor, null)).toBe(false);
    expect(sensor.getParent()).toBeNull();
  });
});

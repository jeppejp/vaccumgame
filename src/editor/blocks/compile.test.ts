import * as Blockly from "blockly/core";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { print } from "../../core/language/printer";
import { loadoutAfter } from "../../core/progression/unlocks";
import { unlockedBlocks } from "./blocks";
import { compileBlocks } from "./compile";

interface Saved {
  type: string;
  id?: string;
  fields?: Record<string, unknown>;
  inputs?: Record<string, { block: Saved }>;
  next?: { block: Saved };
}

const block = (type: string, inputs: Record<string, Saved> = {}): Saved => ({
  type,
  inputs: Object.fromEntries(
    Object.entries(inputs).map(([name, child]) => [name, { block: child }]),
  ),
});
const repeat = (count: number, body: Saved): Saved => ({
  ...block("repeat", { BODY: body }),
  fields: { COUNT: count },
});
const logic = (operator: string, left: Saved, right: Saved): Saved => ({
  ...block("logic", { LEFT: left, RIGHT: right }),
  fields: { OPERATOR: operator },
});
/** Stacks blocks on top of each other. */
function stack(first: Saved, ...rest: Saved[]): Saved {
  const [second, ...others] = rest;
  return second
    ? { ...first, next: { block: stack(second, ...others) } }
    : first;
}

let workspace: Blockly.Workspace;
beforeEach(() => {
  workspace = new Blockly.Workspace();
});
afterEach(() => {
  workspace.dispose();
});

function compile(...topBlocks: Saved[]) {
  Blockly.serialization.workspaces.load(
    { blocks: { blocks: topBlocks } },
    workspace,
  );
  return compileBlocks(workspace);
}
const program = (...statements: Saved[]) =>
  compile(stack(block("start"), ...statements));

describe("compileBlocks", () => {
  it.each(["forward", "turn_left", "turn_right", "clean"])(
    "compiles the %s action",
    (type) => {
      expect(print(program(block(type)).program)).toBe(`${type}()\n`);
    },
  );

  it.each(["blocked_ahead", "dirt_here", "at_dock"])(
    "compiles the %s sensor",
    (type) => {
      const loop = block("while", {
        CONDITION: block(type),
        BODY: block("clean"),
      });
      expect(print(program(loop).program)).toBe(
        `while ${type}():\n    clean()\n`,
      );
    },
  );

  it("compiles nested loops in order", () => {
    const { program: compiled, issues } = program(
      repeat(2, stack(repeat(3, block("forward")), block("clean"))),
      block("turn_left"),
    );
    expect(issues).toEqual([]);
    expect(print(compiled)).toBe(
      "repeat 2:\n    repeat 3:\n        forward()\n    clean()\nturn_left()\n",
    );
  });

  it("compiles logic", () => {
    const condition = logic(
      "or",
      block("dirt_here"),
      logic(
        "and",
        block("not", { OPERAND: block("at_dock") }),
        block("blocked_ahead"),
      ),
    );
    const { program: compiled } = program(
      block("if", { CONDITION: condition, BODY: block("clean") }),
    );
    expect(print(compiled)).toBe(
      "if dirt_here() or not at_dock() and blocked_ahead():\n    clean()\n",
    );
  });

  it("turns an if alone inside else into elif", () => {
    const inner = block("if_else", {
      CONDITION: block("at_dock"),
      BODY: block("turn_left"),
      ELSE: block("forward"),
    });
    const outer = (otherwise: Saved) =>
      block("if_else", {
        CONDITION: block("dirt_here"),
        BODY: block("clean"),
        ELSE: otherwise,
      });
    expect(print(program(outer(inner)).program)).toBe(
      "if dirt_here():\n    clean()\nelif at_dock():\n    turn_left()\nelse:\n    forward()\n",
    );
    expect(
      print(program(outer(stack(inner, block("clean")))).program),
    ).toContain("else:\n    if at_dock():");
  });

  it("ignores loose blocks", () => {
    const { program: compiled, issues } = compile(
      stack(block("start"), block("clean")),
      block("forward"),
      block("while"),
    );
    expect(print(compiled)).toBe("clean()\n");
    expect(issues).toEqual([]);
  });

  it("reports empty slots and empty loops at the block", () => {
    const { issues } = program({ ...block("while"), id: "the-loop" });
    expect(issues).toEqual([
      {
        message: "this block has an empty slot.",
        location: { kind: "block", blockId: "the-loop" },
      },
      {
        message: "this block needs something inside it.",
        location: { kind: "block", blockId: "the-loop" },
      },
    ]);
  });

  it("links every node to its block", () => {
    const { program: compiled, blockIds } = program({
      ...block("clean"),
      id: "the-clean",
    });
    const [statement] = compiled.body;
    expect(statement && blockIds.get(statement.id)).toBe("the-clean");
  });
});

describe("unlockedBlocks", () => {
  it("grows with the player", () => {
    const actions = ["forward", "turn_left", "turn_right", "clean"];
    expect(unlockedBlocks(loadoutAfter(0))).toEqual(actions);
    expect(unlockedBlocks(loadoutAfter(2))).toEqual([...actions, "repeat"]);
    const afterFour = unlockedBlocks(loadoutAfter(4));
    expect(afterFour).toContain("blocked_ahead");
    expect(afterFour).not.toContain("at_dock");
    expect(unlockedBlocks(loadoutAfter(5))).toContain("at_dock");
  });
});

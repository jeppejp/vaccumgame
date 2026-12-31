import { describe, expect, it } from "vitest";
import { loadoutAfter } from "../progression/unlocks";
import type { Sensors, Value } from "./builtins";
import { compile } from "./checker";
import { execute } from "./interpreter";
import { formatIssue, ProgramError } from "./issue";

/** Runs a program with fake sensors and no room. */
function perform(source: string, sensors: Partial<Sensors> = {}) {
  const result = compile(source, loadoutAfter(10));
  if (!result.ok) throw new Error(result.issues.map(formatIssue).join("\n"));
  const actions: string[] = [];
  const logs: Value[] = [];
  let error: string | undefined;
  try {
    const program = execute(result.program, sensors as Sensors, (value) =>
      logs.push(value),
    );
    for (const { action } of program) actions.push(action);
  } catch (thrown) {
    if (!(thrown instanceof ProgramError)) throw thrown;
    error = formatIssue(thrown.issue);
  }
  return { actions, logs, error };
}

describe("control flow", () => {
  it("runs nested loops", () => {
    const source =
      "repeat 2:\n    forward()\n    repeat 2:\n        clean()\nrepeat 0:\n    turn_left()";
    expect(perform(source).actions).toEqual(
      ["forward", "clean", "clean"].concat(["forward", "clean", "clean"]),
    );
  });

  it("works out the repeat count once", () => {
    let reads = 0;
    const battery = () => {
      reads++;
      return 3;
    };
    const { actions } = perform("repeat battery():\n    clean()", { battery });
    expect(actions).toHaveLength(3);
    expect(reads).toBe(1);
  });

  it("checks a while condition before every round", () => {
    const answers = [true, true, false];
    const at_dock = () => answers.shift() ?? false;
    const { actions } = perform("while at_dock():\n    clean()", { at_dock });
    expect(actions).toHaveLength(2);
  });

  it.each([
    [true, true, ["forward"]],
    [false, true, ["clean"]],
    [false, false, ["turn_left"]],
  ])("takes the first true branch (%s, %s)", (first, second, expected) => {
    const source =
      "if at_dock():\n    forward()\nelif dirt_here():\n    clean()\nelse:\n    turn_left()";
    const sensors = { at_dock: () => first, dirt_here: () => second };
    expect(perform(source, sensors).actions).toEqual(expected);
  });

  it("evaluates logic, skipping what does not matter", () => {
    const dirt_here = () => {
      throw new Error("Should not be read");
    };
    const source =
      "log(False and dirt_here())\nlog(True or dirt_here())\nlog(not True)\nlog(True and False or True)";
    expect(perform(source, { dirt_here }).logs).toEqual([
      false,
      true,
      false,
      true,
    ]);
  });
});

describe("run errors", () => {
  it.each([
    ["if 3:\n    clean()", "Line 1: `if` needs True or False, but got 3."],
    [
      "if False:\n    clean()\nelif 1:\n    clean()",
      "Line 3: `elif` needs True or False, but got 1.",
    ],
    ["log(not 2)", "Line 1: `not` needs True or False, but got 2."],
    ["log(True and 2)", "Line 1: `and` needs True or False, but got 2."],
  ])("explains %j", (source, message) => {
    expect(perform(source).error).toBe(message);
  });

  it("rejects a negative repeat count", () => {
    const result = perform("repeat battery():\n    clean()", {
      battery: () => -1,
    });
    expect(result.error).toBe("Line 1: `repeat` can't run -1 times.");
  });
});

describe("compute limits", () => {
  const stuck = (line: number) =>
    `Line ${line}: this loop kept going without moving the robot.`;

  it("points at an endless loop", () => {
    expect(perform("while True:\n    log(1)").error).toBe(stuck(1));
  });

  it("points at the inner loop when only that one is stuck", () => {
    const source =
      "while True:\n    forward()\n    while True:\n        log(1)";
    expect(perform(source)).toMatchObject({
      actions: ["forward"],
      error: stuck(3),
    });
  });

  it("points at the outer loop when the inner one ends", () => {
    const source = "while True:\n    repeat 5:\n        log(1)";
    expect(perform(source).error).toBe(stuck(1));
  });

  it("allows plenty of thinking between actions", () => {
    const source = "repeat 5:\n    repeat 3000:\n        log(1)\n    forward()";
    expect(perform(source)).toMatchObject({ error: undefined });
  });

  it("limits the whole run", () => {
    const source =
      "while True:\n    repeat 3000:\n        log(1)\n    forward()";
    expect(perform(source).error).toContain("too much thinking for one run.");
  });
});

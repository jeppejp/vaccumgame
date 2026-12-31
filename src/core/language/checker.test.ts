import { describe, expect, it } from "vitest";
import { loadoutAfter } from "../progression/unlocks";
import { compile } from "./checker";
import { formatIssue } from "./issue";

function issuesIn(source: string, contractsCompleted: number): string[] {
  const result = compile(source, loadoutAfter(contractsCompleted));
  return result.ok ? [] : result.issues.map(formatIssue);
}

describe("check", () => {
  it.each([
    ["repeat 2:\n    clean()", 1, 2, "`repeat` needs firmware 1.1."],
    ["if True:\n    clean()", 3, 4, "`if` needs firmware 1.2."],
    ["while True:\n    clean()", 3, 4, "`while` needs firmware 1.2."],
    ["wait()", 5, 6, "`wait()` needs firmware 2.0."],
    ["log(1)", 5, 6, "`log()` needs firmware 2.0."],
    ["blocked_ahead()", 3, 4, "`blocked_ahead()` needs the Bump sensor."],
    ["at_dock()", 4, 5, "`at_dock()` needs the Dock sensor."],
    ["battery()", 5, 6, "`battery()` needs the Battery gauge."],
    ["heading()", 9, 10, "`heading()` needs the Position tracker."],
  ])("locks %j until it is unlocked", (source, before, after, message) => {
    expect(issuesIn(source, before)).toEqual([
      `Line 1: ${message} Complete contract ${after} to unlock it.`,
    ]);
    expect(issuesIn(source, after)).toEqual([]);
  });

  it("suggests a name for a typing mistake", () => {
    expect(issuesIn("foward()", 0)).toEqual([
      "Line 1: I don't know `foward`. Did you mean `forward`?",
    ]);
    expect(issuesIn("dance()", 0)).toEqual(["Line 1: I don't know `dance`."]);
  });

  it("checks the number of values passed", () => {
    expect(issuesIn("forward(3)", 10)).toEqual([
      "Line 1: `forward()` works with nothing between the parentheses.",
    ]);
    expect(issuesIn("log()", 10)).toEqual([
      "Line 1: `log()` needs exactly one value between the parentheses.",
    ]);
  });

  it("does not let an action be used as a value", () => {
    expect(issuesIn("if forward():\n    clean()", 10)).toEqual([
      "Line 1: `forward()` does something, but has no value to use here.",
    ]);
  });

  it("looks inside every kind of block and expression", () => {
    const source = `if a() and not b():
    c()
elif d():
    e()
else:
    repeat 2:
        while g():
            h()
`;
    const names = issuesIn(source, 10).map(
      (issue) => /`(\w)`/.exec(issue)?.[1],
    );
    expect(names).toEqual(["a", "b", "c", "d", "e", "g", "h"]);
  });
});

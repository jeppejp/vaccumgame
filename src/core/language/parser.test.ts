import { describe, expect, it } from "vitest";
import { formatIssue } from "./issue";
import { parse } from "./parser";
import { print } from "./printer";

function issuesIn(source: string): string[] {
  const result = parse(source);
  return result.ok ? [] : result.issues.map(formatIssue);
}

/** The program without IDs and locations, for comparing structure. */
function shape(source: string): unknown {
  const result = parse(source);
  if (!result.ok) throw new Error(result.issues.map(formatIssue).join("\n"));
  return JSON.parse(
    JSON.stringify(result.program, (key, value: unknown) =>
      key === "id" || key === "location" ? undefined : value,
    ),
  );
}

describe("parse", () => {
  it("builds nested statements with locations", () => {
    const result = parse("repeat 2:\n    forward()\nclean()\n");
    expect(result).toMatchObject({
      ok: true,
      program: {
        body: [
          {
            type: "repeat",
            count: { type: "number", value: 2 },
            body: [
              {
                type: "call-statement",
                call: { name: "forward" },
                location: { kind: "text", line: 2, column: 5, length: 7 },
              },
            ],
          },
          { type: "call-statement", call: { name: "clean" } },
        ],
      },
    });
  });

  it("gives every node its own ID", () => {
    const result = parse(
      "if not a() and b():\n    c()\nelif True:\n    d()\nelse:\n    e(1)\n",
    );
    // Calls must be known only to the checker, so made-up names are fine here.
    const ids: number[] = [];
    JSON.stringify(result, (key, value: unknown) => {
      if (key === "id") ids.push(value as number);
      return value;
    });
    expect(ids.length).toBeGreaterThan(10);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("ignores comments, blank lines and Windows line endings", () => {
    expect(
      shape("# start\r\n\r\nrepeat 2:  # twice\r\n\r\n  # odd\r\n    clean()"),
    ).toEqual(shape("repeat 2:\n    clean()\n"));
  });

  it("accepts an empty program", () => {
    expect(shape("")).toEqual({ body: [] });
  });

  it("treats a tab as one level", () => {
    expect(shape("repeat 2:\n\tclean()")).toEqual(
      shape("repeat 2:\n    clean()"),
    );
  });

  it("applies not, and, or in that order of tightness", () => {
    expect(shape("while a() or b() and not c():\n    d()")).toEqual(
      shape("while a() or (b() and (not c())):\n    d()"),
    );
    expect(shape("while (a() or b()) and c():\n    d()")).not.toEqual(
      shape("while a() or b() and c():\n    d()"),
    );
  });
});

describe("parse errors", () => {
  it.each([
    ["while at_dock()\n    clean()", "Line 1: `while` needs a `:` at the end."],
    [
      "repeat 2:\nclean()",
      "Line 1: `repeat` needs at least one indented line below it.",
    ],
    [
      "repeat 2: clean()",
      "Line 1: put what `repeat` controls on the next line, indented.",
    ],
    ["repeat :\n    clean()", "Line 1: a value is missing here."],
    [
      "clean()\n    clean()",
      "Line 2: this line is indented, but nothing above it needs that.",
    ],
    ["repeat 2:\n  clean()", "Line 2: indent with four spaces for each level."],
    ["repeat 2:\n        clean()", "Line 2: this line is indented too far."],
    [
      "else:\n    clean()",
      "Line 1: `else` needs an `if` before it, indented the same.",
    ],
    ["clean", "Line 1: `clean` needs parentheses: `clean()`."],
    ["clean(", "Line 1: a value is missing here."],
    ["log(1", "Line 1: a `)` is missing here."],
    ["clean() clean()", "Line 1: I didn't expect `clean` here."],
    [
      "whlie at_dock():\n    clean()",
      "Line 1: I don't know `whlie`. Did you mean `while`?",
    ],
    [
      "while true:\n    clean()",
      "Line 1: I don't know `true`. Did you mean `True`?",
    ],
    ["repeat 1.5:\n    clean()", "Line 1: only whole numbers work here."],
    [
      "repeat 99999999999999999999:\n    clean()",
      "Line 1: this number is too big.",
    ],
    ["clean()!", "Line 1: I don't understand `!`."],
    ["5", "Line 1: I expected an instruction here, such as `forward()`."],
    [
      "def go():\n    clean()",
      "Line 1: `def` needs firmware 2.1. Complete contract 8 to unlock it.",
    ],
    [
      "steps = 1",
      "Line 1: `=` needs firmware 2.0. Complete contract 6 to unlock it.",
    ],
    [
      "while battery() > 5:\n    clean()",
      "Line 1: `>` needs firmware 2.0. Complete contract 6 to unlock it.",
    ],
  ])("explains %j", (source, message) => {
    expect(issuesIn(source)).toEqual([message]);
  });

  it("reports several problems, in order", () => {
    expect(
      issuesIn("clean\nrepeat 2\n    turn_left\nfor x in y:\n    5\nclean()"),
    ).toEqual([
      "Line 1: `clean` needs parentheses: `clean()`.",
      "Line 2: `repeat` needs a `:` at the end.",
      "Line 3: `turn_left` needs parentheses: `turn_left()`.",
      "Line 4: `for` needs firmware 3.0. Complete contract 10 to unlock it.",
      "Line 5: I expected an instruction here, such as `forward()`.",
    ]);
  });

  it("survives extreme nesting", () => {
    const source = `while ${"(".repeat(50_000)}`;
    expect(issuesIn(source)).toEqual(["Line 1: this is nested too deeply."]);
  });
});

describe("print", () => {
  const programs = [
    "",
    "forward()\nclean()\n",
    "repeat 3:\n    repeat 2:\n        forward()\n    clean()\n",
    "if a():\n    b()\nelif not c():\n    d()\nelif True:\n    e()\nelse:\n    f()\n",
    "if a():\n    if b():\n        c()\nelse:\n    d()\n",
    "while (a() or b()) and not (c() and d()):\n    log(1)\n",
    "while a() and (b() and c()) or (d() or False):\n    e(1, x())\n",
    "while not not a():\n    b()\n",
  ];

  it.each(programs)("parses back to the same program: %j", (source) => {
    const result = parse(source);
    if (!result.ok) throw new Error("Expected a valid program");
    const printed = print(result.program);
    expect(printed).toBe(source);
    expect(shape(printed)).toEqual(shape(source));
  });

  it("removes only unneeded parentheses", () => {
    const result = parse("while ((a())) and (not (b())):\n    c()");
    if (!result.ok) throw new Error("Expected a valid program");
    expect(print(result.program)).toBe("while a() and not b():\n    c()\n");
  });
});

import type { Expression, Program, Statement } from "./ast";

/** Turns a program into text that parses back to the same program. */
export function print(program: Program): string {
  return printStatements(program.body, 0);
}

function printStatements(statements: Statement[], level: number): string {
  return statements
    .map((statement) => printStatement(statement, level))
    .join("");
}

function printStatement(statement: Statement, level: number): string {
  const margin = "    ".repeat(level);
  const block = (header: string, body: Statement[]) =>
    `${margin}${header}:\n${printStatements(body, level + 1)}`;

  switch (statement.type) {
    case "call-statement":
      return `${margin}${printExpression(statement.call)}\n`;
    case "repeat":
      return block(
        `repeat ${printExpression(statement.count)}`,
        statement.body,
      );
    case "while":
      return block(
        `while ${printExpression(statement.condition)}`,
        statement.body,
      );
    case "if": {
      const branches = statement.branches.map(({ condition, body }, index) =>
        block(
          `${index === 0 ? "if" : "elif"} ${printExpression(condition)}`,
          body,
        ),
      );
      const { otherwise } = statement;
      return branches.join("") + (otherwise ? block("else", otherwise) : "");
    }
  }
}

const loosest = 1;
const tightest = 4;

function precedence(expression: Expression): number {
  if (expression.type === "logic") return expression.operator === "or" ? 1 : 2;
  return expression.type === "not" ? 3 : tightest;
}

function printExpression(expression: Expression, minimum = loosest): string {
  const own = precedence(expression);
  const text = printBare(expression, own);
  return own < minimum ? `(${text})` : text;
}

function printBare(expression: Expression, own: number): string {
  switch (expression.type) {
    case "number":
      return String(expression.value);
    case "boolean":
      return expression.value ? "True" : "False";
    case "call": {
      const args = expression.args.map((arg) => printExpression(arg));
      return `${expression.name}(${args.join(", ")})`;
    }
    case "not":
      return `not ${printExpression(expression.operand, own)}`;
    case "logic": {
      // The right side binds tighter because operators group to the left.
      const left = printExpression(expression.left, own);
      const right = printExpression(expression.right, own + 1);
      return `${left} ${expression.operator} ${right}`;
    }
  }
}

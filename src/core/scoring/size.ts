import type { Program, Statement } from "../language/ast";

/** Counts statements. `else` is free, and so are expressions. */
export function programSize(program: Program): number {
  return sizeOf(program.body);
}

function sizeOf(statements: Statement[]): number {
  return statements.reduce((total, statement) => {
    switch (statement.type) {
      case "call-statement":
        return total + 1;
      case "repeat":
      case "while":
        return total + 1 + sizeOf(statement.body);
      case "if": {
        const branches = statement.branches.map(({ body }) => 1 + sizeOf(body));
        const otherwise = sizeOf(statement.otherwise ?? []);
        return branches.reduce((sum, size) => sum + size, total + otherwise);
      }
    }
  }, 0);
}

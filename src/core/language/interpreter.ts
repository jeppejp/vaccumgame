import type { Expression, Location, Program, Statement } from "./ast";
import { type Action, builtins, type Sensors, type Value } from "./builtins";
import { ProgramError } from "./issue";

export const maxStepsBetweenActions = 10_000;
export const maxStepsPerRun = 1_000_000;

export interface ActionRequest {
  action: Action;
  /** The statement that asked for the action. */
  nodeId: number;
}

interface ActiveLoop {
  location: Location;
  /** Rounds started since the last action. */
  idleRounds: number;
}

/**
 * Runs a checked program, pausing at every action. The caller performs the
 * action before continuing. Throws ProgramError if the program goes wrong.
 */
export function* execute(
  program: Program,
  sensors: Sensors,
  log: (value: Value) => void,
): Generator<ActionRequest, void, void> {
  let idleSteps = 0;
  let totalSteps = 0;
  const loops: ActiveLoop[] = [];

  function step(location: Location): void {
    idleSteps++;
    totalSteps++;
    if (idleSteps > maxStepsBetweenActions) {
      // Blame the outermost loop that keeps going round, else the innermost.
      const loop = loops.find((l) => l.idleRounds > 2) ?? loops.at(-1);
      throw loop
        ? failure(
            "this loop kept going without moving the robot.",
            loop.location,
          )
        : failure(
            "the program ran too long without moving the robot.",
            location,
          );
    }
    if (totalSteps > maxStepsPerRun) {
      throw failure("the program did too much thinking for one run.", location);
    }
  }

  function* runBlock(
    statements: Statement[],
  ): Generator<ActionRequest, void, void> {
    for (const statement of statements) yield* runStatement(statement);
  }

  function* runLoop(
    location: Location,
    body: Statement[],
    keepGoing: () => boolean,
  ): Generator<ActionRequest, void, void> {
    const loop: ActiveLoop = { location, idleRounds: 0 };
    loops.push(loop);
    while (keepGoing()) {
      loop.idleRounds++;
      yield* runBlock(body);
    }
    loops.pop();
  }

  function* runStatement(
    statement: Statement,
  ): Generator<ActionRequest, void, void> {
    step(statement.location);
    switch (statement.type) {
      case "call-statement": {
        const { call } = statement;
        const builtin = builtins.get(call.name);
        if (builtin?.kind === "action") {
          yield { action: builtin.action, nodeId: statement.id };
          idleSteps = 0;
          for (const loop of loops) loop.idleRounds = 0;
        } else if (builtin?.kind === "log") {
          for (const arg of call.args) log(evaluate(arg));
        } else {
          evaluate(call);
        }
        break;
      }
      case "repeat": {
        const count = evaluate(statement.count);
        if (typeof count !== "number") {
          throw failure(
            `\`repeat\` needs a number, but got ${show(count)}.`,
            statement.count.location,
          );
        }
        if (count < 0) {
          throw failure(
            `\`repeat\` can't run ${count} times.`,
            statement.count.location,
          );
        }
        let round = 0;
        yield* runLoop(
          statement.location,
          statement.body,
          () => round++ < count,
        );
        break;
      }
      case "while":
        yield* runLoop(statement.location, statement.body, () =>
          evaluateCondition(statement.condition, "while"),
        );
        break;
      case "if": {
        const branch = statement.branches.find(({ condition }, index) =>
          evaluateCondition(condition, index === 0 ? "if" : "elif"),
        );
        yield* runBlock(branch?.body ?? statement.otherwise ?? []);
        break;
      }
    }
  }

  function evaluateCondition(expression: Expression, user: string): boolean {
    const value = evaluate(expression);
    if (typeof value === "boolean") return value;
    throw failure(
      `\`${user}\` needs True or False, but got ${show(value)}.`,
      expression.location,
    );
  }

  function evaluate(expression: Expression): Value {
    step(expression.location);
    switch (expression.type) {
      case "number":
      case "boolean":
        return expression.value;
      case "not":
        return !evaluateCondition(expression.operand, "not");
      case "logic": {
        const { operator, left, right } = expression;
        const first = evaluateCondition(left, operator);
        // Skip the right side when the left side settles the answer.
        return first === (operator === "or")
          ? first
          : evaluateCondition(right, operator);
      }
      case "call": {
        const builtin = builtins.get(expression.name);
        if (builtin?.kind !== "sensor") {
          throw new Error(
            `Unchecked program uses ${expression.name} as a value`,
          );
        }
        return sensors[builtin.sensor]();
      }
    }
  }

  yield* runBlock(program.body);
}

function failure(message: string, location: Location): ProgramError {
  return new ProgramError({ message, location });
}

function show(value: Value): string {
  if (typeof value === "number") return String(value);
  return value ? "True" : "False";
}

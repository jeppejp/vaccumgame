import {
  type Firmware,
  firmwareNeeded,
  hardwareNeeded,
  hasFirmware,
  type Loadout,
} from "../progression/unlocks";
import type { Call, Expression, Location, Program, Statement } from "./ast";
import { builtins } from "./builtins";
import type { Issue } from "./issue";
import { type ParseResult, parse } from "./parser";
import { unknownName } from "./suggest";

/** Finds problems that do not need a run: locked features and wrong calls. */
export function check(program: Program, loadout: Loadout): Issue[] {
  const issues: Issue[] = [];
  const report = (message: string, location: Location) =>
    issues.push({ message, location });

  function requireFirmware(
    feature: string,
    firmware: Firmware,
    location: Location,
  ) {
    if (!hasFirmware(loadout, firmware)) {
      report(firmwareNeeded(feature, firmware), location);
    }
  }

  function checkStatement(statement: Statement): void {
    switch (statement.type) {
      case "call-statement":
        checkCall(statement.call, false);
        break;
      case "repeat":
        requireFirmware("repeat", "1.1", statement.location);
        checkExpression(statement.count);
        statement.body.forEach(checkStatement);
        break;
      case "while":
        requireFirmware("while", "1.2", statement.location);
        checkExpression(statement.condition);
        statement.body.forEach(checkStatement);
        break;
      case "if":
        requireFirmware("if", "1.2", statement.location);
        for (const branch of statement.branches) {
          checkExpression(branch.condition);
          branch.body.forEach(checkStatement);
        }
        statement.otherwise?.forEach(checkStatement);
        break;
    }
  }

  function checkExpression(expression: Expression): void {
    switch (expression.type) {
      case "number":
      case "boolean":
        break;
      case "call":
        checkCall(expression, true);
        break;
      case "not":
        requireFirmware("not", "1.2", expression.location);
        checkExpression(expression.operand);
        break;
      case "logic":
        requireFirmware(expression.operator, "1.2", expression.location);
        checkExpression(expression.left);
        checkExpression(expression.right);
        break;
    }
  }

  function checkCall(call: Call, usedAsValue: boolean): void {
    const { name, args, location } = call;
    args.forEach(checkExpression);
    const builtin = builtins.get(name);
    if (!builtin) {
      report(unknownName(name, builtins.keys()), location);
      return;
    }
    if (builtin.kind === "sensor") {
      if (!loadout.hardware.has(builtin.hardware)) {
        report(hardwareNeeded(`${name}()`, builtin.hardware), location);
        return;
      }
    } else if (!hasFirmware(loadout, builtin.firmware)) {
      report(firmwareNeeded(`${name}()`, builtin.firmware), location);
      return;
    }
    if (args.length !== builtin.parameters) {
      report(
        builtin.parameters === 0
          ? `\`${name}()\` works with nothing between the parentheses.`
          : `\`${name}()\` needs exactly one value between the parentheses.`,
        location,
      );
    } else if (usedAsValue && builtin.kind !== "sensor") {
      report(
        `\`${name}()\` does something, but has no value to use here.`,
        location,
      );
    }
  }

  program.body.forEach(checkStatement);
  return issues;
}

/** Parses and checks a text program. */
export function compile(source: string, loadout: Loadout): ParseResult {
  const result = parse(source);
  if (!result.ok) return result;
  const issues = check(result.program, loadout);
  return issues.length === 0 ? result : { ok: false, issues };
}

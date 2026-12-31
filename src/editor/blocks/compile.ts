import type * as Blockly from "blockly/core";
import type {
  Branch,
  Expression,
  Location,
  Program,
  Statement,
} from "../../core/language/ast";
import type { Issue } from "../../core/language/issue";

export interface CompiledBlocks {
  program: Program;
  /** Problems that only blocks can have, such as an empty slot. */
  issues: Issue[];
  /** The block each AST node came from. */
  blockIds: ReadonlyMap<number, string>;
}

/** Compiles the stack under the start block. Loose blocks are ignored. */
export function compileBlocks(workspace: Blockly.Workspace): CompiledBlocks {
  const issues: Issue[] = [];
  const blockIds = new Map<number, string>();

  function node(block: Blockly.Block): { id: number; location: Location } {
    const id = blockIds.size + 1;
    blockIds.set(id, block.id);
    return { id, location: { kind: "block", blockId: block.id } };
  }

  function statements(first: Blockly.Block | null): Statement[] {
    const result: Statement[] = [];
    for (let block = first; block; block = block.getNextBlock()) {
      result.push(statement(block));
    }
    return result;
  }

  function inside(block: Blockly.Block, input: string): Statement[] {
    const result = statements(block.getInputTargetBlock(input));
    if (result.length === 0) {
      issues.push({
        message: "this block needs something inside it.",
        location: { kind: "block", blockId: block.id },
      });
    }
    return result;
  }

  function statement(block: Blockly.Block): Statement {
    switch (block.type) {
      case "repeat": {
        const value = Number(block.getFieldValue("COUNT"));
        return {
          type: "repeat",
          ...node(block),
          count: { type: "number", ...node(block), value },
          body: inside(block, "BODY"),
        };
      }
      case "while":
        return {
          type: "while",
          ...node(block),
          condition: value(block, "CONDITION"),
          body: inside(block, "BODY"),
        };
      case "if":
        return { type: "if", ...node(block), branches: [branch(block)] };
      case "if_else": {
        const base = {
          type: "if" as const,
          ...node(block),
          branches: [branch(block)],
        };
        const otherwise = inside(block, "ELSE");
        const [only] = otherwise;
        // An `if` alone inside `else` is what text calls `elif`.
        if (only?.type === "if" && otherwise.length === 1) {
          const branches = [...base.branches, ...only.branches];
          return only.otherwise
            ? { ...base, branches, otherwise: only.otherwise }
            : { ...base, branches };
        }
        return { ...base, otherwise };
      }
      default:
        return {
          type: "call-statement",
          ...node(block),
          call: { type: "call", ...node(block), name: block.type, args: [] },
        };
    }
  }

  function branch(block: Blockly.Block): Branch {
    return {
      ...node(block),
      condition: value(block, "CONDITION"),
      body: inside(block, "BODY"),
    };
  }

  function value(parent: Blockly.Block, input: string): Expression {
    const block = parent.getInputTargetBlock(input);
    if (!block) {
      issues.push({
        message: "this block has an empty slot.",
        location: { kind: "block", blockId: parent.id },
      });
      return { type: "boolean", ...node(parent), value: false };
    }
    switch (block.type) {
      case "not":
        return {
          type: "not",
          ...node(block),
          operand: value(block, "OPERAND"),
        };
      case "logic":
        return {
          type: "logic",
          ...node(block),
          operator: block.getFieldValue("OPERATOR") === "or" ? "or" : "and",
          left: value(block, "LEFT"),
          right: value(block, "RIGHT"),
        };
      default:
        return { type: "call", ...node(block), name: block.type, args: [] };
    }
  }

  const start = workspace.getBlocksByType("start")[0];
  const program = { body: statements(start?.getNextBlock() ?? null) };
  return { program, issues, blockIds };
}

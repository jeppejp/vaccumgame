/** Where a node came from, for highlighting and error messages. */
export type Location =
  | { kind: "text"; line: number; column: number; length: number }
  | { kind: "block"; blockId: string };

interface Node {
  /** Unique within one program. */
  id: number;
  location: Location;
}

export interface Program {
  body: Statement[];
}

export type Statement = CallStatement | Repeat | While | If;

export interface CallStatement extends Node {
  type: "call-statement";
  call: Call;
}

export interface Repeat extends Node {
  type: "repeat";
  count: Expression;
  body: Statement[];
}

export interface While extends Node {
  type: "while";
  condition: Expression;
  body: Statement[];
}

export interface If extends Node {
  type: "if";
  /** The `if` branch, followed by any `elif` branches. */
  branches: Branch[];
  otherwise?: Statement[];
}

export interface Branch extends Node {
  condition: Expression;
  body: Statement[];
}

export type Expression = NumberLiteral | BooleanLiteral | Call | Not | Logic;

export interface NumberLiteral extends Node {
  type: "number";
  value: number;
}

export interface BooleanLiteral extends Node {
  type: "boolean";
  value: boolean;
}

export interface Call extends Node {
  type: "call";
  name: string;
  args: Expression[];
}

export interface Not extends Node {
  type: "not";
  operand: Expression;
}

export interface Logic extends Node {
  type: "logic";
  operator: "and" | "or";
  left: Expression;
  right: Expression;
}

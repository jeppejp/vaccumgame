import { type Firmware, firmwareNeeded } from "../progression/unlocks";
import type {
  Branch,
  Call,
  Expression,
  Location,
  Program,
  Statement,
} from "./ast";
import { builtins } from "./builtins";
import { type Issue, ProgramError } from "./issue";
import { unknownName } from "./suggest";
import { keywords, type Token, tokenize } from "./tokenizer";

export type ParseResult =
  { ok: true; program: Program } | { ok: false; issues: Issue[] };

/** Words and symbols that the parser recognises but does not support yet. */
const laterFirmware: ReadonlyMap<string, Firmware> = new Map([
  ["break", "2.0"],
  ["continue", "2.0"],
  ["def", "2.1"],
  ["return", "2.1"],
  ["for", "3.0"],
  ["[", "3.0"],
  ...["=", "==", "!=", "<", "<=", ">", ">=", "+", "-", "*", "//", "%"].map(
    (symbol) => [symbol, "2.0"] as const,
  ),
]);

/** Keeps extreme nesting from overflowing the call stack. */
const maxDepth = 100;

export function parse(source: string): ParseResult {
  const { tokens, issues } = tokenize(source);
  const parser = new Parser(tokens, issues);
  const program = parser.parseProgram();
  if (parser.issues.length === 0) return { ok: true, program };
  const line = ({ location }: Issue) =>
    location.kind === "text" ? location.line : 0;
  return { ok: false, issues: parser.issues.sort((a, b) => line(a) - line(b)) };
}

class Parser {
  private position = 0;
  private nextId = 1;
  private depth = 0;

  constructor(
    private readonly tokens: Token[],
    readonly issues: Issue[],
  ) {}

  parseProgram(): Program {
    return { body: this.parseStatements("end") };
  }

  // Statements

  private parseStatements(until: "end" | "dedent"): Statement[] {
    const statements: Statement[] = [];
    while (this.peek().kind !== until) {
      try {
        statements.push(this.parseStatement());
      } catch (error) {
        if (!(error instanceof ProgramError)) throw error;
        this.report(error.issue);
        this.skipStatement();
      }
    }
    return statements;
  }

  /** After an error, moves past the line and checks any block below it. */
  private skipStatement(): void {
    while (this.peek().kind !== "newline") {
      if (this.peek().kind === "end") return;
      this.advance();
    }
    this.advance();
    if (this.peek().kind === "indent") {
      this.advance();
      this.parseStatements("dedent");
      this.advance();
    }
  }

  private parseStatement(): Statement {
    const token = this.peek();
    if (token.kind === "indent") {
      this.advance();
      this.fail("this line is indented, but nothing above it needs that.");
    }
    if (token.kind === "keyword") {
      switch (token.text) {
        case "repeat": {
          const { value, body } = this.parseCompound();
          return { type: "repeat", ...this.node(token), count: value, body };
        }
        case "while": {
          const { value, body } = this.parseCompound();
          return { type: "while", ...this.node(token), condition: value, body };
        }
        case "if":
          return this.parseIf();
        case "elif":
        case "else":
          this.fail(
            `\`${token.text}\` needs an \`if\` before it, indented the same.`,
          );
      }
      this.failIfLater(token);
    }
    if (token.kind === "name") {
      const next = this.peek(1);
      if (next.text === "=") this.failIfLater(next);
      if (next.kind === "name" || next.kind === "keyword") {
        this.fail(unknownName(token.text, keywords));
      }
      const call = this.parseName();
      this.endLine();
      return { type: "call-statement", ...this.node(token), call };
    }
    this.fail("I expected an instruction here, such as `forward()`.");
  }

  private parseIf(): Statement {
    const first = this.peek();
    const branches: Branch[] = [];
    let token = first;
    do {
      const { value, body } = this.parseCompound();
      branches.push({ ...this.node(token), condition: value, body });
      token = this.peek();
    } while (token.kind === "keyword" && token.text === "elif");

    const statement = { type: "if" as const, ...this.node(first), branches };
    if (token.kind !== "keyword" || token.text !== "else") return statement;
    this.advance();
    return { ...statement, otherwise: this.parseBlock(token) };
  }

  /** Parses a keyword, its expression, and the block below. */
  private parseCompound(): { value: Expression; body: Statement[] } {
    const keyword = this.advance();
    const value = this.parseExpression();
    return { value, body: this.parseBlock(keyword) };
  }

  private parseBlock(keyword: Token): Statement[] {
    const name = keyword.text;
    if (this.peek().text === ":") {
      this.advance();
      if (this.peek().kind !== "newline") {
        this.fail(`put what \`${name}\` controls on the next line, indented.`);
      }
    } else if (this.peek().kind === "newline") {
      // Carry on, so problems inside the block are found too.
      this.report(this.issue(`\`${name}\` needs a \`:\` at the end.`, keyword));
    } else {
      this.failUnexpected();
    }
    this.advance();
    if (this.peek().kind !== "indent") {
      this.report(
        this.issue(
          `\`${name}\` needs at least one indented line below it.`,
          keyword,
        ),
      );
      return [];
    }
    this.advance();
    const body = this.nested(keyword, () => this.parseStatements("dedent"));
    this.advance();
    return body;
  }

  private endLine(): void {
    if (this.peek().kind !== "newline") this.failUnexpected();
    this.advance();
  }

  // Expressions

  private parseExpression(): Expression {
    let left = this.parseAnd();
    while (this.peek().text === "or") {
      const token = this.advance();
      const right = this.parseAnd();
      left = {
        type: "logic",
        ...this.node(token),
        operator: "or",
        left,
        right,
      };
    }
    return left;
  }

  private parseAnd(): Expression {
    let left = this.parseNot();
    while (this.peek().text === "and") {
      const token = this.advance();
      const right = this.parseNot();
      left = {
        type: "logic",
        ...this.node(token),
        operator: "and",
        left,
        right,
      };
    }
    return left;
  }

  private parseNot(): Expression {
    const token = this.peek();
    return this.nested(token, () => {
      if (token.text !== "not") return this.parseAtom();
      this.advance();
      return { type: "not", ...this.node(token), operand: this.parseNot() };
    });
  }

  private parseAtom(): Expression {
    const token = this.peek();
    let atom: Expression;
    if (token.kind === "number") {
      this.advance();
      atom = { type: "number", ...this.node(token), value: Number(token.text) };
    } else if (token.text === "True" || token.text === "False") {
      this.advance();
      const value = token.text === "True";
      atom = { type: "boolean", ...this.node(token), value };
    } else if (token.kind === "name") {
      atom = this.parseName();
    } else if (token.text === "(") {
      this.advance();
      atom = this.parseExpression();
      this.expectClosing();
    } else {
      this.failIfLater(token);
      this.fail("a value is missing here.");
    }
    this.failIfLater(this.peek());
    return atom;
  }

  /** Parses a name, which for now must be a call. */
  private parseName(): Call {
    const token = this.peek();
    if (this.peek(1).text !== "(") {
      this.fail(
        builtins.has(token.text)
          ? `\`${token.text}\` needs parentheses: \`${token.text}()\`.`
          : unknownName(token.text, [...builtins.keys(), "True", "False"]),
      );
    }
    this.advance();
    this.advance();
    const args: Expression[] = [];
    if (this.peek().text !== ")") {
      args.push(this.parseExpression());
      while (this.peek().text === ",") {
        this.advance();
        args.push(this.parseExpression());
      }
    }
    this.expectClosing();
    return { type: "call", ...this.node(token), name: token.text, args };
  }

  private expectClosing(): void {
    if (this.peek().kind === "newline") this.fail("a `)` is missing here.");
    if (this.peek().text !== ")") this.failUnexpected();
    this.advance();
  }

  // Helpers

  private peek(offset = 0): Token {
    const last = this.tokens.length - 1;
    const token = this.tokens[Math.min(this.position + offset, last)];
    if (!token) throw new Error("The tokenizer always adds an end token");
    return token;
  }

  private advance(): Token {
    const token = this.peek();
    this.position++;
    return token;
  }

  private nested<T>(token: Token, parsePart: () => T): T {
    if (this.depth >= maxDepth) {
      this.fail("this is nested too deeply.", token);
    }
    this.depth++;
    try {
      return parsePart();
    } finally {
      this.depth--;
    }
  }

  private node(token: Token): { id: number; location: Location } {
    return { id: this.nextId++, location: locate(token) };
  }

  private issue(message: string, token: Token): Issue {
    return { message, location: locate(token) };
  }

  /** Records at most one issue per line, since later ones are often noise. */
  private report(issue: Issue): void {
    const line = (location: Location) =>
      location.kind === "text" ? location.line : 0;
    const known = this.issues.some(
      (other) => line(other.location) === line(issue.location),
    );
    if (!known) this.issues.push(issue);
  }

  private fail(message: string, token = this.peek()): never {
    throw new ProgramError(this.issue(message, token));
  }

  private failUnexpected(): never {
    this.failIfLater(this.peek());
    this.fail(`I didn't expect \`${this.peek().text}\` here.`);
  }

  private failIfLater(token: Token): void {
    const firmware = laterFirmware.get(token.text);
    if (firmware) this.fail(firmwareNeeded(token.text, firmware), token);
  }
}

function locate(token: Token): Location {
  return {
    kind: "text",
    line: token.line,
    column: token.column,
    length: Math.max(token.text.length, 1),
  };
}

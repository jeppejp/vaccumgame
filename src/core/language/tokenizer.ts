import type { Issue } from "./issue";

export type TokenKind =
  | "name"
  | "keyword"
  | "number"
  | "symbol"
  | "newline"
  | "indent"
  | "dedent"
  | "end";

export interface Token {
  kind: TokenKind;
  text: string;
  line: number;
  column: number;
}

/** Includes words from later firmware, so they get a helpful message. */
export const keywords: ReadonlySet<string> = new Set([
  "repeat",
  "while",
  "if",
  "elif",
  "else",
  "not",
  "and",
  "or",
  "True",
  "False",
  "break",
  "continue",
  "def",
  "return",
  "for",
  "in",
]);

const indentSize = 4;
const tokenPattern =
  /(?<space>[ \t]+)|(?<comment>#.*)|(?<decimal>\d+\.\d*)|(?<number>\d+)|(?<name>[A-Za-z_]\w*)|(?<symbol>==|!=|<=|>=|\/\/|[()[\]:,=<>+\-*%])|(?<unknown>.)/gu;

export function tokenize(source: string): { tokens: Token[]; issues: Issue[] } {
  const tokens: Token[] = [];
  const issues: Issue[] = [];
  let level = 0;
  const lines = source.split(/\r?\n/);

  lines.forEach((text, index) => {
    const line = index + 1;
    const report = (message: string, column: number, length: number) =>
      issues.push({
        message,
        location: { kind: "text", line, column, length },
      });

    const content = text.trimStart();
    if (content === "" || content.startsWith("#")) return;

    const margin = text.slice(0, text.length - content.length);
    let width = 0;
    for (const char of margin) {
      width += char === "\t" ? indentSize - (width % indentSize) : 1;
    }
    let newLevel = Math.round(width / indentSize);
    if (width % indentSize !== 0) {
      report("indent with four spaces for each level.", 1, margin.length);
    } else if (newLevel > level + 1) {
      report("this line is indented too far.", 1, margin.length);
    }
    newLevel = Math.min(newLevel, level + 1);
    const column = margin.length + 1;
    for (; level < newLevel; level++) {
      tokens.push({ kind: "indent", text: "", line, column });
    }
    for (; level > newLevel; level--) {
      tokens.push({ kind: "dedent", text: "", line, column });
    }

    for (const match of content.matchAll(tokenPattern)) {
      const { decimal, number, name, symbol, unknown } = match.groups ?? {};
      const start = column + match.index;
      const push = (kind: TokenKind, value: string) =>
        tokens.push({ kind, text: value, line, column: start });
      if (decimal) {
        report("only whole numbers work here.", start, decimal.length);
      } else if (number) {
        if (!Number.isSafeInteger(Number(number))) {
          report("this number is too big.", start, number.length);
        }
        push("number", number);
      } else if (name) {
        push(keywords.has(name) ? "keyword" : "name", name);
      } else if (symbol) {
        push("symbol", symbol);
      } else if (unknown) {
        report(`I don't understand \`${unknown}\`.`, start, unknown.length);
      }
    }
    tokens.push({ kind: "newline", text: "", line, column: text.length + 1 });
  });

  const end = { text: "", line: lines.length, column: 1 };
  for (; level > 0; level--) tokens.push({ kind: "dedent", ...end });
  tokens.push({ kind: "end", ...end });
  return { tokens, issues };
}

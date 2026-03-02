export type LexicalContext = {
  inLineComment: boolean;
  inBlockComment: boolean;
  inString: boolean;
};

function clampLineCol(source: string, line: number, col: number): { line: number; col: number } {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const safeLine = Math.max(1, Math.min(line, lines.length));
  const text = lines[safeLine - 1] || "";
  const safeCol = Math.max(1, Math.min(col, text.length + 1));
  return { line: safeLine, col: safeCol };
}

function lineColToOffset(source: string, line: number, col: number): number {
  const normalized = source.replace(/\r\n/g, "\n");
  const clamped = clampLineCol(normalized, line, col);
  let currentLine = 1;
  let offset = 0;
  while (offset < normalized.length && currentLine < clamped.line) {
    if (normalized[offset] === "\n") currentLine += 1;
    offset += 1;
  }
  return Math.min(normalized.length, offset + Math.max(0, clamped.col - 1));
}

export function getLexicalContextAtPosition(source: string, line: number, col: number): LexicalContext {
  const normalized = source.replace(/\r\n/g, "\n");
  const targetOffset = lineColToOffset(normalized, line, col);

  let inLineComment = false;
  let inBlockComment = false;
  let inString = false;
  let stringQuote = "";
  let escaped = false;

  for (let i = 0; i < targetOffset; i += 1) {
    const ch = normalized[i];
    const next = normalized[i + 1] || "";

    if (inLineComment) {
      if (ch === "\n") inLineComment = false;
      continue;
    }

    if (inBlockComment) {
      if (ch === "*" && next === "/") {
        inBlockComment = false;
        i += 1;
      }
      continue;
    }

    if (inString) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === stringQuote) {
        inString = false;
        stringQuote = "";
      }
      continue;
    }

    if (ch === "/" && next === "/") {
      inLineComment = true;
      i += 1;
      continue;
    }

    if (ch === "/" && next === "*") {
      inBlockComment = true;
      i += 1;
      continue;
    }

    if (ch === "\"" || ch === "'") {
      inString = true;
      stringQuote = ch;
      escaped = false;
      continue;
    }
  }

  return {
    inLineComment,
    inBlockComment,
    inString,
  };
}

// Replace comment spans with spaces while preserving newlines/offsets.
export function maskCommentsPreserveLayout(source: string): string {
  const normalized = source.replace(/\r\n/g, "\n");
  let out = "";
  let inLineComment = false;
  let inBlockComment = false;
  let inString = false;
  let stringQuote = "";
  let escaped = false;

  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized[i];
    const next = normalized[i + 1] || "";

    if (inLineComment) {
      if (ch === "\n") {
        out += "\n";
        inLineComment = false;
      } else {
        out += " ";
      }
      continue;
    }

    if (inBlockComment) {
      if (ch === "*" && next === "/") {
        out += "  ";
        inBlockComment = false;
        i += 1;
      } else if (ch === "\n") {
        out += "\n";
      } else {
        out += " ";
      }
      continue;
    }

    if (inString) {
      out += ch;
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === stringQuote) {
        inString = false;
        stringQuote = "";
      }
      continue;
    }

    if (ch === "/" && next === "/") {
      out += "  ";
      inLineComment = true;
      i += 1;
      continue;
    }

    if (ch === "/" && next === "*") {
      out += "  ";
      inBlockComment = true;
      i += 1;
      continue;
    }

    out += ch;
    if (ch === "\"" || ch === "'") {
      inString = true;
      stringQuote = ch;
      escaped = false;
    }
  }

  return out;
}

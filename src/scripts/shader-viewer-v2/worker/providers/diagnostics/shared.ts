import type { ViewerV2Diagnostic } from "../../../types";
import type { DocumentIndex } from "../../types";

export const IDENTIFIER_REGEX = /\b[A-Za-z_][A-Za-z0-9_]*\b/g;

export type LineBranchStateReader = {
  lineBranchState: (lineNo: number) => "active" | "inactive" | "unknown";
};

export function makeRange(line: number, startCol: number, endCol: number) {
  return {
    start: { line, col: Math.max(1, startCol) },
    end: { line, col: Math.max(Math.max(1, startCol), endCol) },
  };
}

export function stripLineComment(line: string): string {
  const idx = line.indexOf("//");
  return idx >= 0 ? line.slice(0, idx) : line;
}

export function maskQuotedStrings(input: string): string {
  let out = "";
  let inString = false;
  let escaped = false;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (inString) {
      out += " ";
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
      } else if (ch === "\"") {
        inString = false;
      }
      continue;
    }
    if (ch === "\"") {
      out += " ";
      inString = true;
      escaped = false;
      continue;
    }
    out += ch;
  }
  return out;
}

export function findMatchingParen(text: string, openIndex: number): number {
  let depth = 0;
  for (let i = openIndex; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === "(") depth += 1;
    else if (ch === ")") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

export function pushDiagnostic(list: ViewerV2Diagnostic[], seen: Set<string>, diagnostic: ViewerV2Diagnostic): void {
  const key = `${diagnostic.code}:${diagnostic.range.start.line}:${diagnostic.range.start.col}:${diagnostic.message}`;
  if (seen.has(key)) return;
  seen.add(key);
  list.push(diagnostic);
}

export function collectSemanticLineSet(
  doc: DocumentIndex,
  lineCount: number,
): Set<number> {
  if (doc.language !== "shaderlab") {
    const all = new Set<number>();
    for (let lineNo = 1; lineNo <= lineCount; lineNo += 1) all.add(lineNo);
    return all;
  }
  const set = new Set<number>();
  for (const block of doc.blockMap || []) {
    const start = Math.max(1, Number(block.contentStartLine || 0));
    const end = Math.min(lineCount, Math.max(start, Number(block.contentEndLine || 0)));
    for (let lineNo = start; lineNo <= end; lineNo += 1) {
      set.add(lineNo);
    }
  }
  return set;
}

export function shouldSkipSemanticLine(
  engine: LineBranchStateReader,
  lineNo: number,
  line: string,
  semanticLines: ReadonlySet<number>,
): boolean {
  if (!semanticLines.has(lineNo)) return true;
  if (engine.lineBranchState(lineNo) === "inactive") return true;
  if (/^\s*#/.test(line)) return true;
  return false;
}

export function normalizeParseDiagnosticCode(code: string): string {
  if (code.startsWith("PARSE_")) return code;
  return `PARSE_${code}`;
}

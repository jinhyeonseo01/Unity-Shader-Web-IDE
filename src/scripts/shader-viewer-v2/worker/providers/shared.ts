import type { Range, ViewerV2Location, ViewerV2Symbol } from "../../types";
import type { DocumentIndex } from "../types";
import { getLexicalContextAtPosition } from "../semantic/text-mask";

export function makeRange(startLine: number, startCol: number, endLine: number, endCol: number): Range {
  return {
    start: { line: startLine, col: startCol },
    end: { line: endLine, col: endCol },
  };
}

export function getWordAtPosition(
  index: DocumentIndex,
  line: number,
  col: number,
): { word: string; startCol: number; endCol: number } | null {
  const text = index.lines[line - 1] || "";
  if (!text) return null;
  const clamped = Math.max(1, Math.min(col, text.length + 1));
  const left = text.slice(0, clamped - 1);
  const right = text.slice(clamped - 1);
  const leftMatch = left.match(/[A-Za-z0-9_]+$/);
  const rightMatch = right.match(/^[A-Za-z0-9_]+/);
  const word = `${leftMatch?.[0] || ""}${rightMatch?.[0] || ""}`;
  if (!word) return null;
  const startCol = (leftMatch ? left.length - leftMatch[0].length : left.length) + 1;
  const endCol = startCol + word.length;
  return { word, startCol, endCol };
}

export function isPositionInComment(index: DocumentIndex, line: number, col: number): boolean {
  const ctx = getLexicalContextAtPosition(index.source, line, col);
  return ctx.inLineComment || ctx.inBlockComment;
}

export function lineIncludesCursor(range: Range, line: number, col: number): boolean {
  if (line < range.start.line || line > range.end.line) return false;
  if (line === range.start.line && col < range.start.col) return false;
  if (line === range.end.line && col > range.end.col) return false;
  return true;
}

export function locationFromSymbol(symbol: ViewerV2Symbol, score = 0, reason = "symbol"): ViewerV2Location {
  return {
    fileId: symbol.fileId,
    range: symbol.range,
    score,
    reason,
  };
}

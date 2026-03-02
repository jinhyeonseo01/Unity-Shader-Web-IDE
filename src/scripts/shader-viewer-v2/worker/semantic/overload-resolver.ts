import type { ViewerV2Symbol } from "../../types";

function countParams(signature: string | undefined): number | null {
  const text = (signature || "").trim();
  if (!text) return null;
  const start = text.indexOf("(");
  const end = text.lastIndexOf(")");
  if (start < 0 || end <= start) return null;
  const inside = text.slice(start + 1, end).trim();
  if (!inside || inside === "void") return 0;
  return inside
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean).length;
}

export function inferCallArgCount(lineText: string, cursorCol: number): number | null {
  const left = lineText.slice(0, Math.max(0, cursorCol - 1));
  const open = left.lastIndexOf("(");
  if (open < 0) return null;
  const inside = left.slice(open + 1);
  if (!inside.trim()) return 0;
  return inside.split(",").map((item) => item.trim()).filter(Boolean).length;
}

export function sortOverloads(
  candidates: ViewerV2Symbol[],
  currentFileId: string,
  currentLine: number,
  argCount: number | null,
): ViewerV2Symbol[] {
  return [...candidates].sort((a, b) => {
    const aMismatch = overloadMismatch(a, argCount);
    const bMismatch = overloadMismatch(b, argCount);
    if (aMismatch !== bMismatch) return aMismatch - bMismatch;
    const sameFileA = a.fileId === currentFileId ? 0 : 1;
    const sameFileB = b.fileId === currentFileId ? 0 : 1;
    if (sameFileA !== sameFileB) return sameFileA - sameFileB;
    const distA = Math.abs(a.range.start.line - currentLine);
    const distB = Math.abs(b.range.start.line - currentLine);
    if (distA !== distB) return distA - distB;
    return a.symbolId.localeCompare(b.symbolId);
  });
}

function overloadMismatch(symbol: ViewerV2Symbol, argCount: number | null): number {
  if (argCount === null || symbol.kind !== "function") return 0;
  const params = countParams(symbol.signature);
  if (params === null) return 50;
  if (params === argCount) return 0;
  return 10 + Math.abs(params - argCount);
}


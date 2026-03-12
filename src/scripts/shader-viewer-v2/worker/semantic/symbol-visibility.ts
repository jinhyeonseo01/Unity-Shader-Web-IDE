import type { ViewerV2Symbol } from "../../types";
import type { IntelliSenseRequestContext } from "./request-context";

export function isBuiltinSymbol(symbol: ViewerV2Symbol): boolean {
  return symbol.builtin === true || symbol.sourceKind === "builtin" || symbol.fileId === "__builtin__";
}

export function isSymbolActive(symbol: ViewerV2Symbol): boolean {
  return symbol.branchState !== "inactive";
}

export function isSymbolVisibleInIncludeTargets(
  symbol: ViewerV2Symbol,
  includeTargets: ReadonlySet<string>,
): boolean {
  return isBuiltinSymbol(symbol) || includeTargets.has(symbol.fileId);
}

export function getBridgeVisiblePrefixLinesForFile(
  context: IntelliSenseRequestContext,
  fileId: string,
): number[] {
  return context.bridgeVisiblePrefixLinesByFileId.get(String(fileId || "").trim()) || [];
}

export function getBridgeFileDistance(
  context: IntelliSenseRequestContext,
  fileId: string,
): number | null {
  const normalizedFileId = String(fileId || "").trim();
  if (!normalizedFileId) return null;
  const distance = context.bridgeFileDistanceByFileId.get(normalizedFileId);
  return Number.isFinite(distance) ? distance || 0 : null;
}

export function isDeclarationLineVisibleInRequestContext(
  fileId: string,
  declarationLine: number,
  context: IntelliSenseRequestContext,
): boolean {
  const normalizedFileId = String(fileId || "").trim();
  if (!normalizedFileId) return false;
  if (normalizedFileId === "__builtin__" || normalizedFileId === context.fileId) {
    return true;
  }
  const bridgePrefixLines = getBridgeVisiblePrefixLinesForFile(context, normalizedFileId);
  if (bridgePrefixLines.length > 0) {
    return bridgePrefixLines.some((includeLine) => declarationLine < includeLine);
  }
  return context.includeTargets.has(normalizedFileId);
}

export function isSymbolVisibleInRequestContext(
  symbol: ViewerV2Symbol,
  context: IntelliSenseRequestContext,
): boolean {
  return isBuiltinSymbol(symbol)
    || isDeclarationLineVisibleInRequestContext(symbol.fileId, symbol.range.start.line, context);
}

export function getSymbolVisibilityBucket(
  symbol: ViewerV2Symbol,
  context: IntelliSenseRequestContext,
): number {
  if (symbol.fileId === context.fileId) return 0;
  const bridgeDistance = getBridgeFileDistance(context, symbol.fileId);
  if (bridgeDistance !== null) return 100 + bridgeDistance;
  if (context.includeTargets.has(symbol.fileId)) return 1000;
  if (isBuiltinSymbol(symbol)) return 4000;
  return 3000;
}

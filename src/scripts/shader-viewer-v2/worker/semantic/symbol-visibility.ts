import type { ViewerV2Symbol } from "../../types";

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

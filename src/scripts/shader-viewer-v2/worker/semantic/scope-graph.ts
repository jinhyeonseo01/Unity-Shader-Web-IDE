import type { ViewerV2LocalScope, ViewerV2Symbol } from "../../types";

export function findInnermostScope(
  scopes: ViewerV2LocalScope[],
  line: number,
  parentScopeId: string | null = null,
): ViewerV2LocalScope | null {
  let best: ViewerV2LocalScope | null = null;
  for (const scope of scopes) {
    if (parentScopeId !== null && scope.parentScopeId !== parentScopeId && scope.scopeId !== parentScopeId) {
      continue;
    }
    if (line < scope.startLine || line > scope.endLine) {
      continue;
    }
    if (!best) {
      best = scope;
      continue;
    }
    const bestSpan = best.endLine - best.startLine;
    const nextSpan = scope.endLine - scope.startLine;
    if (nextSpan <= bestSpan) {
      best = scope;
    }
  }
  return best;
}

export function collectScopeChain(scopes: ViewerV2LocalScope[], startScopeId: string | null): string[] {
  if (!startScopeId) return [];
  const byId = new Map(scopes.map((scope) => [scope.scopeId, scope]));
  const chain: string[] = [];
  let current = byId.get(startScopeId) || null;
  while (current) {
    chain.push(current.scopeId);
    current = current.parentScopeId ? byId.get(current.parentScopeId) || null : null;
  }
  return chain;
}

export function symbolsInScopeChain(symbols: ViewerV2Symbol[], chain: string[]): ViewerV2Symbol[] {
  if (chain.length === 0) return [];
  const set = new Set(chain);
  return symbols.filter((symbol) => symbol.scopeId && set.has(symbol.scopeId));
}


import type { ViewerV2Symbol } from "../../types";

function scoreCandidateScope(symbol: ViewerV2Symbol, scopeChainSet: Set<string> | null): number {
  if (!scopeChainSet || !symbol.scopeId) return 0;
  return scopeChainSet.has(symbol.scopeId) ? 1000 : 0;
}

// Lightweight type resolver for member completion/definition fallback.
export function inferBaseIdentifierType(
  baseName: string,
  symbols: ViewerV2Symbol[],
  line: number,
  scopeChain?: string[] | null,
): string | null {
  const scopeChainSet = scopeChain && scopeChain.length > 0 ? new Set(scopeChain) : null;
  const candidates = symbols
    .filter((symbol) => {
      if (symbol.name !== baseName) return false;
      if (symbol.kind !== "variable" && symbol.kind !== "parameter" && symbol.kind !== "field") return false;
      return symbol.range.start.line <= line;
    })
    .sort((a, b) => {
      const scopeA = scoreCandidateScope(a, scopeChainSet);
      const scopeB = scoreCandidateScope(b, scopeChainSet);
      if (scopeA !== scopeB) return scopeB - scopeA;
      return b.range.start.line - a.range.start.line;
    });
  if (candidates.length === 0) return null;
  const first = candidates[0];
  return (first.detail || "").trim() || null;
}

export function normalizeTypeName(typeName: string | null): string | null {
  if (!typeName) return null;
  const normalized = typeName
    .replace(/\b(in|out|inout|uniform|const|static|precise|volatile|row_major|column_major)\b/g, "")
    .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?/g, "")
    .replace(/\s*\[[^\]]*\]/g, "")
    .replace(/[?]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!normalized) return null;
  const tokens = normalized.split(" ");
  return tokens[tokens.length - 1] || null;
}

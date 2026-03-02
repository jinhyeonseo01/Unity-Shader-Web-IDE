import type { ViewerV2Symbol } from "../../types";

// Lightweight type resolver for member completion/definition fallback.
export function inferBaseIdentifierType(
  baseName: string,
  symbols: ViewerV2Symbol[],
  line: number,
): string | null {
  const candidates = symbols
    .filter((symbol) => {
      if (symbol.name !== baseName) return false;
      if (symbol.kind !== "variable" && symbol.kind !== "parameter" && symbol.kind !== "field") return false;
      return symbol.range.start.line <= line;
    })
    .sort((a, b) => b.range.start.line - a.range.start.line);
  if (candidates.length === 0) return null;
  const first = candidates[0];
  return (first.detail || "").trim() || null;
}

export function normalizeTypeName(typeName: string | null): string | null {
  if (!typeName) return null;
  const normalized = typeName
    .replace(/\b(in|out|inout|uniform|const|static)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!normalized) return null;
  const tokens = normalized.split(" ");
  return tokens[tokens.length - 1] || null;
}


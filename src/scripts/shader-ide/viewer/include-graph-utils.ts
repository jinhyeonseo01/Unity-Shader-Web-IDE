import type { Range } from "../types";

export type IncludeGraphEdge = {
  sourceFileId?: string;
  fileId?: string;
  literal?: string;
  target: string;
  kind: "include" | "include_with_pragmas";
  range: Range;
};

type IndexedIncludeEdge = {
  normalizedLiteral: string;
  baseLiteral: string;
  target: string;
  range: Range;
};

export type IncludeLookup = {
  byLiteral: Map<string, string>;
  byBaseLiteral: Map<string, string>;
  byLine: Map<number, string>;
  ranged: IndexedIncludeEdge[];
};

function toSourceFileId(edge: IncludeGraphEdge): string {
  return String(edge.sourceFileId || edge.fileId || "").trim();
}

function normalizeBaseLiteral(value: string): string {
  const normalized = String(value || "").trim().replace(/\\/g, "/");
  if (!normalized) return "";
  const chunks = normalized.split("/");
  return String(chunks[chunks.length - 1] || "").trim();
}

export function normalizeIncludeLiteral(value: string | undefined): string {
  return String(value || "").trim().replace(/\\/g, "/");
}

export function isCursorInRange(
  range: Range | undefined,
  line: number,
  col: number,
): boolean {
  if (!range) return false;
  if (line < range.start.line || line > range.end.line) return false;
  if (line === range.start.line && col < range.start.col) return false;
  if (line === range.end.line && col > range.end.col) return false;
  return true;
}

export function buildIncludeLookup(
  includeGraph: IncludeGraphEdge[],
  sourceFileId: string,
): IncludeLookup {
  const byLiteral = new Map<string, string>();
  const byBaseLiteral = new Map<string, string>();
  const byLine = new Map<number, string>();
  const ranged: IndexedIncludeEdge[] = [];

  for (const edge of includeGraph || []) {
    if (toSourceFileId(edge) !== sourceFileId) continue;
    const target = String(edge.target || "").trim();
    if (!target) continue;
    const normalizedLiteral = normalizeIncludeLiteral(edge.literal);
    const baseLiteral = normalizeBaseLiteral(normalizedLiteral);
    const line = Number(edge.range?.start?.line || 0);
    if (normalizedLiteral && !byLiteral.has(normalizedLiteral)) {
      byLiteral.set(normalizedLiteral, target);
    }
    if (baseLiteral && !byBaseLiteral.has(baseLiteral)) {
      byBaseLiteral.set(baseLiteral, target);
    }
    if (line > 0 && !byLine.has(line)) {
      byLine.set(line, target);
    }
    ranged.push({
      normalizedLiteral,
      baseLiteral,
      target,
      range: edge.range,
    });
  }

  return {
    byLiteral,
    byBaseLiteral,
    byLine,
    ranged,
  };
}

export function resolveIncludeTargetFromLookup(
  lookup: IncludeLookup,
  position: { line: number; col: number },
  literal?: string,
): string | null {
  const normalizedLiteral = normalizeIncludeLiteral(literal);
  if (normalizedLiteral) {
    const literalTarget = lookup.byLiteral.get(normalizedLiteral);
    if (literalTarget) return literalTarget;
  }

  const lineTarget = lookup.byLine.get(position.line);
  if (lineTarget) return lineTarget;

  for (const edge of lookup.ranged) {
    if (isCursorInRange(edge.range, position.line, position.col)) {
      return edge.target;
    }
  }

  if (!normalizedLiteral) return null;
  const baseLiteral = normalizeBaseLiteral(normalizedLiteral);
  if (baseLiteral) {
    const baseTarget = lookup.byBaseLiteral.get(baseLiteral);
    if (baseTarget) return baseTarget;
  }

  for (const edge of lookup.ranged) {
    const includeLiteral = edge.normalizedLiteral;
    if (!includeLiteral) continue;
    if (
      includeLiteral === normalizedLiteral
      || includeLiteral.endsWith(`/${normalizedLiteral}`)
      || normalizedLiteral.endsWith(`/${includeLiteral}`)
    ) {
      return edge.target;
    }
  }

  return null;
}

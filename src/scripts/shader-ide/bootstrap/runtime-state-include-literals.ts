import type { ViewerV2Manifest } from "../types";

export function normalizeIncludeLiteral(value: string): string {
  return String(value || "").trim().replace(/\\/g, "/");
}

export function buildIncludeLiteralTargetIndex(
  includeGraph: ViewerV2Manifest["includeGraph"],
): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const edge of includeGraph || []) {
    const literal = normalizeIncludeLiteral(edge.literal || "");
    if (!literal || !edge.target) continue;
    const list = map.get(literal) || [];
    if (!list.includes(edge.target)) list.push(edge.target);
    map.set(literal, list);
  }
  return map;
}

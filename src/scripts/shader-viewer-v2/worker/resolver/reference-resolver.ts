import type { ViewerV2Location, ViewerV2Reference, ViewerV2Symbol } from "../../types";
import { getWordAtPosition, lineIncludesCursor } from "../providers/shared";
import { IndexStore } from "../index-store";
import { routeQueryContext } from "../router/context-router";
import { resolveIdentifierBinding } from "./type-resolver";

function referencesToLocations(references: ViewerV2Reference[]): ViewerV2Location[] {
  return references.map((ref) => ({
    fileId: ref.fileId,
    range: ref.range,
    score: ref.refKind === "definition" ? 1200 : 900,
    reason: ref.refKind,
  }));
}

function dedupeLocations(locations: ViewerV2Location[]): ViewerV2Location[] {
  const seen = new Set<string>();
  const out: ViewerV2Location[] = [];
  for (const item of locations) {
    const key = `${item.fileId}:${item.range.start.line}:${item.range.start.col}:${item.range.end.line}:${item.range.end.col}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function resolveWordSymbolCandidates(
  store: IndexStore,
  fileId: string,
  line: number,
  name: string,
): ViewerV2Symbol[] {
  const doc = store.getDocument(fileId);
  if (!doc) return [];
  const binding = resolveIdentifierBinding(store, doc, name, line).binding;
  const includeTargets = store.getIncludeTargetsTransitive(fileId);
  includeTargets.add(fileId);

  const candidates = [...doc.symbols.filter((symbol) => symbol.name === name)];
  for (const symbol of store.getProjectSymbolsByName(name)) {
    if (!includeTargets.has(symbol.fileId)) continue;
    candidates.push(symbol);
  }

  if (binding?.symbolId) {
    const preferred = store.getProjectSymbolById(binding.symbolId) || doc.symbols.find((item) => item.symbolId === binding.symbolId);
    if (preferred) {
      candidates.unshift(preferred);
    }
  }
  return candidates;
}

function pickBestSymbolAtCursor(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
): ViewerV2Symbol | null {
  const doc = store.getDocument(fileId);
  if (!doc) return null;
  for (const symbol of doc.symbols) {
    if (!lineIncludesCursor(symbol.range, position.line, position.col)) continue;
    return symbol;
  }
  const wordInfo = getWordAtPosition(doc, position.line, position.col);
  if (!wordInfo) return null;
  const candidates = resolveWordSymbolCandidates(store, fileId, position.line, wordInfo.word);
  return candidates[0] || null;
}

export function resolveReferences(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
): ViewerV2Location[] {
  const doc = store.getDocument(fileId);
  if (!doc) return [];
  const context = routeQueryContext(doc, position);
  if (context.kind === "Comment") return [];

  const symbol = pickBestSymbolAtCursor(store, fileId, position);
  if (!symbol) return [];
  const docRefs = doc.references.filter((ref) => ref.symbolId === symbol.symbolId);
  const projectRefs = store.getProjectReferencesBySymbolId(symbol.symbolId);
  return dedupeLocations(referencesToLocations([...docRefs, ...projectRefs])).slice(0, 400);
}

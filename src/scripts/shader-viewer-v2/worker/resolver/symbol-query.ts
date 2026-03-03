import type { ViewerV2Symbol } from "../../types";
import { IndexStore } from "../index-store";
import { collectReachableFileIds as collectReachableFileIdsFromContext } from "../semantic/intellisense-context";
import type { DocumentIndex } from "../types";

function pushUniqueSymbol(out: ViewerV2Symbol[], seen: Set<string>, symbol: ViewerV2Symbol): void {
  if (seen.has(symbol.symbolId)) return;
  seen.add(symbol.symbolId);
  out.push(symbol);
}

export function collectReachableFileIds(store: IndexStore, fileId: string): Set<string> {
  return collectReachableFileIdsFromContext(store, fileId);
}

export function collectReachableSymbolsByName(
  store: IndexStore,
  doc: DocumentIndex,
  fileId: string,
  name: string,
  predicate?: (symbol: ViewerV2Symbol) => boolean,
): ViewerV2Symbol[] {
  const reachableFileIds = collectReachableFileIds(store, fileId);
  const out: ViewerV2Symbol[] = [];
  const seen = new Set<string>();
  const allow = predicate || (() => true);

  // Prefer the currently open document first for stable UX around local edits.
  for (const symbol of doc.symbols) {
    if (symbol.name !== name) continue;
    if (!allow(symbol)) continue;
    pushUniqueSymbol(out, seen, symbol);
  }

  for (const symbol of store.getProjectSymbolsByName(name)) {
    if (!reachableFileIds.has(symbol.fileId)) continue;
    if (!allow(symbol)) continue;
    pushUniqueSymbol(out, seen, symbol);
  }
  return out;
}

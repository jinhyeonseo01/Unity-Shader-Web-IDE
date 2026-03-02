import type { ViewerV2Symbol } from "../../types";
import type { DocumentIndex } from "../types";
import { IndexStore } from "../index-store";
import { collectScopeChain, findInnermostScope, symbolsInScopeChain } from "./scope-graph";

export type BindingCandidates = {
  scopeChain: string[];
  scoped: ViewerV2Symbol[];
  sameFile: ViewerV2Symbol[];
  project: ViewerV2Symbol[];
  includeTargets: Set<string>;
};

export function resolveBindingCandidates(
  store: IndexStore,
  doc: DocumentIndex,
  name: string,
  line: number,
): BindingCandidates {
  const scope = findInnermostScope(doc.localScopes, line);
  const scopeChain = collectScopeChain(doc.localScopes, scope?.scopeId || null);
  const scoped = symbolsInScopeChain(doc.symbols, scopeChain).filter((symbol) => symbol.name === name);
  const sameFile = doc.symbols.filter((symbol) => symbol.name === name);
  const project = store.getProjectSymbolsByName(name);
  const includeTargets = store.getIncludeTargetsTransitive(doc.fileId);
  return {
    scopeChain,
    scoped,
    sameFile,
    project,
    includeTargets,
  };
}

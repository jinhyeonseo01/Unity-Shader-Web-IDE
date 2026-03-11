import type { ViewerV2AnalysisContextOverlay, ViewerV2Location, ViewerV2Reference } from "../../types";
import { IndexStore } from "../index-store";
import type { RequestControl } from "../request-control";
import { createQueryEngine } from "../semantic/query-engine";

function referencesToLocations(references: ViewerV2Reference[]): ViewerV2Location[] {
  return references.map((ref) => {
    const baseScore = ref.refKind === "definition" ? 1200 : ref.refKind === "call" ? 1000 : 900;
    const inactivePenalty = ref.branchState === "inactive" ? 120 : 0;
    return {
      fileId: ref.fileId,
      range: ref.range,
      score: Math.max(0, baseScore - inactivePenalty),
      reason: ref.refKind,
    };
  });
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

export async function resolveReferences(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
  control?: RequestControl,
  options?: { analysisOverlay?: ViewerV2AnalysisContextOverlay | null },
): Promise<ViewerV2Location[]> {
  control?.throwIfCanceled("references:start");
  const engine = await createQueryEngine(store, fileId, {
    control,
    analysisOverlay: options?.analysisOverlay || null,
  });
  if (!engine) return [];
  await control?.yieldCheckpoint("references:engine-ready");
  const context = engine.getContext(position);
  if (context.kind === "Comment") return [];

  const wordInfo = engine.getWord(position);
  const symbol = engine.resolveIdentifierCandidates(position, wordInfo?.word)[0];
  if (!symbol) return [];
  await control?.yieldCheckpoint("references:context-ready");

  const refMatches = (reference: ViewerV2Reference) => {
    if (reference.symbolId === symbol.symbolId) return true;
    if (reference.resolvedSymbolId === symbol.symbolId) return true;
    if (symbol.signatureHash && reference.resolvedOverloadKey === symbol.signatureHash) return true;
    return false;
  };

  const docRefs = engine.doc.references.filter(refMatches);
  const projectRefs = store.getProjectReferencesBySymbolId(symbol.symbolId).filter(refMatches);
  await control?.yieldCheckpoint("references:collected");
  return dedupeLocations(referencesToLocations([...docRefs, ...projectRefs])).slice(0, 400);
}

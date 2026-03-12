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

function dedupeReferences(references: ViewerV2Reference[]): ViewerV2Reference[] {
  const seen = new Set<string>();
  const out: ViewerV2Reference[] = [];
  for (const ref of references) {
    const key = [
      ref.fileId,
      ref.range.start.line,
      ref.range.start.col,
      ref.range.end.line,
      ref.range.end.col,
      ref.symbolId || "",
      ref.resolvedSymbolId || "",
      ref.resolvedOverloadKey || "",
    ].join(":");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(ref);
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

  const primary = engine.resolvePrimaryTargetAtPosition(position, engine.getWord(position)?.word);
  if (primary.kind !== "symbol") return [];
  const symbol = primary.symbol;
  await control?.yieldCheckpoint("references:context-ready");

  const refMatches = (reference: ViewerV2Reference) => {
    if (reference.symbolId === symbol.symbolId) return true;
    if (reference.resolvedSymbolId === symbol.symbolId) return true;
    if (symbol.signatureHash && reference.resolvedOverloadKey === symbol.signatureHash) return true;
    return false;
  };

  const overlayFileIds = new Set(
    (options?.analysisOverlay?.extraReachableFileIds || [])
      .map((value) => String(value || "").trim())
      .filter(Boolean),
  );
  const openDocuments = store.getOpenDocuments();
  const currentDocRefs = engine.doc.references.filter(refMatches);
  const otherOpenDocRefs: ViewerV2Reference[] = [];
  const overlayDocRefs: ViewerV2Reference[] = [];
  const openFileIds = new Set<string>([engine.doc.fileId]);
  for (const doc of openDocuments) {
    openFileIds.add(doc.fileId);
    if (doc.fileId === engine.doc.fileId) {
      continue;
    }
    const bucket = overlayFileIds.has(doc.fileId) ? overlayDocRefs : otherOpenDocRefs;
    bucket.push(...doc.references.filter(refMatches));
  }
  const projectRefs = store.getProjectReferencesBySymbolId(symbol.symbolId)
    .filter(refMatches)
    .filter((ref) => !openFileIds.has(ref.fileId));
  await control?.yieldCheckpoint("references:collected");
  return dedupeLocations(
    referencesToLocations(
      dedupeReferences([
        ...currentDocRefs,
        ...otherOpenDocRefs,
        ...overlayDocRefs,
        ...projectRefs,
      ]),
    ),
  ).slice(0, 400);
}

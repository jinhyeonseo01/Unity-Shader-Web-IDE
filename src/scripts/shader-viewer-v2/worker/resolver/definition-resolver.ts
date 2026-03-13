import type { ViewerV2AnalysisContextOverlay, ViewerV2Location } from "../../types";
import { traceRuntime } from "../../runtime-trace";
import { IndexStore } from "../index-store";
import type { RequestControl } from "../request-control";
import { createQueryEngine } from "../semantic/query-engine";
import { getSymbolVisibilityProvenance } from "../semantic/symbol-visibility";

export async function resolveDefinitions(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
  control?: RequestControl,
  options?: {
    analysisOverlay?: ViewerV2AnalysisContextOverlay | null;
    bridgeSafetyMode?: "safe-under-bridge-ambiguity" | null;
  },
): Promise<ViewerV2Location[]> {
  const startTime = performance.now();
  control?.throwIfCanceled("definition:start");
  const engineStart = performance.now();
  const engine = await createQueryEngine(store, fileId, {
    control,
    analysisOverlay: options?.analysisOverlay || null,
    querySafetyMode: options?.bridgeSafetyMode === "safe-under-bridge-ambiguity"
      ? "safe-under-bridge-ambiguity"
      : "default",
  });
  const engineElapsedMs = Math.round((performance.now() - engineStart) * 100) / 100;
  if (!engine) {
    traceRuntime("ls-worker", "definition-resolver", {
      fileId,
      position,
      engineElapsedMs,
      totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
      result: "missing-engine",
    });
    return [];
  }
  await control?.yieldCheckpoint("definition:engine-ready");
  const context = engine.getContext(position);
  if (context.kind === "Comment") {
    traceRuntime("ls-worker", "definition-resolver", {
      fileId,
      position,
      contextKind: context.kind,
      engineElapsedMs,
      totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
      result: "comment-context",
    });
    return [];
  }

  await control?.yieldCheckpoint("definition:context-ready");
  const primaryResolveStart = performance.now();
  const primary = engine.resolvePrimaryTargetAtPosition(position);
  const primaryResolveElapsedMs = Math.round((performance.now() - primaryResolveStart) * 100) / 100;
  if (primary.kind === "none") {
    traceRuntime("ls-worker", "definition-resolver", {
      fileId,
      position,
      contextKind: context.kind,
      engineElapsedMs,
      primaryResolveElapsedMs,
      candidateCount: 0,
      totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
      result: "no-candidates",
    });
    return [];
  }
  if (primary.kind === "include-target") {
    traceRuntime("ls-worker", "definition-resolver", {
      fileId,
      position,
      contextKind: context.kind,
      engineElapsedMs,
      primaryResolveElapsedMs,
      totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
      result: "include-target",
      locationCount: 1,
      includeTarget: primary.includeTargetFileId,
    });
    return [{
      fileId: primary.includeTargetFileId,
      range: {
        start: { line: 1, col: 1 },
        end: { line: 1, col: 2 },
      },
      score: 2500,
      reason: "include-literal-target",
    }];
  }
  await control?.yieldCheckpoint("definition:candidates-ready");
  const candidates = primary.candidates[0]?.symbolId === primary.symbol.symbolId
    ? primary.candidates
    : [primary.symbol, ...primary.candidates.filter((symbol) => symbol.symbolId !== primary.symbol.symbolId)];
  const locations = engine.toLocations(candidates.slice(0, 20), position);
  const provenanceSummary = engine.summarizeVisibilityProvenance(candidates.slice(0, 20));
  traceRuntime("ls-worker", "definition-resolver", {
    fileId,
    position,
    contextKind: context.kind,
    engineElapsedMs,
    primaryResolveElapsedMs,
    usedCallResolution: primary.usedCallResolution,
    candidateCount: candidates.length,
    locationCount: locations.length,
    querySafetyMode: engine.querySafetyMode,
    provenanceSummary,
    primaryProvenance: getSymbolVisibilityProvenance(primary.symbol, engine.requestContext),
    topCandidateId: candidates[0]?.symbolId ?? null,
    topCandidateKind: candidates[0]?.kind ?? null,
    totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
    result: "ok",
  });
  return locations;
}

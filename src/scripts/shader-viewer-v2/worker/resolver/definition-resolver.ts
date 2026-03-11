import type { ViewerV2AnalysisContextOverlay, ViewerV2Location } from "../../types";
import { traceRuntime } from "../../runtime-trace";
import { IndexStore } from "../index-store";
import type { RequestControl } from "../request-control";
import { createQueryEngine } from "../semantic/query-engine";

export async function resolveDefinitions(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
  control?: RequestControl,
  options?: { analysisOverlay?: ViewerV2AnalysisContextOverlay | null },
): Promise<ViewerV2Location[]> {
  const startTime = performance.now();
  control?.throwIfCanceled("definition:start");
  const engineStart = performance.now();
  const engine = await createQueryEngine(store, fileId, {
    control,
    analysisOverlay: options?.analysisOverlay || null,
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
  if (context.kind === "IncludeLiteral") {
    const target = engine.resolveIncludeTarget(position, context.includeLiteral);
    if (target) {
      traceRuntime("ls-worker", "definition-resolver", {
        fileId,
        position,
        contextKind: context.kind,
        engineElapsedMs,
        totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
        result: "include-target",
        locationCount: 1,
        includeTarget: target,
      });
      return [{
        fileId: target,
        range: {
          start: { line: 1, col: 1 },
          // Keep range non-empty for Monaco context-menu navigation path.
          end: { line: 1, col: 2 },
        },
        score: 2500,
        reason: "include-literal-target",
      }];
    }
  }

  await control?.yieldCheckpoint("definition:context-ready");
  const candidateResolveStart = performance.now();
  const candidates = engine.resolveIdentifierCandidates(position);
  const candidateResolveElapsedMs = Math.round((performance.now() - candidateResolveStart) * 100) / 100;
  if (candidates.length === 0) {
    traceRuntime("ls-worker", "definition-resolver", {
      fileId,
      position,
      contextKind: context.kind,
      engineElapsedMs,
      candidateResolveElapsedMs,
      candidateCount: 0,
      totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
      result: "no-candidates",
    });
    return [];
  }
  await control?.yieldCheckpoint("definition:candidates-ready");
  const locations = engine.toLocations(candidates.slice(0, 20), position);
  traceRuntime("ls-worker", "definition-resolver", {
    fileId,
    position,
    contextKind: context.kind,
    engineElapsedMs,
    candidateResolveElapsedMs,
    candidateCount: candidates.length,
    locationCount: locations.length,
    topCandidateId: candidates[0]?.symbolId ?? null,
    topCandidateKind: candidates[0]?.kind ?? null,
    totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
    result: "ok",
  });
  return locations;
}

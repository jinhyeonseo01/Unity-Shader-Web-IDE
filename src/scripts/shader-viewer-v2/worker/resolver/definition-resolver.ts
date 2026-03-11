import type { ViewerV2AnalysisContextOverlay, ViewerV2Location } from "../../types";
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
  control?.throwIfCanceled("definition:start");
  const engine = await createQueryEngine(store, fileId, {
    control,
    analysisOverlay: options?.analysisOverlay || null,
  });
  if (!engine) return [];
  await control?.yieldCheckpoint("definition:engine-ready");
  const context = engine.getContext(position);
  if (context.kind === "Comment") return [];
  if (context.kind === "IncludeLiteral") {
    const target = engine.resolveIncludeTarget(position, context.includeLiteral);
    if (target) {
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
  const candidates = engine.resolveIdentifierCandidates(position);
  if (candidates.length === 0) return [];
  await control?.yieldCheckpoint("definition:candidates-ready");
  return engine.toLocations(candidates.slice(0, 20), position);
}

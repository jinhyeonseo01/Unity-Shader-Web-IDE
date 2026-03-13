import type { ViewerV2AnalysisContextOverlay } from "../../types";
import { IndexStore } from "../index-store";
import type { RequestControl } from "../request-control";
import {
  createInteractiveQuerySession,
  createInteractiveQuerySessionSync,
  type InteractiveQuerySafetyMode,
  type InteractiveQuerySession,
  type QueryEngineCallContext,
  type QueryEngineCallResolution,
  type QueryEnginePrimaryTarget,
} from "./interactive-query-session";

export type QueryEngine = InteractiveQuerySession;

export function createQueryEngineSync(
  store: IndexStore,
  fileId: string,
  analysisOverlay?: ViewerV2AnalysisContextOverlay | null,
  querySafetyMode: InteractiveQuerySafetyMode = "default",
): QueryEngine | null {
  const resolvedOverlay = analysisOverlay === undefined
    ? store.getAppliedAnalysisOverlay(fileId)
    : analysisOverlay;
  return createInteractiveQuerySessionSync(store, fileId, resolvedOverlay, querySafetyMode);
}

export async function createQueryEngine(
  store: IndexStore,
  fileId: string,
  options?: RequestControl | {
    control?: RequestControl;
    analysisOverlay?: ViewerV2AnalysisContextOverlay | null;
    querySafetyMode?: InteractiveQuerySafetyMode;
  },
): Promise<QueryEngine | null> {
  if (options && "throwIfCanceled" in options) {
    return createInteractiveQuerySession(store, fileId, {
      control: options,
      analysisOverlay: store.getAppliedAnalysisOverlay(fileId),
      querySafetyMode: "default",
    });
  }
  return createInteractiveQuerySession(store, fileId, {
    control: options?.control,
    analysisOverlay: options?.analysisOverlay === undefined
      ? store.getAppliedAnalysisOverlay(fileId)
      : options.analysisOverlay,
    querySafetyMode: options?.querySafetyMode || "default",
  });
}

export type {
  QueryEngineCallContext,
  QueryEngineCallResolution,
  QueryEnginePrimaryTarget,
};

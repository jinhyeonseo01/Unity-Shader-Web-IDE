import type { ViewerV2AnalysisContextOverlay } from "../../types";
import { IndexStore } from "../index-store";
import type { RequestControl } from "../request-control";
import {
  createInteractiveQuerySession,
  createInteractiveQuerySessionSync,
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
): QueryEngine | null {
  return createInteractiveQuerySessionSync(store, fileId, analysisOverlay);
}

export async function createQueryEngine(
  store: IndexStore,
  fileId: string,
  options?: RequestControl | {
    control?: RequestControl;
    analysisOverlay?: ViewerV2AnalysisContextOverlay | null;
  },
): Promise<QueryEngine | null> {
  return createInteractiveQuerySession(store, fileId, options);
}

export type {
  QueryEngineCallContext,
  QueryEngineCallResolution,
  QueryEnginePrimaryTarget,
};

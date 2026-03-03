import type { ViewerV2Location } from "../../types";
import { IndexStore } from "../index-store";
import { createQueryEngine } from "../semantic/query-engine";

export function resolveDefinitions(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
): ViewerV2Location[] {
  const engine = createQueryEngine(store, fileId);
  if (!engine) return [];
  const context = engine.getContext(position);
  if (context.kind === "Comment") return [];

  const candidates = engine.resolveIdentifierCandidates(position);
  if (candidates.length === 0) return [];
  return engine.toLocations(candidates.slice(0, 20), position);
}

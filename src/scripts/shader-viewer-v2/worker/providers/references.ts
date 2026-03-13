import type { ViewerV2AnalysisContextOverlay, ViewerV2Location } from "../../types";
import { IndexStore } from "../index-store";
import type { RequestControl } from "../request-control";
import { resolveReferences } from "../resolver/reference-resolver";

export async function provideReferences(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
  control?: RequestControl,
  options?: {
    analysisOverlay?: ViewerV2AnalysisContextOverlay | null;
    bridgeSafetyMode?: "safe-under-bridge-ambiguity" | null;
  },
): Promise<ViewerV2Location[]> {
  return resolveReferences(store, fileId, position, control, options);
}

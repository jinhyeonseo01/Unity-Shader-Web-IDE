import type { ViewerV2AnalysisContextOverlay, ViewerV2Location } from "../../types";
import { IndexStore } from "../index-store";
import type { RequestControl } from "../request-control";
import { resolveDefinitions } from "../resolver/definition-resolver";

export async function provideDefinitions(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
  control?: RequestControl,
  options?: {
    analysisOverlay?: ViewerV2AnalysisContextOverlay | null;
    bridgeSafetyMode?: "safe-under-bridge-ambiguity" | null;
  },
): Promise<ViewerV2Location[]> {
  return resolveDefinitions(store, fileId, position, control, options);
}

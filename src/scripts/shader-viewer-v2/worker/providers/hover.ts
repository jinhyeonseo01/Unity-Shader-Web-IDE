import type { ViewerV2AnalysisContextOverlay, ViewerV2Hover } from "../../types";
import { IndexStore } from "../index-store";
import type { RequestControl } from "../request-control";
import { resolveHover } from "../resolver/hover-resolver";

export async function provideHover(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
  control?: RequestControl,
  options?: {
    analysisOverlay?: ViewerV2AnalysisContextOverlay | null;
    bridgeSafetyMode?: "safe-under-bridge-ambiguity" | null;
  },
): Promise<ViewerV2Hover | null> {
  return resolveHover(store, fileId, position, control, options);
}

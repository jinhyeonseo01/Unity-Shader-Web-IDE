import type { ViewerV2AnalysisContextOverlay, ViewerV2CompletionItem } from "../../types";
import { IndexStore } from "../index-store";
import type { RequestControl } from "../request-control";
import { resolveCompletions } from "../resolver/completion-resolver";

export async function provideCompletions(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
  control?: RequestControl,
  options?: {
    analysisOverlay?: ViewerV2AnalysisContextOverlay | null;
    bridgeSafetyMode?: "safe-under-bridge-ambiguity" | null;
  },
): Promise<ViewerV2CompletionItem[]> {
  return resolveCompletions(store, fileId, position, control, options);
}

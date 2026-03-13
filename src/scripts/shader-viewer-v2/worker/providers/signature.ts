import type { ViewerV2AnalysisContextOverlay, ViewerV2SignatureHelp } from "../../types";
import { IndexStore } from "../index-store";
import type { RequestControl } from "../request-control";
import { resolveSignatureHelp } from "../resolver/signature-resolver";

export async function provideSignatureHelp(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
  control?: RequestControl,
  options?: {
    analysisOverlay?: ViewerV2AnalysisContextOverlay | null;
    bridgeSafetyMode?: "safe-under-bridge-ambiguity" | null;
  },
): Promise<ViewerV2SignatureHelp | null> {
  return resolveSignatureHelp(store, fileId, position, control, options);
}

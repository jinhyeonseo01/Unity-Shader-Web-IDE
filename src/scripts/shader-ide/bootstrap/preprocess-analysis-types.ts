import type { ViewerV2FilePayload } from "../types";
import type { RuntimeState } from "./runtime-state";
import type { HighlightTextFn } from "./highlight-preprocess-ui";

export type MonacoCancellationTokenLike = {
  isCancellationRequested?: boolean;
};

export type HighlightAnalysisBusyUiOptions = {
  trackProgress?: boolean;
  popupMode?: "auto" | "immediate";
  popupTitle?: string;
  popupDetail?: string;
  statusText?: string;
};

export type HighlightPreprocessAnalysisDeps = {
  text: HighlightTextFn;
  setStatus: (state: RuntimeState, text: string) => void;
  flushPendingDocumentUpdate: (state: RuntimeState, fileId: string) => Promise<void>;
  loadFilePayload: (state: RuntimeState, fileId: string) => Promise<ViewerV2FilePayload>;
  refreshSemanticTokensForActiveModel: (state: RuntimeState) => void;
  registerShaderV2Languages: (
    monaco: RuntimeState["monaco"],
    catalog: RuntimeState["catalog"],
    options: { dimInactiveSemanticTokens: boolean },
  ) => void;
  syncUi: () => void;
};

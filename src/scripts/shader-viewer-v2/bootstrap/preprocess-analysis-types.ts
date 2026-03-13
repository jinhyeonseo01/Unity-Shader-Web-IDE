import type { LSInactiveBranchRangesResponse, LSDocumentSnapshot } from "../ls/protocol";
import type {
  ViewerV2AnalysisContextOverlay,
  ViewerV2FilePayload,
  ViewerV2InteractiveFallbackReason,
  ViewerV2InteractiveMeta,
} from "../types";
import type { RuntimeState } from "./runtime-state";
import type { HighlightTextFn } from "./highlight-preprocess-ui";

export type MonacoCancellationTokenLike = {
  isCancellationRequested?: boolean;
};

export type InteractiveAccuracyKind =
  | "hover"
  | "completion"
  | "signature"
  | "definition"
  | "references";

export type ProgressiveInteractiveAccuracyKind = "hover" | "completion" | "signature";

export type InteractiveAccuracyDecision = {
  proceed: boolean;
  meta: ViewerV2InteractiveMeta;
  analysisOverlay?: ViewerV2AnalysisContextOverlay | null;
};

export type ProgressiveInteractiveAccuracyResult = {
  immediateDecision: InteractiveAccuracyDecision;
  preciseUpgradePromise: Promise<InteractiveAccuracyDecision | null> | null;
};

export type StrictOverlayTargetList = readonly string[] | null | undefined;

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
  captureLiveModelSnapshot: (state: RuntimeState, fileId: string) => Promise<LSDocumentSnapshot>;
  captureStaticDocumentSnapshot: (state: RuntimeState, fileId: string) => Promise<LSDocumentSnapshot>;
  loadFilePayload: (state: RuntimeState, fileId: string) => Promise<ViewerV2FilePayload>;
  syncDocumentToWorkerTarget: (
    state: RuntimeState,
    target: {
      client: RuntimeState["lsClient"];
      indexedFileIds: Set<string>;
      syncedVersionByFileId?: Map<string, number>;
    },
    fileId: string,
    options?: {
      snapshot?: LSDocumentSnapshot;
      analysisMode?: "current" | "fast";
      force?: boolean;
    },
  ) => Promise<void>;
  applyDiagnosticsForFile: (state: RuntimeState, fileId: string) => void;
  refreshSemanticTokensForActiveModel: (state: RuntimeState) => void;
  registerShaderV2Languages: (
    monaco: RuntimeState["monaco"],
    catalog: RuntimeState["catalog"],
    options: { dimInactiveSemanticTokens: boolean },
  ) => void;
  resolvePreprocessSnapshotVerifyDebugEnabled: () => boolean;
  isLsRequestCancelledError: (error: unknown) => boolean;
  syncUi: () => void;
};

export function isCancellationRequested(token: MonacoCancellationTokenLike | null | undefined): boolean {
  return token?.isCancellationRequested === true;
}

export function buildFastInteractiveMeta(
  isFallback: boolean,
  fallbackReason?: ViewerV2InteractiveFallbackReason,
): ViewerV2InteractiveMeta {
  return isFallback
    ? {
        analysisRoute: "fast",
        isFallback: true,
        fallbackReason,
      }
    : {
        analysisRoute: "fast",
        isFallback: false,
      };
}

export function buildPreciseInteractiveMeta(): ViewerV2InteractiveMeta {
  return {
    analysisRoute: "precise",
    isFallback: false,
  };
}

export function isStrictInteractiveAccuracyKind(
  kind: InteractiveAccuracyKind,
): kind is Extract<InteractiveAccuracyKind, "definition" | "references"> {
  return kind === "definition" || kind === "references";
}

export type InactiveBranchRangeRefreshFn = (
  fileId: string,
  options?: { forceRequest?: boolean },
) => Promise<void>;

export type InactiveBranchRangesRequestFn = (
  fileId: string,
) => Promise<LSInactiveBranchRangesResponse | null>;

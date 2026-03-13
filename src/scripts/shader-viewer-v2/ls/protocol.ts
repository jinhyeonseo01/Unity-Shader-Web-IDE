import type {
  Range,
  ViewerV2AnalysisContextOverlay,
  ViewerV2Binding,
  ViewerV2CompletionItem,
  ViewerV2CompletionsResult,
  ViewerV2Diagnostic,
  ViewerV2DomainKind,
  ViewerV2Hover,
  ViewerV2HoverResult,
  ViewerV2InteractiveMeta,
  ViewerV2Location,
  ViewerV2LocationsResult,
  ViewerV2OutlineItem,
  ViewerV2SignatureHelp,
  ViewerV2SignatureHelpResult,
  ViewerV2Symbol,
  ViewerV2Reference,
  ViewerV2TypeRef,
  ViewerV2SemanticTokens,
} from "../types";
import type { UnityLanguageCatalog } from "../language/catalog";
import type { PersistedPrecisePreprocessSnapshot } from "../worker/preprocess/persisted-cache-serialization";

export type LSPosition = {
  line: number;
  col: number;
};

export type LSMapResponse = {
  fileId: string;
  line: number;
  col: number;
  blockId?: string | null;
};

export type LSInactiveBranchRange = {
  startLine: number;
  endLine: number;
};

export type LSInactiveBranchRangesResponse = {
  fileId: string;
  docVersion: number;
  ranges: LSInactiveBranchRange[];
};

export type LSMacroControlCatalogResponse = {
  contextMacros: string[];
  sourceFileIds: string[];
};

export type LSHighlightAnalysisProgressPayload = {
  progressToken: string;
  recursiveVisitCount: number;
  stageId?: LSHighlightAnalysisProgressStageId | null;
};

export type LSHighlightAnalysisProgressStageId =
  | "scan-reachable-source"
  | "read-persisted-cache"
  | "verify-persisted-cache"
  | "reuse-persisted-cache"
  | "compute-composite"
  | "write-persisted-cache";

export type LSDocumentSnapshot = {
  source: string;
  version: number;
};

export type LSInteractiveAccuracyHint = ViewerV2InteractiveMeta & {
  analysisOverlay?: ViewerV2AnalysisContextOverlay | null;
  bridgeSafetyMode?: "safe-under-bridge-ambiguity" | null;
};

export type LSPrecisePreprocessSnapshotPayload = {
  fileId: string;
  version: number;
  analysisKey: string;
  sourceHash: string;
  snapshot: PersistedPrecisePreprocessSnapshot;
  // Internal-only precise worker metadata used by main-thread warm-up orchestration.
  reachableSourceComplete?: boolean;
  reachableSourceMissingCount?: number;
  requiredSourceComplete?: boolean;
  requiredSourceMissingCount?: number;
  requiredSourceFileIds?: string[];
  missingRequiredSourceFileIds?: string[];
};

export type LSApplyPrecisePreprocessMode = "full" | "silent";

export type LSApplyPrecisePreprocessSnapshotPayload = LSPrecisePreprocessSnapshotPayload & {
  applyMode?: LSApplyPrecisePreprocessMode;
  analysisOverlay?: ViewerV2AnalysisContextOverlay | null;
};

export type LSComputePrecisePreprocessSnapshotPayload = {
  fileId: string;
  analysisKey: string;
  documentSnapshot?: LSDocumentSnapshot;
  progressToken?: string | null;
  analysisOverlay?: ViewerV2AnalysisContextOverlay | null;
};

export type LSPrimeDocumentSourceCachePayload = {
  fileId: string;
  source: string;
};

export type LSRequestMap = {
  configureProject: {
    payload: {
      schemaVersion: "4.0";
      projectSnapshotId?: string | null;
      catalog: UnityLanguageCatalog;
      files: Array<{ fileId: string; language: "hlsl" | "shaderlab"; lineCount: number }>;
      domains: Record<ViewerV2DomainKind, {
        symbols: ViewerV2Symbol[];
        references: ViewerV2Reference[];
      }>;
      types: ViewerV2TypeRef[];
      bindings: ViewerV2Binding[];
      includeGraph: Array<{
        sourceFileId?: string;
        fileId?: string;
        literal?: string;
        target: string;
        kind: "include" | "include_with_pragmas";
        languageContext: "hlsl" | "embedded-hlsl" | "shaderlab";
        range: Range;
      }>;
    };
    result: { ok: true };
  };
  setIncludeGraph: {
    payload: {
      includeGraph: Array<{
        sourceFileId?: string;
        fileId?: string;
        literal?: string;
        target: string;
        kind: "include" | "include_with_pragmas";
        languageContext: "hlsl" | "embedded-hlsl" | "shaderlab";
        range: Range;
      }>;
    };
    result: { ok: true };
  };
  setExternalMacros: {
    payload: { enabledMacros: string[]; progressToken?: string | null };
    result: { ok: true };
  };
  setHighlightAnalysisMode: {
    payload: { preciseBranchTracking: boolean; progressToken?: string | null };
    result: { ok: true };
  };
  setPreprocessSnapshotCacheDebugMode: {
    payload: {
      verifyPersistedPreciseSnapshots: boolean;
      disablePersistedPreciseSnapshots?: boolean;
    };
    result: { ok: true };
  };
  setRuntimeTraceEnabled: {
    payload: { enabled: boolean };
    result: { ok: true };
  };
  clearHighlightAnalysisCaches: {
    payload: { clearPersistedSnapshots?: boolean };
    result: { ok: true };
  };
  openDocument: {
    payload: {
      fileId: string;
      language: "hlsl" | "shaderlab";
      source: string;
      version: number;
      analysisMode?: "current" | "fast";
    };
    result: { ok: true };
  };
  updateDocument: {
    payload: {
      fileId: string;
      language: "hlsl" | "shaderlab";
      source: string;
      version: number;
      analysisMode?: "current" | "fast";
    };
    result: { ok: true };
  };
  closeDocument: {
    payload: { fileId: string };
    result: { ok: true };
  };
  primeDocumentSourceCache: {
    payload: LSPrimeDocumentSourceCachePayload;
    result: { ok: true };
  };
  applyPrecisePreprocessSnapshot: {
    payload: LSApplyPrecisePreprocessSnapshotPayload;
    result: { ok: true; applied: boolean };
  };
  refreshDocumentAnalysis: {
    payload: { fileId: string; progressToken?: string | null };
    result: { ok: true };
  };
  computePrecisePreprocessSnapshot: {
    payload: LSComputePrecisePreprocessSnapshotPayload;
    result: LSPrecisePreprocessSnapshotPayload;
  };
  getCompletions: {
    payload: { fileId: string; position: LSPosition; documentSnapshot?: LSDocumentSnapshot; interactiveAccuracy?: LSInteractiveAccuracyHint };
    result: ViewerV2CompletionsResult;
  };
  getHover: {
    payload: { fileId: string; position: LSPosition; documentSnapshot?: LSDocumentSnapshot; interactiveAccuracy?: LSInteractiveAccuracyHint };
    result: ViewerV2HoverResult;
  };
  getDefinitions: {
    payload: { fileId: string; position: LSPosition; documentSnapshot?: LSDocumentSnapshot; interactiveAccuracy?: LSInteractiveAccuracyHint };
    result: ViewerV2LocationsResult;
  };
  getReferences: {
    payload: { fileId: string; position: LSPosition; documentSnapshot?: LSDocumentSnapshot; interactiveAccuracy?: LSInteractiveAccuracyHint };
    result: ViewerV2LocationsResult;
  };
  getSignatureHelp: {
    payload: { fileId: string; position: LSPosition; documentSnapshot?: LSDocumentSnapshot; interactiveAccuracy?: LSInteractiveAccuracyHint };
    result: ViewerV2SignatureHelpResult;
  };
  getDocumentSymbols: {
    payload: { fileId: string };
    result: ViewerV2OutlineItem[];
  };
  getDiagnostics: {
    payload: { fileId: string };
    result: ViewerV2Diagnostic[];
  };
  getInactiveBranchRanges: {
    payload: { fileId: string };
    result: LSInactiveBranchRangesResponse;
  };
  getSemanticTokens: {
    payload: { fileId: string; documentSnapshot?: LSDocumentSnapshot };
    result: ViewerV2SemanticTokens;
  };
  getMacroControlCatalog: {
    payload: { fileId: string };
    result: LSMacroControlCatalogResponse;
  };
  mapHostToEmbedded: {
    payload: { fileId: string; position: LSPosition };
    result: LSMapResponse | null;
  };
  mapEmbeddedToHost: {
    payload: { fileId: string; position: LSPosition };
    result: LSMapResponse | null;
  };
};

export type LSMethod = keyof LSRequestMap;

export type LSRequest<M extends LSMethod = LSMethod> = {
  id: number;
  method: M;
  payload: LSRequestMap[M]["payload"];
};

export type LSAnyRequest = {
  [M in LSMethod]: LSRequest<M>;
}[LSMethod];

export type LSResponse<M extends LSMethod = LSMethod> = {
  id: number;
  ok: true;
  result: LSRequestMap[M]["result"];
};

export type LSErrorResponse = {
  id: number;
  ok: false;
  error: string;
};

export type LSCancelRequest = {
  type: "cancelRequest";
  requestId: number;
};

export type LSNotification =
  | {
      type: "publishDiagnostics";
      payload: {
        fileId: string;
        diagnostics: ViewerV2Diagnostic[];
      };
    }
  | {
      type: "highlightAnalysisProgress";
      payload: LSHighlightAnalysisProgressPayload;
    };

export type LSWorkerIncoming = LSResponse | LSErrorResponse | LSNotification;
export type LSWorkerOutgoing = LSAnyRequest | LSCancelRequest;

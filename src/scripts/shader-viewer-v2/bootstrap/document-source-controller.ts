import type { ViewerV2FilePayload } from "../types";
import type { LSDocumentSnapshot } from "../ls/protocol";
import {
  getVirtualFileById,
  isVirtualFileId,
  type VirtualWorkspaceFile,
} from "../state/virtual-workspace-state";
import { safeSessionStorageGet } from "../state/session-storage";
import { fetchJsonNoStore } from "../../shared/http/fetch-json";
import { traceRuntime } from "../runtime-trace";
import { indexSourceText } from "./index-v5-bridge";
import type { RuntimeState } from "./runtime-state";
import { getLiveModelForFile, hasTrackedModelEntry } from "./model-registry";
import { parseShaderLabScopeRouter } from "../worker/shaderlab-router";

export type DocumentSourceController = {
  loadFilePayload: (fileId: string) => Promise<ViewerV2FilePayload>;
  captureStaticDocumentSnapshot: (fileId: string) => Promise<LSDocumentSnapshot>;
};

function resolveVirtualFilePayloadSource(
  state: RuntimeState,
  file: VirtualWorkspaceFile,
): { source: string; reason: "live-model" | "session" | "workspace-state" } {
  const liveModel = getLiveModelForFile(state, file.fileId);
  if (liveModel) {
    return {
      source: String(liveModel.getValue?.() || ""),
      reason: "live-model",
    };
  }
  const sessionValue = safeSessionStorageGet(state.documentState.sessionStoragePrefix + file.fileId);
  if (typeof sessionValue === "string") {
    return {
      source: sessionValue,
      reason: "session",
    };
  }
  return {
    source: String(file.source || ""),
    reason: "workspace-state",
  };
}

function createVirtualFilePayload(state: RuntimeState, file: VirtualWorkspaceFile): ViewerV2FilePayload {
  const { source, reason } = resolveVirtualFilePayloadSource(state, file);
  traceRuntime("document", "virtual-payload-source", {
    fileId: file.fileId,
    reason,
    lineCount: Math.max(1, source.split(/\r?\n/).length),
  });
  return buildSourceOnlyPayload(state, {
    fileId: file.fileId,
    fileKey: file.fileId.replace(/[^A-Za-z0-9_-]/g, "_"),
    displayPath: file.path,
    language: file.language,
  }, source);
}

// Payload with source text only (no generated v2 maps): workspace files and
// package files that only Index v5 knows.
function buildSourceOnlyPayload(
  state: RuntimeState,
  file: Pick<ViewerV2FilePayload, "fileId" | "fileKey" | "displayPath" | "language">,
  source: string,
): ViewerV2FilePayload {
  const lineCount = Math.max(1, source.split(/\r?\n/).length);
  const shaderlabRouter = file.language === "shaderlab"
    ? parseShaderLabScopeRouter(file.fileId, source)
    : null;
  return {
    schemaVersion: state.manifest.schemaVersion,
    generatedAt: new Date().toISOString(),
    versionDir: state.manifest.versionDir,
    fileId: file.fileId,
    fileKey: file.fileKey,
    displayPath: file.displayPath,
    language: file.language,
    lineCount,
    source,
    blockMap: shaderlabRouter?.blockMap || [],
    sourceMap: shaderlabRouter?.sourceMap || [],
    localScopes: shaderlabRouter?.localScopes || [
      {
        scopeId: `scope:file:${file.fileId}`,
        fileId: file.fileId,
        parentScopeId: null,
        startLine: 1,
        endLine: lineCount,
        kind: "file",
      },
    ],
    tokenContexts: shaderlabRouter
      ? [
          {
            startLine: 1,
            endLine: lineCount,
            languageContext: "shaderlab",
            blockId: null,
          },
          ...shaderlabRouter.blockMap.map((block) => ({
            startLine: block.contentStartLine,
            endLine: block.contentEndLine,
            languageContext: "embedded-hlsl" as const,
            blockId: block.blockId,
          })),
        ]
      : [
          {
            startLine: 1,
            endLine: lineCount,
            languageContext: "hlsl",
            blockId: null,
          },
        ],
    symbolIds: [],
  };
}

function resolveStaticSnapshotFallbackReason(state: RuntimeState, fileId: string): string | null {
  if (state.documentState.currentFileId === fileId) {
    return "current-file-no-live-model";
  }
  if (hasTrackedModelEntry(state, fileId)) {
    return "tracked-file-no-live-model";
  }
  return null;
}

export function createDocumentSourceController(state: RuntimeState): DocumentSourceController {
  async function loadFilePayload(fileId: string): Promise<ViewerV2FilePayload> {
    if (isVirtualFileId(fileId)) {
      const virtual = getVirtualFileById(state.virtualWorkspace, fileId);
      if (!virtual) {
        throw new Error(`Unknown virtual fileId: ${fileId}`);
      }
      const payload = createVirtualFilePayload(state, virtual);
      state.documentState.filePayloadCache.set(fileId, payload);
      return payload;
    }

    const cached = state.documentState.filePayloadCache.get(fileId);
    if (cached) return cached;
    const pending = state.filePayloadPromises.get(fileId);
    if (pending) return pending;

    const entry = state.documentState.filesById.get(fileId);
    if (!entry) {
      throw new Error(`Unknown fileId: ${fileId}`);
    }

    // Package sources come from Index v5 (plain text; ShaderLab blocks are
    // routed client-side like workspace files). The generated v2 payload is
    // only a fallback when the index has no source for the file.
    const load = indexSourceText(fileId).then((source) => {
      if (source !== null) return buildSourceOnlyPayload(state, entry, source);
      if (!entry.filePath) throw new Error(`Source not found in Index v5: ${fileId}`);
      return fetchJsonNoStore<ViewerV2FilePayload>(entry.filePath);
    });
    const promise = load.then((payload) => {
      state.documentState.filePayloadCache.set(fileId, payload);
      state.filePayloadPromises.delete(fileId);
      return payload;
    });
    state.filePayloadPromises.set(fileId, promise);
    return promise;
  }

  async function captureStaticDocumentSnapshot(fileId: string): Promise<LSDocumentSnapshot> {
    const payload = await loadFilePayload(fileId);
    const snapshot = {
      source: String(payload.source || ""),
      version: 1,
    };
    const fallbackReason = resolveStaticSnapshotFallbackReason(state, fileId);
    if (fallbackReason) {
      traceRuntime("document", "snapshot-payload-fallback", {
        fileId,
        reason: fallbackReason,
        version: snapshot.version,
        sourceLength: snapshot.source.length,
      });
    }
    return snapshot;
  }

  return {
    loadFilePayload,
    captureStaticDocumentSnapshot,
  };
}

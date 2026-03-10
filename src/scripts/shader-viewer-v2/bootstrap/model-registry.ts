import { isVirtualFileId } from "../state/virtual-workspace-state";
import { traceRuntime } from "../runtime-trace";
import type { MonacoLike, RuntimeState } from "./runtime-state";

type TrackModelOptions = {
  reason?: string;
};

function parseModelFileIdFromUri(uriLike: unknown): string | null {
  const uri = String(uriLike || "").trim();
  if (!uri) return null;
  const match = /^inmemory:\/\/shader-v2\/([^?#]+)$/.exec(uri);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

function isKnownRuntimeFileId(state: RuntimeState, fileId: string): boolean {
  return state.documentState.filesById.has(fileId)
    || state.modelByFileId.has(fileId)
    || isVirtualFileId(fileId);
}

export function toModelUri(monaco: MonacoLike, fileId: string): any {
  return monaco.Uri.parse(`inmemory://shader-v2/${encodeURIComponent(fileId)}`);
}

export function getModelDocumentVersion(model: any): number {
  const version = Number(model?.getVersionId?.() || model?.getAlternativeVersionId?.() || 1);
  return Number.isFinite(version) && version > 0 ? Math.floor(version) : 1;
}

export function trackModelForFile(
  state: RuntimeState,
  fileId: string,
  model: any,
  options?: TrackModelOptions,
): any {
  const previousModel = state.modelByFileId.get(fileId) || null;
  const previousUri = previousModel ? String(previousModel.uri || "") : "";
  const nextUri = String(model?.uri || "");
  const nextUriMappedBefore = nextUri ? state.modelFileIdByUri.get(nextUri) : null;
  const changed = !previousModel || previousModel !== model || previousUri !== nextUri || nextUriMappedBefore !== fileId;
  state.modelByFileId.set(fileId, model);
  state.modelVersionByFileId.set(fileId, getModelDocumentVersion(model));
  if (nextUri) {
    state.modelFileIdByUri.set(nextUri, fileId);
  }
  if (options?.reason && changed) {
    traceRuntime("document", "model-registry-repair", {
      fileId,
      reason: options.reason,
      previousUri: previousUri || null,
      nextUri: nextUri || null,
      version: state.modelVersionByFileId.get(fileId) || 1,
    });
  }
  return model;
}

export function resolveModelFileIdFromUri(
  state: RuntimeState,
  uriLike: unknown,
  options?: {
    model?: any;
  },
): string | null {
  const uri = String(uriLike || "").trim();
  if (!uri) return null;
  const parsed = parseModelFileIdFromUri(uri);
  const mapped = state.modelFileIdByUri.get(uri);
  if (mapped && parsed && parsed !== mapped && isKnownRuntimeFileId(state, parsed)) {
    state.modelFileIdByUri.set(uri, parsed);
    if (options?.model) {
      trackModelForFile(state, parsed, options.model, { reason: "uri-map-corrected" });
    } else {
      traceRuntime("document", "model-registry-repair", {
        fileId: parsed,
        reason: "uri-map-corrected",
        previousFileId: mapped,
        nextUri: uri,
      });
    }
    return parsed;
  }
  if (mapped) {
    if (options?.model) {
      trackModelForFile(state, mapped, options.model);
    }
    return mapped;
  }
  if (!parsed || !isKnownRuntimeFileId(state, parsed)) {
    return null;
  }
  state.modelFileIdByUri.set(uri, parsed);
  if (options?.model) {
    trackModelForFile(state, parsed, options.model, { reason: "uri-lookup-recover" });
  } else {
    traceRuntime("document", "model-registry-repair", {
      fileId: parsed,
      reason: "uri-map-recover",
      nextUri: uri,
    });
  }
  return parsed;
}

export function tryGetModelFileId(state: RuntimeState, model: any): string | null {
  return resolveModelFileIdFromUri(state, model?.uri, { model });
}

export function getModelFileId(state: RuntimeState, model: any): string {
  const fileId = tryGetModelFileId(state, model);
  if (!fileId) {
    throw new Error(`Unmapped model uri: ${String(model?.uri || "")}`);
  }
  return fileId;
}

export function getLiveModelForFile(state: RuntimeState, fileId: string): any | null {
  const tracked = state.modelByFileId.get(fileId) || null;
  const canonical = state.monaco.editor.getModel(toModelUri(state.monaco, fileId));
  if (canonical) {
    const mapped = resolveModelFileIdFromUri(state, canonical.uri, { model: canonical });
    if (canonical !== tracked || mapped !== fileId) {
      return trackModelForFile(state, fileId, canonical, {
        reason: tracked ? "canonical-replace" : "canonical-recover",
      });
    }
    state.modelVersionByFileId.set(fileId, getModelDocumentVersion(canonical));
    return canonical;
  }
  if (!tracked) {
    return null;
  }
  if (tracked.isDisposed?.() === true) {
    state.modelByFileId.delete(fileId);
    state.modelVersionByFileId.delete(fileId);
    if (previousUriMatchesFile(state, tracked, fileId)) {
      state.modelFileIdByUri.delete(String(tracked.uri || ""));
    }
    traceRuntime("document", "model-registry-repair", {
      fileId,
      reason: "disposed-entry-clear",
    });
    return null;
  }
  if (!resolveModelFileIdFromUri(state, tracked.uri, { model: tracked })) {
    return trackModelForFile(state, fileId, tracked, {
      reason: "tracked-uri-recover",
    });
  }
  state.modelVersionByFileId.set(fileId, getModelDocumentVersion(tracked));
  return tracked;
}

function previousUriMatchesFile(state: RuntimeState, model: any, fileId: string): boolean {
  const uri = String(model?.uri || "");
  return !!uri && state.modelFileIdByUri.get(uri) === fileId;
}

export function getTrackedModelFileIds(state: RuntimeState): string[] {
  const out = new Set<string>();
  for (const fileId of state.modelByFileId.keys()) {
    if (getLiveModelForFile(state, fileId)) {
      out.add(fileId);
    }
  }
  const liveModels = state.monaco.editor.getModels?.() || [];
  for (const model of liveModels) {
    const fileId = tryGetModelFileId(state, model);
    if (fileId) {
      out.add(fileId);
    }
  }
  return [...out];
}

export function disposeModelForFile(state: RuntimeState, fileId: string): any | null {
  const model = getLiveModelForFile(state, fileId) || state.modelByFileId.get(fileId) || null;
  state.modelByFileId.delete(fileId);
  state.modelVersionByFileId.delete(fileId);
  if (model && previousUriMatchesFile(state, model, fileId)) {
    state.modelFileIdByUri.delete(String(model.uri || ""));
  }
  if (model) {
    model.dispose?.();
  }
  return model;
}

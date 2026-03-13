import { createModelLifecycleController } from "../../src/scripts/shader-viewer-v2/bootstrap/model-lifecycle-controller";
import {
  disposeModelForFile,
  getLiveModelForFile,
  getTrackedModelVersion,
  resolveModelFileIdFromUri,
  toModelUri,
  tryGetModelFileId,
} from "../../src/scripts/shader-viewer-v2/bootstrap/model-registry";
import type { RuntimeState } from "../../src/scripts/shader-viewer-v2/bootstrap/runtime-state";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

type FakeModel = {
  uri: string;
  getValue: () => string;
  getVersionId: () => number;
  getAlternativeVersionId: () => number;
  isDisposed: () => boolean;
  dispose: () => void;
};

function createFakeModel(fileId: string, source: string, version: number, options?: { disposed?: boolean }): FakeModel {
  let disposed = options?.disposed === true;
  const uri = `inmemory://shader-v2/${encodeURIComponent(fileId)}`;
  return {
    uri,
    getValue: () => source,
    getVersionId: () => version,
    getAlternativeVersionId: () => version,
    isDisposed: () => disposed,
    dispose: () => {
      disposed = true;
    },
  };
}

function createState(params?: {
  files?: string[];
  liveModels?: FakeModel[];
}): RuntimeState {
  const modelStore = new Map<string, FakeModel>();
  for (const model of params?.liveModels || []) {
    modelStore.set(String(model.uri), model);
  }
  const filesById = new Map<string, { fileId: string; filePath: string; language: "hlsl"; lineCount: number }>();
  for (const fileId of params?.files || []) {
    filesById.set(fileId, {
      fileId,
      filePath: `/generated/${encodeURIComponent(fileId)}.json`,
      language: "hlsl",
      lineCount: 1,
    });
  }
  const monaco = {
    Uri: {
      parse: (value: string) => value,
    },
    editor: {
      getModel: (uri: string) => modelStore.get(String(uri)) || null,
      getModels: () => [...modelStore.values()],
      createModel: (source: string, _language: string, uri: string) => {
        const fileId = decodeURIComponent(String(uri).split("/").pop() || "");
        const model = createFakeModel(fileId, source, 1);
        modelStore.set(String(uri), model);
        return model;
      },
      setModelMarkers: () => {},
    },
    MarkerSeverity: {
      Error: 8,
      Warning: 4,
      Info: 2,
      Hint: 1,
    },
  };

  const state = {
    monaco,
    documentState: {
      filesById,
      currentFileId: null,
      filePayloadCache: new Map(),
      sessionStoragePrefix: "svv2:",
    },
    modelState: {
      byFileId: new Map<string, FakeModel>(),
      fileIdByUri: new Map<string, string>(),
      versionByFileId: new Map<string, number>(),
    },
    virtualWorkspace: {
      rootPath: "/workspace",
      filesById: new Map(),
      filesByPath: new Map(),
      folders: new Map(),
    },
  } as unknown as RuntimeState;

  return state;
}

async function main() {
  const canonicalFileId = "<URP>/Shaders/Lit.shader";
  const wrongFileId = "<URP>/Shaders/Wrong.shader";
  const canonicalModel = createFakeModel(canonicalFileId, "float4 lit = 1;", 7);
  const staleModel = createFakeModel(canonicalFileId, "float4 stale = 0;", 2);

  const state = createState({
    files: [canonicalFileId],
    liveModels: [canonicalModel],
  });

  state.modelState.byFileId.set(canonicalFileId, staleModel);
  state.modelState.versionByFileId.set(canonicalFileId, 2);
  const repairedLiveModel = getLiveModelForFile(state, canonicalFileId);
  assert(repairedLiveModel === canonicalModel, "canonical live model should replace stale tracked model");
  assert(state.modelState.byFileId.get(canonicalFileId) === canonicalModel, "registry should repair byFileId to canonical model");
  assert(getTrackedModelVersion(state, canonicalFileId) === 7, "registry should refresh version from canonical model");

  state.modelState.fileIdByUri.set(String(canonicalModel.uri), wrongFileId);
  const repairedUriFileId = resolveModelFileIdFromUri(state, canonicalModel.uri, { model: canonicalModel });
  assert(repairedUriFileId === canonicalFileId, "URI repair should restore the canonical file id");
  assert(state.modelState.fileIdByUri.get(String(canonicalModel.uri)) === canonicalFileId, "URI repair should update the stored map entry");

  const disposedFileId = "<URP>/Shaders/Disposed.shader";
  const disposedModel = createFakeModel(disposedFileId, "float4 disposed = 0;", 3, { disposed: true });
  const disposedState = createState({
    files: [disposedFileId],
  });
  disposedState.modelState.byFileId.set(disposedFileId, disposedModel);
  disposedState.modelState.fileIdByUri.set(String(disposedModel.uri), disposedFileId);
  disposedState.modelState.versionByFileId.set(disposedFileId, 3);
  const clearedDisposed = getLiveModelForFile(disposedState, disposedFileId);
  assert(clearedDisposed === null, "disposed tracked model should not survive registry lookup");
  assert(!disposedState.modelState.byFileId.has(disposedFileId), "disposed tracked model should be removed from byFileId");
  assert(!disposedState.modelState.versionByFileId.has(disposedFileId), "disposed tracked model should be removed from versionByFileId");
  assert(!disposedState.modelState.fileIdByUri.has(String(disposedModel.uri)), "disposed tracked model should be removed from URI map");

  const lifecycleState = createState({
    files: [canonicalFileId],
    liveModels: [canonicalModel],
  });
  lifecycleState.modelState.fileIdByUri.set(String(canonicalModel.uri), wrongFileId);
  const lifecycle = createModelLifecycleController(lifecycleState, {
    text: () => "",
    setStatus: () => {},
    documentSource: {
      loadFilePayload: async () => {
        throw new Error("loadFilePayload should not be used in lifecycle repair snapshot test");
      },
    },
    syncDocumentToWorkerTarget: async () => {},
    syncIncludeGraphToWorker: async () => {},
    rebuildVirtualIncludeEdgesForFile: () => {},
    highlight: {
      refreshInactiveRangesForActiveFile: async () => {},
      handleActiveFileChanged: async () => {},
      handleDocumentUpdated: () => {},
    },
    onLiveModelContentChanged: () => {},
  });
  const liveSnapshot = await lifecycle.captureLiveModelSnapshot(canonicalFileId);
  assert(liveSnapshot.source === "float4 lit = 1;", "live snapshot should capture the canonical live model source");
  assert(liveSnapshot.version === 7, "live snapshot should capture the canonical live model version");
  assert(tryGetModelFileId(lifecycleState, canonicalModel) === canonicalFileId, "definition-navigation entrypoints should still resolve the repaired active file id");
  assert(getTrackedModelVersion(lifecycleState, canonicalFileId) === 7, "precise warm-up should still see the repaired active file version");

  const disposeState = createState({
    files: [canonicalFileId],
    liveModels: [canonicalModel],
  });
  const liveUri = String(toModelUri(disposeState.monaco, canonicalFileId));
  disposeState.modelState.byFileId.set(canonicalFileId, canonicalModel);
  disposeState.modelState.fileIdByUri.set(liveUri, canonicalFileId);
  disposeModelForFile(disposeState, canonicalFileId);
  assert(!disposeState.modelState.byFileId.has(canonicalFileId), "explicit model disposal should clear byFileId");
  assert(!disposeState.modelState.fileIdByUri.has(liveUri), "explicit model disposal should clear URI map");
}

void main();

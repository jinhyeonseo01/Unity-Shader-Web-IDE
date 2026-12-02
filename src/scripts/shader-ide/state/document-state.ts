import type { ViewerV2FileEntry, ViewerV2FilePayload, ViewerV2Manifest } from "../types";

export type ViewerV2DocumentState = {
  manifest: ViewerV2Manifest;
  filesById: Map<string, ViewerV2FileEntry>;
  filePayloadCache: Map<string, ViewerV2FilePayload>;
  fileLoadPromises: Map<string, Promise<ViewerV2FilePayload>>;
  currentFileId: string | null;
  sessionStoragePrefix: string;
};

export function createDocumentState(manifest: ViewerV2Manifest): ViewerV2DocumentState {
  return {
    manifest,
    filesById: new Map(manifest.files.map((file) => [file.fileId, file])),
    filePayloadCache: new Map(),
    fileLoadPromises: new Map(),
    currentFileId: null,
    sessionStoragePrefix: `shader-viewer-v2:${manifest.versionDir}:`,
  };
}


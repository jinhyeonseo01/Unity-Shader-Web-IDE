import { IndexStore } from "./index-store";
import type { ProjectIndexConfig } from "./types";

export type WorkerDocumentLanguage = ProjectIndexConfig["files"][number]["language"];

export function normalizeWorkerDocumentSource(source: string): string {
  return String(source || "").replace(/\r\n/g, "\n");
}

export function resolveWorkerIncludeGraph(
  store: IndexStore,
): ProjectIndexConfig["includeGraph"] {
  if (!store.hasConfig()) {
    return [];
  }
  return store.getConfig().includeGraph;
}

export function resolveWorkerDocumentLanguage(params: {
  store: IndexStore;
  fileId: string;
  currentLanguage?: WorkerDocumentLanguage | null;
  fallbackLanguage?: WorkerDocumentLanguage;
}): WorkerDocumentLanguage {
  if (params.currentLanguage) {
    return params.currentLanguage;
  }
  if (params.store.hasConfig()) {
    const configuredLanguage = params.store.getConfig().files.find((entry) => entry.fileId === params.fileId)?.language;
    if (configuredLanguage) {
      return configuredLanguage;
    }
  }
  return params.fallbackLanguage || "hlsl";
}

export function shouldIgnoreIncomingDocument(
  previousVersion: number | null | undefined,
  nextVersion: number,
): boolean {
  return typeof previousVersion === "number" && nextVersion < previousVersion;
}

import { ShaderViewerV2LsClient } from "../ls/client";

type WorkerInitState = {
  lsClient: ShaderViewerV2LsClient;
  preciseAnalysisClient: ShaderViewerV2LsClient;
  preciseBranchTrackingEnabled: boolean;
};

export type BootstrapWorkerClients = {
  lsClient: ShaderViewerV2LsClient;
  preciseAnalysisClient: ShaderViewerV2LsClient;
};

export function createLanguageServiceWorker(): Worker {
  // Keep worker entry as a static `new URL()` expression so bundlers emit a JS worker chunk.
  return new Worker(new URL("../worker/ls-worker.ts", import.meta.url), { type: "module" });
}

export function createPreciseAnalysisWorker(): Worker {
  return new Worker(new URL("../worker/precise-analysis-worker.ts", import.meta.url), { type: "module" });
}

export function createWorkerClients(): BootstrapWorkerClients {
  return {
    lsClient: new ShaderViewerV2LsClient(createLanguageServiceWorker()),
    preciseAnalysisClient: new ShaderViewerV2LsClient(createPreciseAnalysisWorker()),
  };
}

export async function initializeWorkerClients(
  state: WorkerInitState,
  options: {
    enabledMacros: string[];
    verifyPersistedPreciseSnapshots: boolean;
  },
): Promise<void> {
  await Promise.all([
    state.lsClient.request("setPreprocessSnapshotCacheDebugMode", {
      verifyPersistedPreciseSnapshots: options.verifyPersistedPreciseSnapshots,
    }),
    state.preciseAnalysisClient.request("setPreprocessSnapshotCacheDebugMode", {
      verifyPersistedPreciseSnapshots: options.verifyPersistedPreciseSnapshots,
    }),
  ]);
  await Promise.all([
    state.lsClient.request("setHighlightAnalysisMode", {
      preciseBranchTracking: state.preciseBranchTrackingEnabled,
    }),
    state.preciseAnalysisClient.request("setHighlightAnalysisMode", {
      preciseBranchTracking: state.preciseBranchTrackingEnabled,
    }),
  ]);
  await Promise.all([
    state.lsClient.request("setExternalMacros", {
      enabledMacros: options.enabledMacros,
      progressToken: null,
    }),
    state.preciseAnalysisClient.request("setExternalMacros", {
      enabledMacros: options.enabledMacros,
      progressToken: null,
    }),
  ]);
}
